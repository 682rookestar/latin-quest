import type { ComponentProps } from "react";
import { Portrait } from "../OlympusPictures";
import { Tile } from "../ChapterPictures";
import type { Inscription } from "@/lib/temple";
import s from "./temple.module.css";

type Option = NonNullable<Inscription["options"]>[number];

function Stone({option}:{option:Option}) {
  const {art,label} = option;
  const size = "mx-auto mb-1 w-14 rounded-lg";
  return <>
    {typeof art === "number" && <Tile index={art} className={size} />}
    {typeof art === "string" && <Portrait name={art as ComponentProps<typeof Portrait>["name"]} className={size} />}
    {label}
  </>;
}

export default function WordLock({kind,line,options,tokens,setTokens}:{
  kind:string; line:string; options:Option[]; tokens:string[]; setTokens:(next:string[])=>void;
}) {
  if (kind === "wheels") {
    const turn = (index:number,delta:number) => {
      const next = [0,1,2].map(i=>tokens[i] ?? "");
      const current = next[index];
      next[index] = String(current === "" ? (delta > 0 ? 0 : options.length-1)
        : (Number(current)+delta+options.length)%options.length);
      setTokens(next);
    };
    return <div className={s.wheels}>
      {line.split(" → ").map((word,i)=><div key={word} className={s.wheel}>
        <strong lang="la">{word}</strong>
        <button aria-label={"Previous on wheel "+(i+1)} onClick={()=>turn(i,-1)}>▲</button>
        <div aria-live="polite">{tokens[i] ? <Stone option={options[+tokens[i]]}/> : "◇"}</div>
        <button aria-label={"Next on wheel "+(i+1)} onClick={()=>turn(i,1)}>▼</button>
      </div>)}
    </div>;
  }
  const lighting = kind === "ignite";
  const choose = (id:string) => {
    if (lighting) setTokens(tokens.includes(id) ? tokens.filter(t=>t!==id) : [...tokens,id].sort());
    else if (tokens.length<4) setTokens([...tokens,id]);
  };
  return <>
    <div className={s.stones} lang={kind==="restore" ? "la" : "en"}>
      {options.map((option,i)=>{
        const found = tokens.includes(String(i));
        return <button key={i} aria-pressed={lighting ? found : undefined}
          disabled={!lighting && (tokens.length===4 || (kind==="restore" && found))}
          onClick={()=>choose(String(i))}>
          {lighting && <span aria-hidden>{found?"✦ ":"◇ "}</span>}
          <Stone option={option}/>
        </button>;
      })}
    </div>
    {!lighting && <>
      <div className={s.route} aria-live="polite">
        {[0,1,2,3].map(i=><span key={i}>{tokens[i] ? options[+tokens[i]].label : "◇"}</span>)}
      </div>
      <button disabled={!tokens.length} onClick={()=>setTokens(tokens.slice(0,-1))}>↶ Undo last</button>
    </>}
  </>;
}
