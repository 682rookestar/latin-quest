"use server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { scoreAnswerDetails } from "@/lib/scoring";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { verifyExerciseTicket } from "@/lib/exercise-ticket";
import { adventureFor } from "@/lib/temple";
import { playTemple } from "@/lib/temple-server";

type ExerciseAccess = {
  userId: string;
  exercise: { id: string; chapter_id: string; is_boss: boolean };
  admin: ReturnType<typeof createAdminClient>;
};

type ExerciseAccessResult =
  | { access: ExerciseAccess; reason: null }
  | { access: null; reason: "session_expired" | "access_denied" };

async function getStudentExerciseAccess(exerciseId: string): Promise<ExerciseAccessResult> {
  if (!exerciseId) {
    console.warn(JSON.stringify({ level: "warning", event: "exercise_access_denied", reason: "missing_exercise" }));
    return { access: null, reason: "access_denied" };
  }

  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (!user) {
    console.warn(JSON.stringify({
      level: "warning",
      event: "exercise_access_denied",
      reason: "missing_session",
      authCode: userError?.code ?? null,
    }));
    return { access: null, reason: "session_expired" };
  }

  const [profileResult, membershipResult, exerciseResult] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user.id).single(),
    supabase.from("class_members").select("class_id").eq("student_id", user.id).limit(1).maybeSingle(),
    supabase.from("exercises").select("id, chapter_id, is_boss, game_type").eq("id", exerciseId).single(),
  ]);
  const { data: profile } = profileResult;
  const { data: membership } = membershipResult;
  const { data: exercise } = exerciseResult;
  if (profile?.role !== "student" || !membership || !exercise ||
      (adventureFor(exerciseId) && exercise.game_type !== "temple")) {
    console.warn(JSON.stringify({
      level: "warning",
      event: "exercise_access_denied",
      reason: profile?.role !== "student" ? "not_student" : !membership ? "no_class_membership" : "exercise_unavailable",
      profileCode: profileResult.error?.code ?? null,
      membershipCode: membershipResult.error?.code ?? null,
      exerciseCode: exerciseResult.error?.code ?? null,
    }));
    return { access: null, reason: "access_denied" };
  }

  const { data: lockedRows, error: lockError } = await supabase.rpc("locked_chapters_for_me");
  if (lockError || !Array.isArray(lockedRows)) {
    console.warn(JSON.stringify({ level: "warning", event: "exercise_access_denied", reason: "lock_check_failed", code: lockError?.code ?? null }));
    return { access: null, reason: "access_denied" };
  }
  if (((lockedRows as any[]) ?? []).some((row) => row.chapter_id === exercise.chapter_id)) {
    console.warn(JSON.stringify({ level: "warning", event: "exercise_access_denied", reason: "chapter_locked" }));
    return { access: null, reason: "access_denied" };
  }

  return {
    access: {
      userId: user.id,
      exercise: exercise as ExerciseAccess["exercise"],
      admin: createAdminClient(),
    },
    reason: null,
  };
}

function questionBelongsToExercise(
  target: ExerciseAccess["exercise"],
  question: any
): boolean {
  if (adventureFor(question.exercise_id)) return false;
  const source = Array.isArray(question.exercises)
    ? question.exercises[0]
    : question.exercises;
  if (!source) return false;

  return target.is_boss
    ? source.chapter_id === target.chapter_id && source.is_boss === false
    : question.exercise_id === target.id;
}

export async function templeMove(id: string, move: Parameters<typeof playTemple>[3]) {
  if (!adventureFor(id)) return { error: "Adventure unavailable." };
  const { access, reason } = await getStudentExerciseAccess(id);
  if (!access) return { error: reason === "session_expired" ? "Sign in again in another tab, then retry." : "Class access unavailable." };
  const { data } = await access.admin.rpc("consume_exercise_rate_limit", { p_student: access.userId, p_action: "check" });
  if (data !== true) return { error: "Please wait a minute and try again." };
  const view = await playTemple(access.admin, access.userId, id, move);
  if (view.saved) revalidatePath(`/learn/chapter/${access.exercise.chapter_id}`);
  return { view };
}

