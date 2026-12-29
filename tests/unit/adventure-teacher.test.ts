import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import ActivityDetail from "@/app/teacher/classes/[id]/chapters/[chapterId]/activities/[activityId]/page";
import { adventureIds, TEMPLE_ID } from "@/lib/temple";

const clients = vi.hoisted(()=>({user:vi.fn(),admin:vi.fn()}));
vi.mock("@/lib/supabase/server",()=>({createClient:clients.user}));
vi.mock("@/lib/supabase/admin",()=>({createAdminClient:clients.admin}));
vi.mock("next/link",()=>({default:"a"}));

it.each(adventureIds)("scopes progress, hints and scores to the teacher's class and activity %s",async id=>{
  const pupil="local-student";
  const runs=id===TEMPLE_ID?"temple_runs":"adventure_runs";
  const rows: Record<string,unknown> = {
    profiles:{role:"teacher"},classes:{id:"class",name:"Class"},
    chapters:{id:"chapter",number:1,title:"Chapter"},exercises:{id,game_type:"temple",title:"Adventure"},
    class_members:[{student_id:pupil,profiles:{display_name:"Test Pupil"}},{student_id:"finished",profiles:{display_name:"Finished Pupil"}}],
    [runs]:[{pupil,step:2,hints:[1],first_answers:["wrong","ok"]}],
    exercise_questions:Array.from({length:20},(_,i)=>({prompt:"Clue "+i,correct_answer:"ok"})),
    attempts:[{student_id:"finished",exercise_id:id,score_pct:95,completed_at:"2026-05-01T10:00:00Z"}],
  };
  const seen=new Set<string>();
  function from(table:string){
    expect(rows).toHaveProperty(table);
    const query={
      data:rows[table],select:()=>query,order:()=>query,not:()=>query,range:()=>query,
      single:()=>query,maybeSingle:()=>query,is:()=>query,
      eq:(key:string,value:string)=>{seen.add(table+":"+key+":"+value);return query},
      match:(filter:object)=>{expect(filter).toEqual(id===TEMPLE_ID?{}:{exercise_id:id});seen.add("scope");return query},
      in:(key:string,values:string[])=>{expect(values).toEqual([pupil,"finished"]);seen.add(table+":"+key);return query},
    };
    return query;
  }
  clients.user.mockReturnValue({from,auth:{getUser:()=>({data:{user:{id:"staff"}}})}});
  clients.admin.mockReturnValue({from});
  const html=renderToStaticMarkup(await ActivityDetail({params:Promise.resolve({id:"class",chapterId:"chapter",activityId:id})}));
  for(const key of ["classes:teacher_id:staff","class_members:class_id:class",runs+":pupil","scope","exercise_questions:exercise_id:"+id,"attempts:exercise_id:"+id]){
    expect(seen.has(key),key).toBe(true);
  }
  for(const text of ["In progress","2/20 solved","Review: Clue 0","Hints used for: Clue 1","Completed","95%"])expect(html).toContain(text);
});
