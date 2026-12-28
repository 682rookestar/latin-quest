const portraits = {
  daughter: ["family", 0], son: ["family", 1], mother: ["family", 2],
  father: ["family", 3], queen: ["family", 5],
  Jupiter: ["olympian", 0], Juno: ["olympian", 1], Minerva: ["olympian", 2],
  Mars: ["olympian", 3], Vulcan: ["olympian", 4], Venus: ["olympian", 5],
} as const;
type Name = keyof typeof portraits;

// Every illustration is backed by a visible text equivalent, including offline.
export function Portrait({ name, className }: { name: Name; className: string }) {
  const [sheet, index] = portraits[name];
  return <span aria-hidden="true" className={`block aspect-square bg-[#082952] ${className}`}
    style={{
      backgroundImage: `url(/olympus-${sheet}.webp)`,
      backgroundPosition: `${index % 3 * 50}% ${Math.floor(index / 3) * 100}%`,
      backgroundSize: "300% 200%",
    }} />;
}

const groups = new Map<string, Name[]>([
  ["daughter", ["daughter"]], ["son", ["son"]], ["mother", ["mother"]], ["queen", ["queen"]],
  ["god", ["Jupiter"]], ["goddess", ["Minerva"]], ["children", ["daughter", "son"]],
  ["parents", ["father", "mother"]], ["gods", ["Jupiter", "Mars"]], ["goddesses", ["Juno", "Venus"]],
]);

export function PictureChoice({ label }: { label: string }) {
  const names = groups.get(label);
  if (!names) return <>{label}</>;
  return <span className="flex flex-col items-center gap-1">
    <span className="flex justify-center -space-x-5">
      {names.map(name => <Portrait key={name} name={name}
        className={`rounded-full ring-2 ring-[#223d65] ${names.length > 1 ? "w-12 sm:w-24" : "w-20 sm:w-28"}`} />)}
    </span>
    <span className="font-semibold capitalize">{label}</span>
  </span>;
}

const clues: Partial<Record<number, Name>> = { 13: "Jupiter", 14: "Minerva", 15: "Vulcan", 16: "Venus" };
const scenes: Partial<Record<number, [Name, string, Name]>> = {
  17: ["daughter", "praised", "queen"],
  18: ["mother", "loved", "son"],
  19: ["queen", "frightened", "daughter"],
  20: ["son", "praised", "mother"],
};

export function PicturePrompt({ number, prompt }: { number: number; prompt: string }) {
  const clue = clues[number];
  const scene = scenes[number];
  return <>
    <p className="text-xs font-semibold text-gold uppercase tracking-widest mb-2">
      {clue ? "Name the Olympian" : scene ? "Read the scene" : number <= 8 ? "Picture vocabulary" : "Subject or object?"}
    </p>
    {clue && <Portrait name={clue} className="mx-auto mb-3 w-40 sm:w-48 rounded-t-full rounded-b-xl ring-2 ring-gold/60" />}
    {scene ? <>
      <p className="text-lg">Which Latin sentence matches this scene?</p>
      <div className="flex items-center justify-center my-3 gap-2 sm:gap-5" aria-hidden="true">
        <PictureChoice label={scene[0]} />
        <span className="text-center text-gold font-semibold">{scene[1]}<span className="block text-3xl">⟶</span></span>
        <PictureChoice label={scene[2]} />
      </div>
      <span className="sr-only">{prompt}</span>
    </> : <p className="text-lg">{prompt}</p>}
  </>;
}
