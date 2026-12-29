-- Docker QA fixture only. Run via tests/local/temple.mjs, never on production.
begin;
create table if not exists public.temple_runs (
  pupil uuid primary key references public.profiles(id) on delete cascade,
  run_id uuid not null default gen_random_uuid(),
  revision int not null default 0,
  step int not null default 0 check(step between 0 and 20),
  first_answers jsonb not null default '[]',
  hints int[] not null default '{}',
  moves int not null default 0,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  saved boolean not null default false
);
alter table public.temple_runs enable row level security;
revoke all on public.temple_runs from public, anon, authenticated;
grant select,insert,update on public.temple_runs to service_role;

do $seed$
declare
  chapter uuid;
  skill uuid;
  adventure constant uuid := 'a51270f1-9ed5-4d6f-b7b6-36e86f53ec06';
begin
  select id into strict chapter from public.chapters where number=6 and title='Prophecy';
  insert into public.skills(code,display_name) values ('temple-escape','Temple escape') on conflict(code) do nothing;
  select id into strict skill from public.skills where code='temple-escape';
  insert into public.exercises(id,chapter_id,skill_id,title,description,game_type,position,is_boss)
  values (adventure,chapter,skill,'Escape from the Temple','Five rooms. Twenty challenges. One way out.','temple',91,false)
  on conflict(id) do nothing;
  insert into public.exercise_questions(id,exercise_id,position,prompt,correct_answer)
  select ('5c040f04-3269-477d-80ba-'||lpad(n::text,12,'0'))::uuid,adventure,n,inscription,solution
  from (values
    (1, 'Prīma et tertia.', '1,3'),
    (2, 'Tria verba.', '3'),
    (3, 'Puer, puella, iuvenis.', 'boy,girl,youth'),
    (4, 'Hōra quīnta.', '5'),
    (5, 'Hōra nona.', '9'),
    (6, 'Secunda, quārta et quīnta.', '2,4,5'),
    (7, 'Hīc → ibi → hīc → ibi.', 'near,far,near,far'),
    (8, 'Septem verba.', '7'),
    (9, 'Eme tria verba.', '3,3'),
    (10, 'Duae hōrae.', '2'),
    (11, 'Eme quattuor verba.', '4,8'),
    (12, 'Sibylla, Tarquinius Superbus, puella, puer.', 'sibyl,king,girl,boy'),
    (13, 'Puer, dormī! Puella, respondē!', 'boy:sleep,girl:reply'),
    (14, 'Puella, rogā! Iuvenis, monē!', 'girl:ask,youth:warn'),
    (15, 'Prīma, secunda et quārta.', '1,2,4'),
    (16, 'Puer et puella, dormīte!', 'boy:sleep,girl:sleep'),
    (17, 'Ibi → ibi → hīc.', 'far,far,near'),
    (18, 'Amīcus meus, amīcus tuus, amīcus noster.', 'sibyl,you,both'),
    (19, 'Tertia, prīma, quārta, secunda.', 'coin,flame,scroll,star'),
    (20, 'Puella, rogā! Puer, monē! Sibylla, respondē!', 'girl:ask,boy:warn,sibyl:reply')
  ) as objectives(n,inscription,solution)
  on conflict(id) do update set prompt=excluded.prompt,correct_answer=excluded.correct_answer
  where exercise_questions.exercise_id=adventure;
end
$seed$;
notify pgrst,'reload schema';
commit;
