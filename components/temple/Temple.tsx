"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { templeMove } from "@/app/learn/actions";
import { backdrop, type Adventure, type TempleView } from "@/lib/temple";
import { Tile } from "../ChapterPictures";
import Puzzle, { symbols } from "./Puzzle";
import s from "./temple.module.css";

const positions = [
  [[13,51],[74,54],[29,49],[50,44]],
  [[50,78],[16,34],[84,40],[50,50]],
  [[18,58],[82,59],[14,76],[50,46]],
  [[14,33],[76,59],[21,65],[50,46]],
  [[17,72],[80,40],[31,50],[50,46]],
];
const fires = [[13,47],[23,44],[28,48],[17,43],[19,46]];
const roman = ["I","II","III","IV","V"];

export default function Temple({initial,backHref,adventure}:{initial:TempleView;backHref:string;adventure:Adventure}) {
  const { rooms, number } = adventure;
  const [view,setView] = useState(initial);
  const [open,setOpen] = useState(false);
  const [gate,setGate] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [note,setNote] = useState("");
  const [exploring,setExploring] = useState<number|null>(null);
  const guard = useRef(false);
  const start = Math.min(4,Math.floor(view.step/4));
  const room = exploring ?? (gate ? start-1 : start);
  const current = rooms[room];
  const seals = Math.floor(view.step/4);
  const complete = view.step===20;
  const correct = 20-view.missed.length;
  const index = view.step%4;
  const reviewing = room < start && !gate;
  async function send(action:"answer"|"hint"|"restart"|"retry",value?:string) {
    if (guard.current) return;
    guard.current=true; setBusy(true);setError("");
    try {
      const result = await templeMove(adventure.id, action==="retry" ? undefined : {action,value,revision:view.revision,run:view.run});
      if (!result.view) return setError(result.error || "Could not save. Retry.");
      const next=result.view;
      setView(next);
      if (next.step!==view.step || next.run!==view.run) {
        setOpen(false);setExploring(null);
        setGate(next.step>0 && next.step<20 && next.step%4===0);
        setNote(next.step>0 && next.step%4===2 ? "A secret compartment slides open. Look for the new glow." : "");
      }
    } catch { setError("Could not confirm the save. Reconnect and try again. Your last move is safe to retry."); }
    finally { guard.current=false; setBusy(false); }
  }
  function examine(i:number) {
    if (reviewing) {setNote("This room is clear. Follow the passage back to your mission.");return;}
    if (gate && i===3) {setGate(false);setNote("");return;}
    if (gate || i<index) return setNote("You have already solved this inscription.");
    if (i!==index) return setNote("Still sealed. Investigate the glowing marker first.");
    setError(""); setNote(""); setOpen(true);
  }
  const visibleName = gate ? "Pass through the gate" : reviewing ? "Return to the mission" : current.sites[index];
  return <div className={s.game}>
    <div>
      <div className={s.bar}>
        <Link href={backHref}>‹ Chapter {number}</Link>
        <span className={s.eyebrow}>Adventure mode</span>
        <span>{view.step} / 20 solved</span>
      </div>
      <div className={s.track}><div style={{width:view.step*5+"%"}}/></div>
      <div className={s.scene} key={room} style={{backgroundImage:`url(${backdrop(number,room)})`}}>
        <div className={s.heading}>
          <div className={s.eyebrow}>{adventure.place} · {complete?"Freedom":"Room "+roman[room]+" / V"}</div>
          <h1>{complete?"You escaped!":current.name}</h1>
        </div>
        {[fires[room][0],100-fires[room][0]].map(x=><span key={x} className={s.fire} style={{left:x+"%",top:fires[room][1]+"%"}}/>)}
        {(gate||complete) && <div className={s.door}/>}
        {!complete && !reviewing && current.sites.map((site,i)=>{
          const active=gate ? i===3 : i===index;
          if (i===2 && index<2 && !gate) return null;
          const solved=gate || i<index;
          return <button key={site} style={{left:positions[room][i][0]+"%",top:positions[room][i][1]+"%"}}
            className={s.marker} data-active={active} aria-label={gate && active ? "Pass through the gate" : site}
            onClick={()=>examine(i)}>
            <span>{active? (gate?"➜":"✦") : solved?"✓":"◇"}</span>
            {active && <strong>{gate?"Enter":site}</strong>}
          </button>;
        })}
        {number===6 && room===4 && (index>=2 || complete) && <div className={s.sibyl}><Tile index={32} className="w-full rounded-full ring-2 ring-amber-300"/></div>}
      </div>
      <div className={s.panel}>
        {complete ? <>
          <div className={s.eyebrow}>{number===6?"The Sibyl’s verdict":adventure.title}</div>
          <h2>{correct}/20 first time · {correct*5}%</h2>
          <p>{adventure.ending}</p>
          <p>{view.moves} attempts · {view.hinted.length} {view.hinted.length===1?"hint":"hints"} · {Math.floor(view.seconds/60)}m {view.seconds%60}s · {view.saved?"Score saved":"Save pending"}</p>
          {view.missed.length>0 && <details><summary>Revisit {view.missed.length} inscriptions</summary>
            {view.missed.map(i=><p key={i}><b>{view.review?.[i].line}</b> {view.review?.[i].instruction}</p>)}</details>}
          <div className={s.row}>
            <Link href={backHref}>Back to chapter</Link>
            <button className={s.primary} disabled={busy} onClick={()=>send(view.saved?"restart":"retry")}>{view.saved?"Play again":"Retry saving"}</button>
          </div>
        </> : <div className={s.brief}>
          <div aria-live="polite">
            <div className={s.eyebrow}>{gate?current.seal+" seal collected":reviewing?"Cleared chamber":adventure.title}</div>
            <p>{note || (gate ? "The door opens. Step into "+rooms[start].name+"." : current.story)}</p>
          </div>
          <button className={s.primary} onClick={()=>reviewing?(setExploring(null),setNote("")):examine(gate?3:index)}>
            {gate||reviewing?"": "Inspect: "}{visibleName} →</button>
        </div>}
        {error && <p role="alert">{error}</p>}
        <div className={s.pack}>
          <span className={s.eyebrow}>Seals · {seals}/5</span>
          {rooms.map(({seal},i)=><button key={seal} aria-label={i<seals?"Revisit "+rooms[i].name:"Locked "+seal+" seal"}
            disabled={complete||gate||i>=seals} data-found={i<seals}
            onClick={()=>{setExploring(i);setNote("You found the "+seal+" seal here.");}}>
            <span>{i<seals ? symbols[i] : "◇"}</span> {seal}</button>)}
        </div>
        {!complete && <p className={s.help}>Touch the glowing marker to investigate. First tries count for your score. Retry freely to escape. Solved puzzles save automatically.</p>}
      </div>
    </div>
    {open && <Puzzle site={current.sites[index]} key={view.step} view={view} busy={busy} send={send} error={error} close={()=>setOpen(false)} />}
  </div>;
}
