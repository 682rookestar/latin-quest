import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import ExerciseRunner from "@/components/ExerciseRunner";
import type { ExerciseQuestionPublic } from "@/lib/types";
import { publicQuestionMetadata } from "@/lib/security";
import { issueExerciseTicket } from "@/lib/exercise-ticket";
import { covers, pictureIds, publicVisual } from "@/lib/picture-rounds";
import { adventureFor, adventureIds } from "@/lib/temple";
import { playTemple } from "@/lib/temple-server";
import Temple from "@/components/temple/Temple";

const BOSS_SAMPLE_SIZE = 15;

export default async function ExercisePage({
  params,
}: {
  params: Promise<{ id: string; exId: string }>;
}) {
  const { id, exId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: exercise }, { data: profile }, { data: membership }] = await Promise.all([
    supabase.from("exercises").select("*").eq("id", exId).single(),
    supabase.from("profiles").select("role").eq("id", user.id).single(),
    supabase.from("class_members").select("class_id").eq("student_id", user.id).limit(1).maybeSingle(),
  ]);
  if (!exercise) notFound();
  if (exercise.chapter_id !== id) notFound();
  if (profile?.role !== "student") redirect("/dashboard");
  if (!membership) redirect("/learn/join");

  // Honour the per-class chapter lock here too -- a student could
  // otherwise bookmark a deep exercise URL and bypass the /learn UI.
  const { data: lockedRows, error: lockError } = await supabase.rpc("locked_chapters_for_me");
  if (lockError || !Array.isArray(lockedRows)) throw new Error("Class access could not be confirmed. Please try again.");
  const isLocked = ((lockedRows as any[]) ?? []).some(
    (r) => r.chapter_id === exercise.chapter_id
  );
  if (isLocked) redirect("/learn?locked=1");

  // Answer rows are deliberately inaccessible to browser/authenticated
  // database clients. This server component may read them only after the
  // pupil, enrolment, exercise, and chapter-lock checks above have passed.
  const admin = createAdminClient();
  const adventure = adventureFor(exercise.id);
  if (adventure) {
    if (exercise.game_type !== "temple") notFound();
    return <Temple key={user.id + exercise.id} adventure={adventure} initial={await playTemple(admin, user.id, exercise.id)} backHref={`/learn/chapter/${id}`} />;
  }
  let questions: any[] = [];

  if (exercise.is_boss) {
    // Pull all sibling exercises in this chapter (non-boss), and a generous
    // sample of their questions. We then shuffle and slice client-server-side
    // and tag each question with its source game_type + skill_id so the
    // runner can render and score it correctly.
    const { data: siblings } = await supabase
      .from("exercises")
      .select("id, game_type, skill_id")
      .eq("chapter_id", exercise.chapter_id)
      .not("id", "in", `(${[...pictureIds, ...adventureIds].join(",")})`)
      .eq("is_boss", false);

    const siblingIds = (siblings ?? []).map((s: any) => s.id);
    if (siblingIds.length === 0) {
      questions = [];
    } else {
      const { data: pool } = await admin
        .from("exercise_questions")
        .select("id, exercise_id, prompt, options, metadata, position")
        .in("exercise_id", siblingIds);

      const byParent: Record<string, { game_type: string; skill_id: string | null }> = {};
      for (const s of siblings as any[]) byParent[s.id] = { game_type: s.game_type, skill_id: s.skill_id };

      const annotated = (pool ?? []).map((q: any) => ({
        ...q,
        metadata: {
          ...(q.metadata ?? {}),
          __game_type: byParent[q.exercise_id]?.game_type ?? "multiple_choice",
          __skill_id: byParent[q.exercise_id]?.skill_id ?? null,
        },
      }));

      // Filter out word_type_sort and preposition_picture: they need full
      // metadata we'd rather treat as their own gameplay loop than a quick boss
      // hit. (Keep them in their regular exercises.)
      const playable = annotated.filter(
        (q) => !["word_type_sort", "preposition_picture"].includes(q.metadata.__game_type as string)
      );

      // Fisher-Yates, take first N
      for (let i = playable.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [playable[i], playable[j]] = [playable[j], playable[i]];
      }
      questions = playable.slice(0, BOSS_SAMPLE_SIZE).map((q, idx) => ({ ...q, position: idx + 1 }));
    }
  } else {
    const { data: own } = await admin
      .from("exercise_questions")
      .select("id, exercise_id, prompt, options, metadata, position")
      .eq("exercise_id", exId)
      .order("position");

    const list = [...(own ?? [])];

    // Look up this student's prior history on these specific questions
    // so we can put their weak spots first. attempt_answers has no
    // student_id, so we filter through the attempts FK.
    const questionIds = list.map((q: any) => q.id);
    const history: Record<string, { right: number; wrong: number }> = {};
    if (questionIds.length > 0) {
      const { data: prev } = await supabase
        .from("attempt_answers")
        .select("question_id, is_correct, attempts!inner(student_id)")
        .in("question_id", questionIds)
        .eq("attempts.student_id", user.id);
      for (const a of (prev ?? []) as any[]) {
        const h = (history[a.question_id] ??= { right: 0, wrong: 0 });
        if (a.is_correct) h.right += 1; else h.wrong += 1;
      }
    }

    // Score = (#wrong) - (#right). Higher score = needs more practice.
    //   never seen     -> 0
    //   always wrong   -> +N
    //   always right   -> -N
    //   half-and-half  -> ~0
    // Sort descending; ties broken randomly so the order still feels
    // fresh between attempts.
    const scored = list.map((q: any) => {
      const h = history[q.id] ?? { right: 0, wrong: 0 };
      return { q, score: h.wrong - h.right, jitter: Math.random() };
    });
    scored.sort((a, b) => (b.score - a.score) || (a.jitter - b.jitter));

    // Re-stamp position so the runner's "Question N of M" counter
    // numbers them in the new (priority) order.
    questions = scored.map((s, idx) => ({ ...s.q, position: idx + 1 }));
  }

  // Allow-list metadata before crossing the Server/Client Component boundary.
  // Word-sort answer mappings remain server-only even though the words and
  // available categories are needed to render the activity.
  const publicQuestions: ExerciseQuestionPublic[] = (questions as any[]).map((question) => {
    const gameType = question.metadata?.__game_type ?? exercise.game_type;
    const metadata = {
      ...(publicQuestionMetadata(question.metadata, gameType) ?? {}),
      ...(covers.has(exercise.id) ? { visual: publicVisual(question.metadata) } : {}),
      ...(question.metadata?.__game_type ? { __game_type: question.metadata.__game_type } : {}),
      ...(question.metadata?.__skill_id ? { __skill_id: question.metadata.__skill_id } : {}),
    };
    return { ...question, metadata: Object.keys(metadata).length ? metadata : null };
  });

  return (
    <ExerciseRunner
      key={`${user.id}:${exercise.id}`}
      studentId={user.id}
      attemptTicket={publicQuestions.length ? issueExerciseTicket(user.id, exercise.id, publicQuestions.map(q => q.id)) : undefined}
      exercise={exercise}
      questions={publicQuestions}
      backHref={`/learn/chapter/${id}`}
    />
  );
}
