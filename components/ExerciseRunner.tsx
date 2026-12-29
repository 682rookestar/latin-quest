"use client";
import { useEffect, useMemo, useState } from "react";
import { DRAFT_KEY, parseExerciseDraft } from "@/lib/exercise-draft";
import Image from "next/image";
import Link from "next/link";
import type { Exercise, ExerciseQuestionPublic, GameType } from "@/lib/types";
import { checkAnswer, submitExercise } from "@/app/learn/actions";
import { pictureNumber } from "@/lib/olympus";
import { PictureChoice, PicturePrompt } from "./OlympusPictures";
import { ChapterPicturePrompt, Tile } from "./ChapterPictures";
import { covers, publicVisual } from "@/lib/picture-rounds";

type CollectedAnswer = { question_id: string; student_answer: string };
type QuestionResult  = { question_id: string; is_correct: boolean; correct_answer: string; correct_count: number; total_count: number };
type FinalResult = {
  score_pct:    number;
  correct:      number;
  total:        number;
  results:      QuestionResult[];
  badge_earned: boolean;
};

export default function ExerciseRunner({
  exercise,
  questions: incomingQuestions,
  backHref,
  studentId,
  attemptTicket,
}: {
  exercise:  Exercise;
  questions: ExerciseQuestionPublic[];
  backHref:  string;
  studentId?: string;
  attemptTicket?: string;
}) {
  // Server Actions may refresh this page and generate a new shuffled list.
  // Pin the complete question data for this attempt, including boss samples,
  // so the current index, checked answer and submitted ID always agree.
  const [questions, setQuestions] = useState(() => incomingQuestions);
  const [ticket, setTicket] = useState(attemptTicket);
  const [requiresTicket] = useState(Boolean(attemptTicket));
  const [i, setI]                 = useState(0);
  const [answer, setAnswer]       = useState<any>(null);
  const [checking, setChecking]   = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [checkResult, setCheckResult] = useState<Omit<QuestionResult, "question_id"> | null>(null);
  const [collected, setCollected] = useState<CollectedAnswer[]>([]);
  const [finalResult, setFinalResult] = useState<FinalResult | null>(null);
  const [submitting, setSubmitting]   = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [draftReady, setDraftReady] = useState(!studentId);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!studentId) return;
    try {
      const draft = parseExerciseDraft(sessionStorage.getItem(DRAFT_KEY), studentId, exercise.id);
      sessionStorage.removeItem(DRAFT_KEY);
      if (draft && (!requiresTicket || draft.ticket)) {
        setTicket(draft.ticket);
        setQuestions(draft.questions);
        setI(draft.index);
        setAnswer(draft.answer);
        setCollected(draft.collected);
        setDraftNotice("Your unfinished exercise has been restored. Check your current answer again to continue.");
        if (draft.collected.length === draft.questions.length) {
          setSubmitError("Your answers were restored. Retry saving to retrieve or finish saving this attempt; it will not award a duplicate score.");
        }
      }
    } catch { setDraftNotice("Progress recovery is unavailable in this browser. Keep this page open until your results are saved."); }
    setDraftReady(true);
  }, [studentId, exercise.id, requiresTicket]);

  useEffect(() => {
    if (!studentId || !draftReady) return;
    try {
      if (finalResult || (!collected.length && answer === null)) sessionStorage.removeItem(DRAFT_KEY);
      else sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, owner: studentId,
        exercise: exercise.id, updatedAt: Date.now(), questions, index: i, answer, collected, ticket }));
    } catch { setDraftNotice("Progress recovery is unavailable in this browser. Keep this page open until your results are saved."); }
  }, [studentId, exercise.id, draftReady, questions, i, answer, collected, finalResult, ticket]);

  const q    = questions[i];
  // Boss rounds tag the originating game type in metadata.__game_type
  const game = (((q as any)?.metadata?.__game_type as GameType) ?? exercise.game_type) as GameType;

  function serialise(ans: any, g: GameType): string {
    return g === "word_type_sort" ? JSON.stringify(ans || {}) : String(ans ?? "").trim();
  }

  async function handleCheck() {
    if (checking) return;
    setChecking(true);
    setCheckError(null);
    setSessionExpired(false);
    const serialised = serialise(answer, game);
    try {
      // Refresh, if needed, under Supabase's browser lock before the Server
      // Action starts. This prevents two open tabs racing the middleware with
      // the same rotating refresh token. The server still authorises the user.
      const { createClient: createBrowserClient } = await import("@/lib/supabase/client");
      const { data: sessionData, error: sessionError } = await createBrowserClient().auth.getSession();
      if (sessionError || !sessionData.session) {
        setCheckError("Your session has expired. Sign in again, then return here and retry.");
        setSessionExpired(true);
        return;
      }
      const result = await checkAnswer(exercise.id, q.id, serialised);
      if ("error" in result) {
        setCheckError(result.error);
        setSessionExpired(result.code === "session_expired");
      } else {
        setCheckResult(result);
      }
    } catch {
      setCheckError("We couldn’t check your answer. It has not been marked incorrect. Please try Check again.");
      setSessionExpired(false);
    } finally {
      setChecking(false);
    }
  }

  async function handleNext() {
    if (!checkResult || submitting) return;

    const serialised  = serialise(answer, game);
    const newCollected = [...collected, { question_id: q.id, student_answer: serialised }];
    setCollected(newCollected);
    if (i + 1 >= questions.length) {
      await handleFinish(newCollected);
    } else {
      setCheckResult(null);
      setCheckError(null);
      const nextQ: any = questions[i + 1];
      const nextGame: string = nextQ?.metadata?.__game_type ?? exercise.game_type;
      setAnswer(nextGame === "word_type_sort" ? {} : null);
      setI(i + 1);
    }
  }

  async function handleFinish(finalAnswers: CollectedAnswer[]) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = ticket ? await submitExercise(exercise.id, finalAnswers, ticket) : await submitExercise(exercise.id, finalAnswers);
      setFinalResult(result);
    } catch {
      setSubmitError(
        "We couldn’t confirm that your results were saved. Your answers are still here. Check your connection and retry saving."
      );
      setSubmitting(false);
    }
  }

  // ── Empty exercise ────────────────────────────────────────────────────────
  if (!draftReady) return <p role="status">Restoring your exercise…</p>;
  if (!questions.length) {
    return (
      <div className="max-w-2xl mx-auto card p-8 text-center">
        <p className="text-ink/70">This exercise has no questions yet.</p>
        <Link href={backHref} className="btn-ghost mt-4">Back to chapter</Link>
      </div>
    );
  }

  // ── Saving results (brief interstitial after last question) ───────────────
  if (submitting && !finalResult) {
    return (
      <div className="max-w-2xl mx-auto card p-8 text-center">
        <p role="status" className="text-ink/60 text-sm">Saving your results… Please keep this page open.</p>
        {submitError && <p className="text-wine text-sm mt-3">{submitError}</p>}
      </div>
    );
  }

  if (submitError && !finalResult) {
    return (
      <div className="max-w-2xl mx-auto card p-8 text-center space-y-4">
        <h2 className="text-xl font-semibold">Your answers are ready to save</h2>
        <p role="alert" className="text-wine text-sm">{submitError}</p>
        <button className="btn-primary" onClick={() => handleFinish(collected)}>Retry saving results</button>
        <p className="text-ink/60 text-xs">Keep this page open. If your session expired, sign in in another tab and then retry here.</p>
      </div>
    );
  }

  // ── Done screen ───────────────────────────────────────────────────────────
  if (finalResult) {
    const { score_pct, correct, total, results, badge_earned } = finalResult;
    const resultMap    = new Map(results.map((r) => [r.question_id, r]));
    // Look up by question_id not by index — router.refresh() can reorder the
    // questions prop after submission, making index-based lookup unreliable.
    const collectedMap = new Map(collected.map((c) => [c.question_id, c.student_answer]));

    return (
      <div className="max-w-2xl mx-auto card p-8 text-center">
        <div className="text-6xl mb-3">
          {score_pct >= 80 ? "🏆" : score_pct >= 50 ? "🌿" : "📜"}
        </div>
        <h2 className="text-2xl font-bold">{score_pct}%</h2>
        <p className="text-ink/70 mt-1">{correct} of {total} correct</p>

        {badge_earned && (
          <div className="mt-4 rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold">
            🎖 <span className="font-semibold">Chapter badge earned!</span> You've mastered this chapter.
          </div>
        )}

        {submitError && (
          <p className="text-wine text-sm mt-3">{submitError}</p>
        )}

        <div className="flex gap-2 justify-center mt-6">
          <button
            className="btn-primary"
            onClick={() => {
              // A new attempt needs a fresh server-issued ticket and question set.
              if (attemptTicket) { window.location.reload(); return; }
              setQuestions(incomingQuestions);
              setI(0);
              setCollected([]);
              setFinalResult(null);
              setSubmitting(false);
              setCheckResult(null);
              setCheckError(null);
              setSubmitError(null);
              setDraftNotice(null);
              const firstQ: any    = incomingQuestions[0];
              const firstGame: string = firstQ?.metadata?.__game_type ?? exercise.game_type;
              setAnswer(firstGame === "word_type_sort" ? {} : null);
            }}
          >
            Try again
          </button>
          <Link className="btn-ghost" href={backHref}>Back to chapter</Link>
        </div>

        {/* Per-question review — correct answers come from the server response */}
        <div className="mt-6 text-left">
          <h3 className="font-semibold mb-2 text-sm">Review</h3>
          <ol className="text-sm space-y-2">
            {questions.map((qq, idx) => {
              const r = resultMap.get(qq.id);
              return (
                <li
                  key={qq.id}
                  className={`p-2 rounded ${r?.is_correct ? "bg-olive/10" : "bg-wine/10"}`}
                >
                  <div className="text-xs text-ink/60">{idx + 1}. {qq.prompt}</div>
                  <div className="flex justify-between text-xs">
                    <span>
                      your answer:{" "}
                      <span className="font-mono">
                        {r && r.total_count > 1 ? `${r.correct_count} of ${r.total_count} correctly sorted` : collectedMap.get(qq.id) || "—"}
                      </span>
                    </span>
                    {r && r.total_count <= 1 && <span>
                      expected:{" "}
                      <span className="font-mono">{r?.correct_answer ?? "—"}</span>
                    </span>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  // ── Active question ───────────────────────────────────────────────────────
  const isAnswerEmpty =
    answer === "" ||
    answer === null ||
    (game === "word_type_sort" && typeof answer === "object" && !Object.keys(answer ?? {}).length);

  return (
    <div className="max-w-2xl mx-auto">
      {draftNotice && <p role="status" className="text-sm mb-4">{draftNotice}</p>}
      <Link href={backHref} className="text-sm text-ink/60 hover:underline">
        {"<- back to chapter"}
      </Link>

      <div className="card p-6 mt-3">
        <div className="flex items-center justify-between text-xs text-ink/60">
          <span>Question {i + 1} of {questions.length}</span>
          <span className="chip-sky">{exercise.title}</span>
        </div>
        <div className="mt-1 h-1.5 bg-ink/10 rounded">
          <div
            className="h-1.5 bg-wine rounded transition-all"
            style={{ width: `${(i / questions.length) * 100}%` }}
          />
        </div>

        <QuestionView
          q={q}
          game={game}
          answer={answer}
          setAnswer={setAnswer}
          locked={!!checkResult || checking}
        />

        <div className="mt-6 flex justify-end gap-2">
          {!checkResult ? (
            <button
              className="btn-primary"
              onClick={handleCheck}
              disabled={checking || isAnswerEmpty}
            >
              {checking ? "Checking…" : "Check"}
            </button>
          ) : (
            <>
              <FeedbackBadge
                ok={checkResult.is_correct}
                expected={checkResult.correct_answer}
                correctCount={checkResult.correct_count}
                totalCount={checkResult.total_count}
              />
              <button className="btn-gold" onClick={handleNext}>
                {i + 1 >= questions.length ? "Finish" : "Next"}
              </button>
            </>
          )}
        </div>
        {checkError && (
          <div role="alert" className="mt-3 text-sm text-wine space-y-3">
            <p>{checkError}</p>
            {sessionExpired && (
              <a
                className="btn-primary inline-block"
                href="/login?error=student_session_expired"
                target="_blank"
                rel="noopener noreferrer"
              >
                Your session has expired — sign in again
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FeedbackBadge({ ok, expected, correctCount, totalCount }: {
  ok: boolean;
  expected: string;
  correctCount: number;
  totalCount: number;
}) {
  return (
    <span className={`chip ${ok ? "bg-olive/20 text-olive" : "bg-wine/20 text-wine"}`}>
      {ok
        ? "Correct"
        : totalCount > 1
          ? `${correctCount} of ${totalCount} correct`
          : (<>Expected: <span className="font-mono ml-1">{expected}</span></>)}
    </span>
  );
}

function QuestionView({
  q,
  game,
  answer,
  setAnswer,
  locked,
}: {
  q:         ExerciseQuestionPublic;
  game:      GameType;
  answer:    any;
  setAnswer: (v: any) => void;
  locked:    boolean;
}) {
  const opts: string[] = useMemo(() => {
    const raw = Array.isArray(q.options) ? [...q.options] : [];
    for (let j = raw.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [raw[j], raw[k]] = [raw[k], raw[j]];
    }
    return raw;
  }, [q.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const visual = covers.has(q.exercise_id) ? publicVisual(q.metadata?.visual) : null;
  if (visual) {
    return (
      <div className="mt-4">
        <ChapterPicturePrompt visual={visual} prompt={q.prompt} />
        <OptionGrid opts={opts} answer={answer} setAnswer={setAnswer} locked={locked}
          tiles={"tiles" in visual ? opts.map(o => visual.tiles[q.options.indexOf(o)]) : undefined} />
      </div>
    );
  }

  const picture = pictureNumber(q.id);
  if (picture) {
    return (
      <div className="mt-4">
        <PicturePrompt number={picture} prompt={q.prompt} />
        <OptionGrid opts={opts} answer={answer} setAnswer={setAnswer} locked={locked} pictures={picture <= 12} />
      </div>
    );
  }

  if (game === "word_type_sort") {
    const md  = (q.metadata ?? {}) as { words: { word: string }[]; types: string[] };
    const ans = (answer || {}) as Record<string, string>;
    return (
      <div className="mt-4">
        <p className="text-lg">{q.prompt}</p>
        <div className="mt-4 grid grid-cols-1 gap-2">
          {md.words?.map((w) => (
            <div
              key={w.word}
              className="flex items-center justify-between gap-3 p-2 rounded bg-ink/5 border border-ink/10"
            >
              <span className="font-medium">{w.word}</span>
              <select
                className="input w-44"
                value={ans[w.word] ?? ""}
                onChange={(e) => setAnswer({ ...ans, [w.word]: e.target.value })}
                disabled={locked}
              >
                <option value="" disabled>choose…</option>
                {md.types?.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (game === "preposition_picture") {
    const md = (q.metadata ?? {}) as { svg?: string; caption?: string };
    return (
      <div className="mt-4">
        <p className="text-lg">{q.prompt}</p>
        {md.svg && (
          <div className="mt-3 flex justify-center rounded-lg p-3 border border-ink/10 bg-[#E5E7EB]">
            <Image
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(md.svg)}`}
              alt={md.caption || "Latin preposition illustration"}
              width={640}
              height={360}
              className="h-auto max-h-80 w-auto max-w-full"
              unoptimized
            />
          </div>
        )}
        {md.caption && (
          <p className="text-xs text-ink/50 text-center mt-1">{md.caption}</p>
        )}
        <OptionGrid opts={opts} answer={answer} setAnswer={setAnswer} locked={locked} />
      </div>
    );
  }

  if (game === "translation") {
    return (
      <div className="mt-4">
        <p className="text-sm text-ink/60">Translate:</p>
        <p className="text-xl italic mt-1">{q.prompt}</p>
        <textarea
          className="input mt-3 min-h-[5rem]"
          placeholder="type your translation…"
          value={answer || ""}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={locked}
        />
      </div>
    );
  }

  if (game === "fill_gap" && !opts.length) {
    return (
      <div className="mt-4">
        <p className="text-lg">{q.prompt}</p>
        <input
          className="input mt-3"
          placeholder="type the missing word…"
          value={answer || ""}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={locked}
        />
      </div>
    );
  }

  return (
    <div className="mt-4">
      <p className="text-lg">{q.prompt}</p>
      <OptionGrid opts={opts} answer={answer} setAnswer={setAnswer} locked={locked} />
    </div>
  );
}

function OptionGrid({
  opts,
  answer,
  setAnswer,
  locked,
  pictures = false,
  tiles,
}: {
  pictures?: boolean;
  tiles?: number[];
  opts:      string[];
  answer:    any;
  setAnswer: (v: any) => void;
  locked:    boolean;
}) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      {opts.map((o, idx) => {
        const active = answer === o;
        return (
          <button
            key={idx}
            type="button"
            aria-pressed={active}
            disabled={locked}
            onClick={() => setAnswer(o)}
            className={`text-left [overflow-wrap:anywhere] p-3 rounded-lg border transition focus-visible:outline-sky ${pictures ? "relative px-1 sm:px-3" : ""} ${
              active
                ? "border-sky bg-sky/15 text-sky"
                : "border-ink/15 bg-ink/5 hover:bg-ink/10"
            }`}
          >
            {tiles ? <span className="flex flex-col items-center gap-2 text-center">
              <Tile index={tiles[idx]} className="w-full max-w-28 rounded-lg" />
              <span>{o}{active && <span aria-hidden="true"> ✓</span>}</span>
            </span> : pictures ? <PictureChoice label={o} /> : o}
            {pictures && active && <span aria-hidden="true" className="absolute right-1 top-1 rounded-full bg-sky text-parchment px-1.5">✓</span>}
          </button>
        );
      })}
    </div>
  );
}
