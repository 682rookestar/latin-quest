import React from "react";
import { readFileSync, existsSync } from "node:fs";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { describe, expect, it } from "vitest";
import { adventureFor, adventureIds, backdrop, TEMPLE_ID } from "@/lib/temple";
import { matches } from "@/lib/temple-server";
import Puzzle from "@/components/temple/Puzzle";
import { locks } from "../adventure-bank";

const sql = readFileSync("supabase/migrations/20261229180019_chapter_adventures.sql","utf8");
const chapters = sql.split("  adventure := '").slice(1);
const glossary: Record<string,string>[] = [
  {
    "māter": "mother",
    "pater": "father",
    "fīlia": "daughter",
    "fīlius": "son",
    "rēx": "king",
    "rēgīna": "queen",
    "dea": "goddess",
    "deus": "god",
    "Iuppiter": "Jupiter",
    "Iūnō": "Juno",
    "Vulcānus": "Vulcan",
    "Minerva": "Minerva",
    "Mars": "Mars",
    "Venus": "Venus",
    "rēxit": "one ruled",
    "rēxērunt": "many ruled",
    "erat": "one was",
    "erant": "many were",
    "amāvit": "one loved",
    "laudāvērunt": "many praised",
    "lacrimāvit": "one wept",
    "terruērunt": "many terrified",
    "pūnīvit": "one punished"
  },
  {
    "silva": "wood",
    "flūmen": "river",
    "perīculum": "danger",
    "bellum": "war",
    "hasta": "spear",
    "sagitta": "arrow",
    "gladius": "sword",
    "arma": "weapons",
    "cucurrī": "I ran",
    "iēcī": "I threw",
    "vīcī": "I won",
    "mānsī": "I stayed",
    "timuī": "I feared",
    "fortis": "brave",
    "ingēns": "huge",
    "audāx": "bold",
    "fortiter": "bravely",
    "trāns": "across",
    "per": "through",
    "prope": "near",
    "ad": "towards",
    "contrā": "against"
  },
  {
    "Iānus": "Janus",
    "Vesta": "Vesta",
    "Penātēs": "household gods",
    "auxilium": "help",
    "audiō": "I hear",
    "iubeō": "I order",
    "possum": "I can",
    "pugnō": "I fight",
    "caelum": "sky",
    "mare": "sea",
    "mōns": "mountain",
    "terra": "land",
    "equus": "horse",
    "ascendō": "I climb",
    "dēscendō": "I go down",
    "petō": "I seek",
    "cōnspiciō": "I notice",
    "ōlim": "once",
    "diū": "for a long time",
    "subitō": "suddenly",
    "tandem": "at last",
    "celeriter": "quickly"
  },
  {
    "aurum": "gold",
    "ager": "field",
    "dōnum": "gift",
    "templum": "temple",
    "pecūnia": "money",
    "ferō": "I carry",
    "habeō": "I hold",
    "dō": "I give",
    "pōnō": "I place",
    "aedificō": "I build",
    "Cerberus": "three-headed dog",
    "Herculēs": "hero with a club",
    "Cācus": "monster",
    "īra": "anger",
    "ubi?": "where?",
    "cūr?": "why?",
    "quandō?": "when?",
    "quod": "because",
    "volō": "I want",
    "nōlō": "I refuse",
    "crēdō": "I trust",
    "persuādeō": "I persuade",
    "faciō": "I make"
  },
  {
    "urbs": "city",
    "taberna": "shop",
    "vīlla": "villa",
    "agricola": "farmer",
    "aqua": "water",
    "vīnum": "wine",
    "cibus": "food",
    "cēna": "dinner",
    "Scorpus": "charioteer",
    "festīnō": "I hurry",
    "vocō": "I call",
    "veniō": "I come",
    "parō": "I prepare",
    "nunc": "now",
    "mox": "soon",
    "iterum": "again",
    "magnopere": "greatly",
    "spectō": "I watch",
    "rīdeō": "I laugh",
    "clāmō": "I shout",
    "adsum": "I am here",
    "absum": "I am away"
  }
];

describe("Chapter adventures",()=>{
  it("keeps all six journeys distinct and limits the unordered plural command to Cumae",()=>{
    expect(new Set(adventureIds).size).toBe(6);
    expect(chapters).toHaveLength(5);
    for(const id of adventureIds){
      expect(matches(id,15,"2,1","1,2")).toBe(id===TEMPLE_ID);
      const adventure=adventureFor(id)!;
      expect(adventure.rooms).toHaveLength(5);
      adventure.rooms.forEach(({sites},i)=>{
        expect(sites).toHaveLength(4);
        expect(existsSync("public"+backdrop(adventure.number,i))).toBe(true);
      });
    }
  });

  chapters.forEach((chapter,index)=>{
    const id=chapter.slice(0,36);
    const words=glossary[index];
    it("plays all 20 controls and verifies translations for chapter "+(index+1),()=>{
      expect(adventureFor(id)?.number).toBe(index+1);
      const rows=[...chapter.matchAll(/\((\d+), '([^']+)', '([\d,]+)', '(.+)'::jsonb\)/g)];
      expect(rows).toHaveLength(20);
      expect(new Set(rows.map(row=>row[2])).size).toBe(20);
      rows.forEach(([,n,line,key,json],step)=>{
        expect(Number(n)).toBe(step+1);
        const puzzle={...JSON.parse(json),line};
        const labels:string[]=puzzle.options.map((o:{label:string})=>o.label);
        const answers=key.split(",").map(i=>labels[Number(i)]);
        const clues=line.split(/ → | \+ /);
        if(puzzle.kind==="restore")expect(answers.map(a=>words[a])).toEqual(clues);
        else {
          const expected=clues.map(c=>words[c]);
          if(puzzle.kind==="ignite")expect(answers.sort()).toEqual(expected.sort());
          else expect(answers).toEqual(expected);
        }
        let submitted="";
        let ui!:ReactTestRenderer;
        act(()=>{ui=create(React.createElement(Puzzle,{
          site:"test",busy:false,error:"",close:()=>{},
          send:(_,v)=>{submitted=v??""},
          view:{step,puzzle,revision:0,run:"test",moves:0,hinted:[],missed:[],saved:false,seconds:0}
        }))});
        function press(label:string){
          const btn=ui.root.findAllByType("button").find(b=>
            b.props["aria-label"]===label || b.children.includes(label) ||
            b.findAll(c=>c.children.includes(label)).length>0);
          expect(btn, label).toBeDefined();
          expect(btn!.props.disabled).not.toBe(true);
          act(()=>btn!.props.onClick());
        }
        for(const click of locks[index][step].clicks)press(click);
        press("Unlock");
        expect(submitted).toBe(key);
        act(()=>ui.unmount());
      });
    });
  });
});