// ─── Per-question check (for immediate feedback) ────────────────────────────
// Called after the student clicks "Check". Returns is_correct and the
// canonical correct answer (revealed only AFTER the student has committed).
export async function checkAnswer(
  exerciseId: string,
  questionId: string,
  studentAnswer: string
): Promise<
  | { is_correct: boolean; correct_answer: string; correct_count: number; total_count: number }
  | { error: string; code?: "session_expired" }
> {
  if (typeof exerciseId !== "string" || !exerciseId || typeof questionId !== "string" || !questionId ||
      typeof studentAnswer !== "string" || studentAnswer.length > 5000) {
    return { error: "This answer could not be checked. Please try again." };
  }
  if (adventureFor(exerciseId)) return { error: "Use the adventure instead." };
  const accessResult = await getStudentExerciseAccess(exerciseId);
  if (!accessResult.access) {
    return accessResult.reason === "session_expired"
      ? { error: "Your session has expired. Sign in again, then return here and retry.", code: "session_expired" }
      : { error: "Your class access could not be confirmed. Return to the learning page or ask your teacher for help." };
  }
  const access = accessResult.access;

  const { data: allowed, error: rateError } = await access.admin.rpc(
    "consume_exercise_rate_limit",
    { p_student: access.userId, p_action: "check" }
  );
  if (rateError || allowed !== true) {
    return { error: "Answer checking is temporarily unavailable. Wait a minute and try again." };
  }

  const { data, error: questionError } = await access.admin
    .from("exercise_questions")
    .select("exercise_id, correct_answer, metadata, exercises(game_type, chapter_id, is_boss)")
    .eq("id", questionId)
    .single();

  if (questionError || !data || !questionBelongsToExercise(access.exercise, data)) {
    console.error("exercise_check_question_failed", { exerciseId, questionId, code: questionError?.code });
    return { error: "The question could not be loaded for marking. Please try again." };
  }

  const correctAnswer: string = (data as any).correct_answer ?? "";
  const parentExercise = (data as any).exercises as { game_type: string } | null;
  const gameType: string = parentExercise?.game_type ?? "multiple_choice";

  const score = scoreAnswerDetails(studentAnswer, correctAnswer, gameType, (data as any).metadata);
  return {
    is_correct: score.isCorrect,
    correct_answer: correctAnswer,
    correct_count: score.earned,
    total_count: score.possible,
  };
}

