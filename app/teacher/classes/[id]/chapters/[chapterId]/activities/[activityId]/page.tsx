import Link from "next/link";
import { redirect } from "next/navigation";
import {
  summariseActivity,
  summarisePupilAttempts,
  type ActivityAttempt,
} from "@/lib/activity-analytics";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { adventureFor, TEMPLE_ID } from "@/lib/temple";
import { matches } from "@/lib/temple-server";

const PAGE_SIZE = 1000;

function formatDate(value: string | null) {
  if (!value) return "-";
  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function ActivityDetail({
  params,
}: {
  params: Promise<{ id: string; chapterId: string; activityId: string }>;
}) {
  const { id, chapterId, activityId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: klass }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user.id).single(),
    supabase
      .from("classes")
      .select("id, name")
      .eq("id", id)
      .eq("teacher_id", user.id)
      .is("archived_at", null)
      .maybeSingle(),
  ]);
  if (profile?.role !== "teacher") redirect("/learn");
  if (!klass) redirect("/teacher");

  const [{ data: chapter }, { data: activity }, { data: members }] = await Promise.all([
    supabase.from("chapters").select("id, number, title").eq("id", chapterId).maybeSingle(),
    supabase
      .from("exercises")
      .select("id, title, description, game_type")
      .eq("id", activityId)
      .eq("chapter_id", chapterId)
      .maybeSingle(),
    supabase
      .from("class_members")
      .select("student_id, profiles(id, display_name, email)")
      .eq("class_id", id),
  ]);
  if (!chapter || !activity) redirect(`/teacher/classes/${id}`);

  const studentIds = (members ?? []).map((member) => member.student_id);
  // Restricted to this teacher's current class, after the ownership checks above.
  const adventure = activity.game_type === "temple" && adventureFor(activity.id);
  let objectives: {line:string}[] = [];
  const runs = new Map<string, {step:number; hints:number[]; missed:string[]; elapsed:number|null}>();
  if (adventure && studentIds.length) {
    const admin = createAdminClient();
    const [progress, keys] = await Promise.all([
      admin.from(activity.id === TEMPLE_ID ? "temple_runs" : "adventure_runs")
        .select("pupil,step,hints,first_answers,started_at,finished_at")
        .match(activity.id === TEMPLE_ID ? {} : { exercise_id: activity.id }).in("pupil", studentIds),
      admin.from("exercise_questions").select("correct_answer,prompt").eq("exercise_id", activity.id).order("position"),
    ]);
    if (progress.error || keys.error || keys.data.length !== 20) throw new Error("Cannot load temple progress");
    objectives = keys.data.map(q => ({line:q.prompt}));
    for (const row of progress.data) {
      const missed = (row.first_answers as string[]).flatMap((answer,i) =>
        matches(activity.id,i,answer,keys.data[i].correct_answer) ? [] : [objectives[i].line]);
      runs.set(row.pupil,{step:row.step,hints:row.hints,missed,
        elapsed:row.finished_at ? Math.round((Date.parse(row.finished_at)-Date.parse(row.started_at))/1000) : null});
    }
  }
  const attempts: ActivityAttempt[] = [];
  if (studentIds.length) {
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error } = await supabase
        .from("attempts")
        .select("student_id, exercise_id, score_pct, completed_at")
        .eq("exercise_id", activityId)
        .in("student_id", studentIds)
        .not("completed_at", "is", null)
        .order("completed_at", { ascending: false })
        .range(from, from + PAGE_SIZE - 1);
      if (error) throw error;
      attempts.push(...((data ?? []) as ActivityAttempt[]));
      if ((data?.length ?? 0) < PAGE_SIZE) break;
    }
  }

  const classSummary = summariseActivity(attempts, studentIds.length);
  const attemptsByPupil = new Map<string, ActivityAttempt[]>();
  for (const attempt of attempts) {
    const rows = attemptsByPupil.get(attempt.student_id) ?? [];
    rows.push(attempt);
    attemptsByPupil.set(attempt.student_id, rows);
  }

  const pupilRows = (members ?? []).map((member: any) => {
    const pupil = Array.isArray(member.profiles) ? member.profiles[0] : member.profiles;
    return {
      id: member.student_id,
      name: pupil?.display_name ?? pupil?.email ?? "Unknown pupil",
      email: pupil?.email ?? "",
      summary: summarisePupilAttempts(attemptsByPupil.get(member.student_id) ?? []),
    };
  }).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-8">
      <Link
        href={`/teacher/classes/${id}/chapters/${chapterId}`}
        className="text-sm text-ink/60 hover:underline"
      >
        &lsaquo; back to Chapter {chapter.number}
      </Link>

      <header>
        <p className="h-display text-sky text-xs tracking-[0.3em] mb-1">
          {klass.name} &middot; Chapter {chapter.number}
        </p>
        <h1 className="h-display text-3xl">{activity.title}</h1>
        {activity.description && <p className="text-sm text-ink/60 mt-2">{activity.description}</p>}
      </header>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-4"><div className="text-xs text-ink/60">Pupils completed</div><div className="text-2xl font-semibold mt-1">{classSummary.pupilsCompleted}/{classSummary.pupilCount}</div></div>
        <div className="card p-4"><div className="text-xs text-ink/60">Completion</div><div className="text-2xl font-semibold mt-1">{classSummary.completionRate}%</div></div>
        <div className="card p-4"><div className="text-xs text-ink/60">Total attempts</div><div className="text-2xl font-semibold mt-1">{classSummary.totalAttempts}</div></div>
        <div className="card p-4"><div className="text-xs text-ink/60">Class average</div><div className="text-2xl font-semibold mt-1">{classSummary.averageScore == null ? "-" : `${classSummary.averageScore}%`}</div></div>
      </section>

      {adventure && <section>
        <h2 className="h-display text-xl mb-3">Latest adventure</h2>
        <p className="text-sm text-ink/70 mb-3">First tries determine the score. Elapsed time includes breaks.</p>
        {pupilRows.map(pupil => {
          const run = runs.get(pupil.id);
          if (!run) return null;
          return <div key={pupil.id} className="card p-4 mb-2">
            <b>{pupil.name}</b> · {run.step}/20 solved · Hints: {run.hints.length}
            {run.elapsed !== null && <> · {Math.floor(run.elapsed/60)}m {run.elapsed%60}s elapsed</>}
            {!!run.missed.length && <p className="text-gold">Review: {run.missed.join(" · ")}</p>}
            {!!run.hints.length && <p>Hints used for: {run.hints.map(i=>objectives[i].line).join(" · ")}</p>}
          </div>;
        })}
      </section>}
      <section>
        <h2 className="h-display text-xl mb-3">Pupil activity</h2>
        {!pupilRows.length ? (
          <div className="card p-5 text-ink/60">There are no pupils in this class yet.</div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-ink/10 text-left text-xs text-ink/60">
                <tr>
                  <th className="p-3">Pupil</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Attempts</th>
                  <th className="p-3 text-right">Best</th>
                  <th className="p-3 text-right">Latest</th>
                  <th className="p-3">Last completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {pupilRows.map((pupil) => (
                  <tr key={pupil.id}>
                    <td className="p-3">
                      <Link href={`/teacher/classes/${id}/students/${pupil.id}`} className="font-medium hover:underline">
                        {pupil.name}
                      </Link>
                      <div className="text-xs text-ink/50">{pupil.email}</div>
                    </td>
                    <td className="p-3">
                      {pupil.summary.attempts ? <span className="chip-olive">Completed</span>
                        : runs.has(pupil.id) ? <span className="text-gold">In progress</span>
                        : <span className="text-ink/40">Not attempted</span>}
                    </td>
                    <td className="p-3 text-right font-mono">{pupil.summary.attempts}</td>
                    <td className="p-3 text-right">{pupil.summary.bestScore == null ? "-" : `${pupil.summary.bestScore}%`}</td>
                    <td className="p-3 text-right">{pupil.summary.latestScore == null ? "-" : `${pupil.summary.latestScore}%`}</td>
                    <td className="p-3 whitespace-nowrap">{formatDate(pupil.summary.lastCompletedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
