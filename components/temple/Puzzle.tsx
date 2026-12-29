import { useEffect, useRef, useState } from "react";
import { Tile } from "../ChapterPictures";
import { rooms, type TempleView } from "@/lib/temple";
import WordLock from "./WordLock";
import styles from "./temple.module.css";

const portraits: Record<string,number> = { boy:35, girl:34, youth:36, king:33, sibyl:32 };
const numerals = ["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"];
const actions = { sleep:40, warn:42, ask:45, reply:46 };
const titles = { sibyl:"Sibyl", you:"You", both:"Both" };
export const symbols = ["♨","✧","◉","▤","☀"];

export default function Puzzle({site, view, busy, send, close, error}:{
  site: string;
  view: TempleView; busy: boolean; send: (action:"hint"|"answer",value?:string)=>void; close:()=>void; error:string;
}) {
  const [tokens,setTokens] = useState<string[]>([]);
  const [number,setNumber] = useState(0);
  const [coins,setCoins] = useState(0);
  const [speaker,setSpeaker] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const element = dialog.current;
    element?.showModal();
    return ()=>element?.close();
  },[]);
  const {step,puzzle} = view;
  if (!puzzle) return null;
  const {kind,line,instruction,hint,options} = puzzle;
  const ready = !options || (tokens.length === (kind==="ignite"?2:kind==="wheels"?3:4) && tokens.every(Boolean));
  const room = Math.floor(step / 4);
  const size = step === 11 || kind === "path" || kind === "seals" ? 4 : 3;
  const max = step === 16 ? 3 : kind === "voices" ? (step === 19 ? 3 : 2) : size;
  const actors = step === 11 ? ["boy","king","girl","sibyl"] : step === 19 ? ["sibyl","boy","girl"] : ["youth","girl","boy"];
  const reset = () => { setTokens([]); setNumber(0); setCoins(0); setSpeaker(""); };
  const append = (name:string) => { if (tokens.length < max) setTokens([...tokens,name]); };
  const value = kind === "dial" ? String(number || 12) : kind === "offer" ? String(number)
    : kind === "trade" ? number + "," + coins : tokens.join(",");
  const count = (label:string, n:number, update:(n:number)=>void, icon:string) => (
    <div className={styles.counter}>
      <button aria-label={"Remove " + label} disabled={!n} onClick={()=>update(n-1)}>−</button>
      <div><strong>{n}</strong> {label}<div className={styles.pile}>{icon.repeat(n) || "·"}</div></div>
      <button aria-label={"Add " + label} disabled={n===10} onClick={()=>update(n+1)}>+</button>
    </div>
  );
  return <dialog ref={dialog} className={styles.overlay} aria-label="Adventure puzzle"
    onCancel={event=>{ event.preventDefault(); if(!busy)close(); }}>
    <section className={styles.puzzle}>
      <button className={styles.close} onClick={close} disabled={busy} aria-label="Close puzzle">×</button>
      <div className={styles.eyebrow}>{site} · {step+1} / 20</div>
      <h2 lang={kind==="restore" || kind==="wheels" ? "en" : "la"}>{kind==="wheels" ? "The word lock" : line}</h2>
      <p>{instruction}</p>
      {kind==='trade' && step === 10 && <p className={styles.gold}>One word costs two coins.</p>}
      <fieldset disabled={busy}>
        {options && <WordLock kind={kind} line={line} options={options} tokens={tokens} setTokens={setTokens}/>}
        {kind === "lights" && <div className={styles.row}>
          {[1,2,3,4,5].map(i=><button key={i} aria-label={"Light "+i} aria-pressed={tokens.includes(String(i))}
            onClick={()=>setTokens(tokens.includes(String(i)) ? tokens.filter(t=>t!==String(i)) : [...tokens,String(i)].sort())}>
            <span className={styles.flame}>{room===1?"✧":room===3?"▤":"♨"}</span>{numerals[i]}</button>)}
        </div>}
        {kind === "dial" && <div className={styles.counter}>
          <button aria-label="Turn left" onClick={()=>setNumber((number+11)%12)}>↶</button>
          <div className={styles.dial}>
            {numerals.map((s,i)=><span key={i} style={{transform:`rotate(${i*30}deg) translateY(-65px) rotate(${-i*30}deg)`}}>{s}</span>)}
            <i style={{transform:`rotate(${number*30}deg)`}} /><b>{numerals[number]}</b>
          </div>
          <button aria-label="Turn right" onClick={()=>setNumber((number+1)%12)}>↷</button>
        </div>}
        {(kind === "offer" || kind === "trade") && count("words",number,setNumber,"◆")}
        {kind === "trade" && count("coins",coins,setCoins,"●")}
        {kind === "path" && <div className={styles.row}>
          <button onClick={()=>append("near")}><span aria-hidden className={styles.flame}>◎</span>Near</button>
          <button onClick={()=>append("far")}><span aria-hidden className={styles.flame}>⋆</span>Far</button>
        </div>}
        {kind === "seals" && <div className={styles.row}>
          {rooms.slice(0,4).map(({seal},i)=><button key={seal} onClick={()=>append(seal.toLowerCase())}>
            <span aria-hidden className={styles.flame}>{symbols[i]}</span>{seal}</button>)}
        </div>}
        {!options && step === 17 && <div className={styles.row}>
          {Object.entries(titles).map(([id,title])=><button key={id} onClick={()=>append(id)}>
            <span aria-hidden className={styles.flame}>{id==="sibyl"?"☾":id==="you"?"☀":"☯"}</span>{title}</button>)}
        </div>}
        {(kind === "voices" || (kind === "sequence" && step !== 17)) &&
          <div className={styles.row}>{actors.map(id=>
            <button key={id} aria-pressed={speaker===id} onClick={()=>kind==="voices"?setSpeaker(id):append(id)}>
              <Tile index={portraits[id]} className="w-full max-w-20 rounded-full" />{id}</button>)}</div>}
        {kind === "voices" && <div className={styles.row}>{Object.entries(actions).map(([id,index])=>
          <button key={id} disabled={!speaker || tokens.length===max} onClick={()=>{append(speaker+":"+id);setSpeaker("");}}>
            <Tile index={index} className="w-full max-w-12 rounded-lg" />{id}</button>)}</div>}
        {["sequence","path","voices","seals"].includes(kind) && <div className={styles.sequence} aria-live="polite">
          {Array.from({length:max},(_,i)=><span key={i}>{tokens[i]?.replace(":"," · ") || "◇"}</span>)}
        </div>}
        <div className={styles.row}>
          <button onClick={reset}>Reset</button>
          <button className={styles.primary} disabled={!ready || !value || (["sequence","path","voices","seals"].includes(kind) && tokens.length!==max)}
            onClick={()=>send("answer",value)}>{busy ? "Saving…" : options ? "Unlock" : kind==="trade"?"Make trade":kind==="voices"?"Perform":"Activate"}</button>
          <button disabled={!!hint} onClick={()=>send("hint")}>Hint</button>
        </div>
      </fieldset>
      <div role="status" className={styles.notice}>{error || (view.missed.includes(step) && "Still sealed. Adjust your move and try again.")}</div>
      {hint && <p className={styles.gold}>{hint}</p>}
    </section>
  </dialog>;
}