// ─── Final submission (server-scored, complete and idempotent) ──────────────
// Called once, after all questions are answered. The client sends only raw
// answers; this function fetches canonical answers from the DB, re-scores
// every answer, then commits everything atomically via the
// submit_exercise_attempt SECURITY DEFINER RPC.
export async function submitExercise(
  exerciseId: string,
  answers: { question_id: string; student_answer: string }[],
  attemptTicket?: string
): Promise<{
  score_pct: number;
  correct: number;
  total: number;
  results: { question_id: string; is_correct: boolean; correct_answer: string; correct_count: number; total_count: number }[];
  badge_earned: boolean;
}> {
  if (
    typeof exerciseId !== "string" || !exerciseId || !Array.isArray(answers) ||
    answers.length < 1 ||
    answers.length > 100 ||
    answers.some((answer) => !answer || typeof answer.question_id !== "string" || !answer.question_id ||
      typeof answer.student_answer !== "string" || answer.student_answer.length > 5000)
  ) {
    throw new Error("Invalid answers");
  }
  if (adventureFor(exerciseId)) throw new Error("Use the adventure instead.");
  const questionIds = answers.map((a) => a.question_id);
  if (new Set(questionIds).size !== questionIds.length) throw new Error("Invalid answers");
  const accessResult = await getStudentExerciseAccess(exerciseId);
  if (!accessResult.access) throw new Error(accessResult.reason === "session_expired" ? "Session expired" : "Not authorised");
  const access = accessResult.access;
  const ticket = verifyExerciseTicket(attemptTicket, access.userId, exerciseId, questionIds);

  const { data: allowed, error: rateError } = await access.admin.rpc(
    "consume_exercise_rate_limit",
    { p_student: access.userId, p_action: "submit" }
  );
  if (rateError || allowed !== true) throw new Error("Too many submissions");

  // Fetch canonical correct answers for every submitted question
  const { data: questions, error: qErr } = await access.admin
    .from("exercise_questions")
    .select("id, exercise_id, correct_answer, metadata, exercises(game_type, chapter_id, is_boss)")
    .in("id", questionIds);

  if (
    qErr ||
    !questions ||
    questions.length !== questionIds.length ||
    (questions as any[]).some((question) => !questionBelongsToExercise(access.exercise, question))
  ) {
    throw new Error("Could not load questions");
  }

  const qMap = new Map((questions as any[]).map((q) => [q.id, q]));

  // Score every answer server-side from canonical DB data
  const results = answers.map(({ question_id, student_answer }) => {
    const q = qMap.get(question_id) as any | undefined;
    if (!q) return { question_id, is_correct: false, correct_answer: "", correct_count: 0, total_count: 1 };
    const correctAnswer: string = q.correct_answer ?? "";
    const parentExercise = q.exercises as { game_type: string } | null;
    const gameType: string = parentExercise?.game_type ?? "multiple_choice";
    const score = scoreAnswerDetails(student_answer, correctAnswer, gameType, q.metadata);
    return {
      question_id,
      is_correct: score.isCorrect,
      correct_answer: correctAnswer,
      correct_count: score.earned,
      total_count: score.possible,
    };
  });

  // Build the payload for the SECURITY DEFINER RPC
  const rpcPayload = answers.map((a, idx) => ({
    question_id:    a.question_id,
    student_answer: a.student_answer,
    is_correct:     results[idx].is_correct,
    points_earned:  results[idx].correct_count,
    points_possible: results[idx].total_count,
  }));

  // This RPC is deliberately granted only to the service role. The browser
  // and authenticated Supabase clients cannot submit their own correctness
  // flags or progress values directly.
  const { data: summary, error: rpcErr } = await access.admin
    .rpc("submit_exercise_attempt_once", {
      p_ticket: ticket.id,
      p_student:     access.userId,
      p_exercise_id: exerciseId,
      p_answers:     rpcPayload,
      p_results: results,
    })
    .single();

  if (rpcErr) throw new Error(`Submission failed: ${rpcErr.message}`);

  const s = summary as { score_pct: number; correct: number; total: number; badge_earned: boolean; results: typeof results };
  return {
    score_pct:    s.score_pct,
    correct:      s.correct,
    total:        s.total,
    results: s.results,
    badge_earned: s.badge_earned,
  };
}

export async function joinClass(formData: FormData): Promise<void> {
  // Strip whitespace and uppercase. The RPC also normalises, but doing it
  // here keeps the rate-limit accounting honest (junk input still counts).
  const raw = ((formData.get("code") as string) || "")
    .replace(/\s+/g, "")
    .toUpperCase();
  if (!raw) {
    redirect("/learn/join?error=missing");
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .rpc("join_class_by_code", { p_code: raw })
    .maybeSingle();

  if (error) {
    // The RPC raises 'rate_limited' when a user has tried too many codes
    // in a short window. Every other error gets a generic message so we
    // don't leak DB internals or hint at which codes exist.
    const msg = (error.message ?? "").toLowerCase();
    if (msg.includes("rate_limited")) {
      redirect("/learn/join?error=ratelimited");
    }
    redirect("/learn/join?error=invalid");
  }
  if (!data) {
    // Empty result = code unknown or expired. Same generic error.
    redirect("/learn/join?error=invalid");
  }

  revalidatePath("/learn");
  redirect("/learn");
}
