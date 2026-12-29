import "server-only";
import { randomUUID } from "node:crypto";
import type { createAdminClient } from "./supabase/admin";
import { objectives, TEMPLE_ID, type TempleView, type Inscription } from "./temple";

const hints = [
  "Prīma means first. Tertia means third.",
  "Verba is neuter plural. Tria means three.",
  "Puer is a boy, puella a girl, iuvenis a young man.",
  "Hōra means hour. Quīnta is fifth.",
  "Nona is ninth. Nine is IX.",
  "Secunda is second, quārta fourth, quīnta fifth.",
  "Hīc means here. Ibi is there, further away.",
  "Septem means seven.",
  "Eme means buy. Tria means three.",
  "Duae is the feminine form of two.",
  "Quattuor means four. Double that for the payment.",
  "Begin with the prophetess, then the crowned king, the girl and the boy.",
  "The boy must sleep. The girl must reply.",
  "Ask with the girl, then warn with the young man.",
  "Light the first, second and fourth shelves.",
  "The ending -te speaks to more than one person. Both children must sleep.",
  "Ibi means there, hīc means here.",
  "Meus belongs to the speaker, tuus to the listener, noster to both.",
  "Use the third, first, fourth and second seals in your pack.",
  "The girl asks, the boy warns, and the Sibyl replies.",
];

type Run = {
  pupil: string; run_id: string; revision: number; step: number; moves: number;
  first_answers: string[]; hints: number[]; saved: boolean; started_at: string; finished_at: string | null;
};
type Admin = ReturnType<typeof createAdminClient>;
type Move = { revision: number; run: string; action: "answer" | "hint" | "restart"; value?: string };

export function matches(id: string, step: number, answer: string, key: string) {
  // The two children can obey the plural command in either order.
  return id === TEMPLE_ID && step === 15 ? answer.split(",").sort().join(",") === key : answer === key;
}

export async function playTemple(admin: Admin, pupil: string, id: string, move?: Move): Promise<TempleView> {
  const original = id === TEMPLE_ID;
  const table = original ? "temple_runs" : "adventure_runs";
  const scope: Record<string,string> = original ? { pupil } : { pupil, exercise_id: id };
  const load = async () => {
    // Never reuse a render-memoised GET after an insert or concurrent move.
    const { data, error } = await admin.from(table).select("*").match(scope)
      .abortSignal(new AbortController().signal).maybeSingle();
    if (error) throw new Error("Could not read adventure");
    return data as Run | null;
  };
  let run = await load();
  if (!run) {
    const { data, error } = await admin.from(table).upsert(scope, { onConflict:original ? "pupil" : "exercise_id,pupil", ignoreDuplicates:true })
      .select("*").maybeSingle();
    if (error) throw new Error("Could not start adventure");
    run = data ?? await load();
  }
  if (!run) throw new Error("Could not restore adventure");
  const { data: rows, error } = await admin.from("exercise_questions").select("id,position,correct_answer,prompt,metadata")
    .eq("exercise_id", id).order("position");
  if (error || !rows || rows.length !== 20 || rows.some((q,i) => q.position !== i+1)) throw new Error("Incomplete adventure");

  let message: string | undefined;
  async function change(previous: Run, patch: Partial<Run>): Promise<Run> {
    const { data, error } = await admin.from(table).update({ ...patch, revision: previous.revision + 1 })
      .match(scope).eq("run_id", previous.run_id).eq("revision", previous.revision).select("*").maybeSingle();
    if (error) throw new Error("Progress could not be saved");
    if (data) return data as Run;
    const latest = await load();
    if (!latest) throw new Error("Could not synchronise adventure");
    message = "Your latest progress has been restored.";
    return latest;
  }

  if (move && move.run === run.run_id && move.revision === run.revision) {
    const step = run.step;
    if (move.action === "restart" && run.saved) {
      run = await change(run, { run_id: randomUUID(), first_answers: [], hints: [], moves: 0, step: 0,
        saved: false, started_at: new Date().toISOString(), finished_at: null });
    } else if (step < 20 && move.action === "hint" && !run.hints.includes(step)) {
      run = await change(run, { hints: [...run.hints,step] });
    } else if (step < 20 && move.action === "answer" && typeof move.value === "string"
      && /^[a-z0-9,:]{1,96}$/.test(move.value)) {
      const solved = matches(id,step, move.value, rows[step].correct_answer);
      const answers = run.first_answers.length === step ? [...run.first_answers, move.value] : run.first_answers;
      message = solved ? "The inscription glows. The next clue is revealed." : "The lock stays shut. Adjust your move or ask for a hint.";
      run = await change(run,{ step: step + Number(solved), first_answers: answers, moves: run.moves + 1,
        ...(solved && step === 19 ? { finished_at: new Date().toISOString() } : {}) });
    }
  }

  const results = run.first_answers.map((answer,i) => ({
    question_id: rows[i].id, student_answer: answer, is_correct: matches(id,i,answer,rows[i].correct_answer),
  }));
  // A disconnect between the receipt and the local flag is safe: the same run is retried.
  if (run.step === 20 && !run.saved) {
    if (results.length !== 20) throw new Error("Missing objectives");
    const { error } = await admin.rpc("submit_exercise_attempt_once", {
      p_ticket: run.run_id, p_student: pupil, p_exercise_id: id, p_answers: results, p_results: results,
    });
    if (!error) run = await change(run, { saved: true });
    else message = "Your escape is recorded. Retry to save your score.";
  }
  const step = run.step;
  const clue = (i:number): Inscription => {
    if (original) return { ...objectives[i], hint: hints[i] };
    const { kind, instruction, options, hint } = rows[i].metadata;
    return { kind, instruction, options, hint, line: rows[i].prompt };
  };
  const puzzle = step < 20 ? clue(step) : undefined;
  if (puzzle && !run.hints.includes(step)) delete puzzle.hint;
  return {
    revision: run.revision, run: run.run_id, step, moves: run.moves, saved: run.saved,
    hinted: run.hints, missed: run.first_answers.flatMap((a,i) => matches(id,i,a,rows[i].correct_answer) ? [] : [i]),
    seconds: Math.max(0, Math.floor(((run.finished_at ? Date.parse(run.finished_at) : Date.now()) - Date.parse(run.started_at))/1000)),
    puzzle,
    review: step === 20 ? rows.map((_,i) => { const {line,instruction} = clue(i); return {line,instruction}; }) : undefined,
    message,
  };
}
