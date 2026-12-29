import type { Visual } from "@/lib/picture-rounds";

export function Tile({ index, className }: { index: number; className: string }) {
  const cell = index % 16;
  return <span aria-hidden="true" data-tile={index}
    className={`block aspect-square overflow-hidden bg-[#122947] ${className}`}>
    <span className="block h-full w-full scale-[1.045]" style={{
      backgroundImage: `url(/round-${Math.floor(index / 16)}.webp)`,
      backgroundPosition: `${cell % 4 * 100 / 3}% ${Math.floor(cell / 4) * 100 / 3}%`,
      backgroundSize: "400% 400%",
    }} />
  </span>;
}

export function ChapterPicturePrompt({ visual, prompt }: { visual: Visual; prompt: string }) {
  if ("tiles" in visual) return <p className="text-lg">{prompt}</p>;
  const { tile, count, marked, listeners } = visual;
  if (count) {
    const split = prompt.lastIndexOf(" (");
    return <>
      <p className="text-lg">{split < 0 ? prompt : prompt.slice(0, split)}
        {split >= 0 && <span className="sr-only">{prompt.slice(split)}</span>}
      </p>
      <div aria-hidden="true" className="mx-auto my-4 grid max-w-md gap-2"
        style={{ gridTemplateColumns: `repeat(${Math.min(5, count)},minmax(0,1fr))` }}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="relative w-full max-w-24 justify-self-center">
            <Tile index={tile} className={`w-full rounded-lg ${marked === i + 1 ? "ring-2 ring-gold" : ""}`} />
            {marked === i + 1 && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-gold px-1 text-parchment">★</span>}
          </div>
        ))}
      </div>
      <details className="text-sm text-ink/75">
        <summary className="cursor-pointer">Picture description</summary>
        {prompt.slice(split + 2, -1)}
      </details>
    </>;
  }
  return <>
    <p className="text-lg">{prompt}</p>
    <div className="my-3 flex items-center justify-center gap-3">
      <Tile index={tile} className="w-36 sm:w-48 rounded-xl ring-1 ring-gold/50" />
      {listeners && <div className="text-center text-sm text-gold">
        <div className="mb-2 flex justify-center -space-x-3">
          <Tile index={34} className="w-12 sm:w-16 rounded-full ring-2 ring-surface" />
          {listeners === 2 && <Tile index={35} className="w-12 sm:w-16 rounded-full ring-2 ring-surface" />}
        </div>
        {listeners === 1 ? "One listener" : "Group"}
      </div>}
    </div>
  </>;
}
