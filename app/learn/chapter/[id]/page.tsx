import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { covers, pictureIds } from "@/lib/picture-rounds";
import { Tile } from "@/components/ChapterPictures";
import { adventureFor, backdrop } from "@/lib/temple";
import { Portrait } from "@/components/OlympusPictures";

const GAME_LABELS: Record<string, string> = {
  vocab_match: "Vocab match",
  fill_gap: "Fill the gap",
  word_type_sort: "Word-type sort",
  tense_id: "Identify the tense",
  case_id: "Identify the case",
  adjective_agree: "Adjective agreement",
  adverb_use: "Adverb usage",
  preposition_picture: "Preposition practice",
  translation: "Translation",
  multiple_choice: "Quick quiz",
  person_id: "Identify the person",
  conjugation_id: "Identify the conjugation",
  boss: "Boss round",
};

const GAME_ICONS: Record<string, string> = {
  vocab_match: "🔤",
  fill_gap: "✏️",
  word_type_sort: "🗂",
  tense_id: "⏳",
  case_id: "📐",
  adjective_agree: "🤝",
  adverb_use: "💨",
  preposition_picture: "🖼",
  translation: "📜",
  multiple_choice: "❓",
  boss: "👑",
};

export default async function ChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [
    { data: chapter },
    { data: vocab },
    { data: grammar },
    { data: exercises },
    { data: attempts },
    { data: lockedRows },
  ] = await Promise.all([
    supabase.from("chapters").select("*").eq("id", id).single(),
    supabase.from("vocab_items").select("*").eq("chapter_id", id).order("part_of_speech"),
    supabase.from("grammar_topics").select("*").eq("chapter_id", id),
    supabase.from("exercises").select("id, title, description, game_type, position, grammar_topic_id, is_boss").eq("chapter_id", id).order("position"),
    supabase.from("attempts").select("exercise_id, score_pct, completed_at").eq("student_id", user.id).not("completed_at","is",null),
    supabase.rpc("locked_chapters_for_me"),
  ]);

  if (!chapter) redirect("/learn");

  // If this chapter is locked across all of the student's classes,
  // bounce them back to /learn rather than letting them deep-link in.
  // Teachers / admins are never locked (the RPC returns empty for them).
  const isLocked = ((lockedRows as any[]) ?? []).some(
    (r) => r.chapter_id === id
  );
  if (isLocked) redirect("/learn?locked=1");

  const bestScore: Record<string, number> = {};
  for (const a of (attempts ?? []) as any[]) {
    if (a.score_pct == null) continue;
    bestScore[a.exercise_id] = Math.max(bestScore[a.exercise_id] ?? 0, a.score_pct);
  }

  // Group vocab by part of speech
  const groupedVocab: Record<string, any[]> = {};
  for (const v of vocab ?? []) (groupedVocab[v.part_of_speech ?? "other"] ??= []).push(v);

  // Split exercises into boss + topic-tagged + general
  const allExercises = (exercises ?? []) as any[];
  const boss = allExercises.find(e => e.is_boss);
  const pictureRounds = allExercises.filter(e => pictureIds.includes(e.id));
  const temple = adventureFor(allExercises.find(e => e.game_type === "temple" && adventureFor(e.id))?.id ?? "");
  const topicMap: Record<string, any[]> = {};
  const general: any[] = [];
  for (const e of allExercises) {
    if (e.is_boss || pictureIds.includes(e.id) || adventureFor(e.id)) continue;
    if (e.grammar_topic_id) (topicMap[e.grammar_topic_id] ??= []).push(e);
    else general.push(e);
  }

  function ExerciseCard({ ex }: { ex: any }) {
    const best = bestScore[ex.id];
    return (
      <Link
        key={ex.id}
        href={`/learn/chapter/${id}/exercise/${ex.id}`}
        className="card p-4 hover:shadow-md transition block"
      >
        <div className="flex items-center justify-between">
          <div className="text-2xl">{GAME_ICONS[ex.game_type] ?? "🎯"}</div>
          <span className="chip-sky">{GAME_LABELS[ex.game_type] ?? ex.game_type}</span>
        </div>
        <h3 className="font-semibold mt-2">{ex.title}</h3>
        {ex.description && <p className="text-sm text-ink/60 mt-1 line-clamp-2">{ex.description}</p>}
        {best != null && <p className="text-xs text-olive mt-2">best: {best}%</p>}
      </Link>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <div className="flex items-baseline gap-3">
          <span className="chip-wine">Chapter {chapter.number}</span>
          <span className="text-xs text-ink/50">{chapter.subtitle}</span>
        </div>
        <h1 className="h-display text-3xl mt-2">{chapter.title}</h1>
        <p className="text-ink/70 mt-1">{chapter.description}</p>
        {chapter.grammar_summary && (
          <p className="text-sm text-ink/60 mt-3 italic">{chapter.grammar_summary}</p>
        )}
      </header>

      {temple && <Link prefetch={false} href={`/learn/chapter/${id}/exercise/${temple.id}`}
        style={{backgroundImage:`linear-gradient(90deg,#070f20 5%,#070f2077 65%,#070f2022), url(${backdrop(temple.number,0)})`}}
        className="block rounded-xl border border-gold/60 bg-cover bg-center p-6 sm:p-9 hover:border-gold">
        <span className="text-xs uppercase tracking-widest text-gold">Adventure mode · Chapter {temple.number}</span>
        <h2 className="h-display mt-2 text-3xl">{temple.title}</h2>
        <p className="mt-1">Five rooms. Twenty challenges. One way out.</p>
        <span className="btn-gold mt-5">{temple.number === 6 ? "Enter the temple" : "Enter the adventure"} →</span>
        {bestScore[temple.id] != null && <span className="ml-4">Best: {bestScore[temple.id]}%</span>}
      </Link>}

      {pictureRounds.map(pictures => (
        <Link key={pictures.id} href={`/learn/chapter/${id}/exercise/${pictures.id}`}
          className="card flex items-center gap-4 p-4 border-gold/40 bg-gradient-to-r from-gold/10 to-sky/5 hover:border-gold focus-visible:outline-sky">
          {covers.has(pictures.id)
            ? <Tile index={covers.get(pictures.id)!} className="w-20 sm:w-28 shrink-0 rounded-xl" />
            : <Portrait name="Minerva" className="w-20 sm:w-28 shrink-0 rounded-xl" />}
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-gold">Picture quiz · 20 questions</span>
            <h2 className="h-display text-xl mt-1">{pictures.title}</h2>
            <p className="text-sm text-ink/80">{pictures.description}</p>
            {bestScore[pictures.id] != null && <p className="text-sm text-olive mt-1">Best: {bestScore[pictures.id]}%</p>}
          </div>
          <span aria-hidden="true" className="ml-auto text-sky text-2xl">→</span>
        </Link>
      ))}

      {boss && (
        <section>
          <h2 className="h-display text-xl mb-3">Boss round</h2>
          <Link
            href={`/learn/chapter/${id}/exercise/${boss.id}`}
            className="card p-5 hover:shadow-md transition block bg-gradient-to-r from-wine/10 to-gold/10 border-wine/30"
          >
            <div className="flex items-center justify-between">
              <div className="text-3xl">👑</div>
              <span className="chip-wine">{GAME_LABELS.boss}</span>
            </div>
            <h3 className="text-lg font-semibold mt-2">{boss.title}</h3>
            <p className="text-sm text-ink/70 mt-1">{boss.description}</p>
            {bestScore[boss.id] != null && <p className="text-xs text-olive mt-2">best: {bestScore[boss.id]}%</p>}
          </Link>
        </section>
      )}

      <section>
        <h2 className="h-display text-xl mb-3">By grammar topic</h2>
        {!grammar?.length ? (
          <p className="text-ink/60">No grammar topics listed.</p>
        ) : (
          <div className="space-y-6">
            {(grammar ?? []).map((g: any) => {
              const exs = topicMap[g.id] ?? [];
              return (
                <div key={g.id}>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="chip-olive">{g.category}</span>
                    <h3 className="font-semibold">{g.name}</h3>
                    {!exs.length && <span className="text-xs text-ink/40">no exercise yet</span>}
                  </div>
                  {g.description && <p className="text-xs text-ink/60 mb-2 ml-1">{g.description}</p>}
                  {exs.length > 0 && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {exs.map((ex: any) => <ExerciseCard key={ex.id} ex={ex} />)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {general.length > 0 && (
        <section>
          <h2 className="h-display text-xl mb-3">General practice</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {general.map((ex: any) => <ExerciseCard key={ex.id} ex={ex} />)}
          </div>
        </section>
      )}

      <section className="grid md:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold mb-2">Grammar topics in this chapter</h3>
          {!grammar?.length ? (
            <p className="text-sm text-ink/60">No grammar topics listed.</p>
          ) : (
            <ul className="text-sm space-y-2">
              {grammar.map((g: any) => (
                <li key={g.id}>
                  <span className="chip-olive mr-2">{g.category}</span>
                  <span className="font-medium">{g.name}</span>
                  {g.description && <div className="text-ink/60 text-xs ml-1">{g.description}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold mb-2">Vocab list</h3>
          <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-2">
            {Object.entries(groupedVocab).map(([pos, items]) => (
              <div key={pos}>
                <div className="text-xs uppercase tracking-wider text-ink/50">{pos}</div>
                <ul className="text-sm divide-y divide-ink/5">
                  {items.map((v: any) => (
                    <li key={v.id} className="py-1 flex items-center justify-between">
                      <span className="font-medium">{v.latin}</span>
                      <span className="text-ink/60 text-xs">{v.english}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
