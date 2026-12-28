-- Additive Chapter 1 content only. A replay must never overwrite existing work.
do $pictures$
declare
  chapter uuid;
  skill uuid;
  activity constant uuid := 'aedff6a1-3518-431a-ac40-e694968fc881';
begin
  select id into strict chapter from public.chapters
    where number = 1 and lower(trim(title)) = 'the olympian gods';

  if exists (select from public.exercises where id = activity) then
    if exists (select from public.exercises where id = activity and chapter_id = chapter
               and title = 'Olympus in Pictures' and not is_boss)
       and (select count(*) from public.exercise_questions where exercise_id = activity) = 20 then
      return;
    end if;
    raise exception 'Picture activity conflict';
  end if;

  insert into public.skills (code, display_name)
    values ('olympus-in-pictures', 'Olympian picture reading') returning id into skill;
  insert into public.exercises (id, chapter_id, skill_id, title, description, game_type, position, is_boss)
    values (activity, chapter, skill, 'Olympus in Pictures',
            'Match portraits, recognise the gods and read short Latin scenes.',
            'multiple_choice', 90, false);

  -- Stable identities keep illustrations aligned even after adaptive shuffling.
  insert into public.exercise_questions (id, exercise_id, position, prompt, correct_answer, options)
  select ('c7bd6531-1964-4a7a-840a-' || lpad(n::text, 12, '0'))::uuid,
         activity, n, prompt, answer, choices::jsonb
  from (values
    (1, 'Which portrait matches fīlia?', 'daughter', '["mother","daughter","queen","son"]'),
    (2, 'Which portrait matches fīlius?', 'son', '["daughter","queen","son","mother"]'),
    (3, 'Which portrait matches māter?', 'mother', '["son","mother","queen","daughter"]'),
    (4, 'Which portrait matches rēgīna?', 'queen', '["son","mother","daughter","queen"]'),
    (5, 'Which group matches līberī?', 'children', '["gods","children","parents","goddesses"]'),
    (6, 'Choose the portrait for deus.', 'god', '["goddess","son","god","daughter"]'),
    (7, 'Choose the portrait for dea.', 'goddess', '["queen","god","mother","goddess"]'),
    (8, 'Which picture matches deī?', 'gods', '["gods","goddess","god","children"]'),
    (9, 'māter fīliam laudāvit. Who received the praise?', 'daughter', '["mother","daughter","son","queen"]'),
    (10, 'fīlium rēgīna laudāvit. Who gave the praise?', 'queen', '["son","mother","daughter","queen"]'),
    (11, 'fīlius mātrem amāvit. Who was loved?', 'mother', '["mother","queen","son","daughter"]'),
    (12, 'rēgīnam fīlius terruit. Who caused the fright?', 'son', '["queen","son","daughter","mother"]'),
    (13, 'Which Olympian carries the thunderbolt and rules the gods?', 'Iuppiter', '["Vulcānus","Iuppiter","Minerva","Mars"]'),
    (14, 'Which goddess of wisdom carries a shield with an owl?', 'Minerva', '["Minerva","Venus","Iūnō","Mars"]'),
    (15, 'Which god works at the forge with a hammer?', 'Vulcānus', '["Vulcānus","Mars","Iuppiter","Iūnō"]'),
    (16, 'Which goddess of love holds a rose?', 'Venus', '["Venus","Iuppiter","Iūnō","Minerva"]'),
    (17, 'Match the scene: The daughter praised the queen.', 'fīlia rēgīnam laudāvit.', '["fīlia rēgīnam amāvit.","fīlia rēgīnam laudāvit.","fīlius rēgīnam laudāvit.","rēgīna fīliam laudāvit."]'),
    (18, 'Match the scene: The mother loved the son.', 'māter fīlium amāvit.', '["māter fīliam amāvit.","māter fīlium amāvit.","māter fīlium laudāvit.","fīlius mātrem amāvit."]'),
    (19, 'Match the scene: The queen frightened the daughter.', 'rēgīna fīliam terruit.', '["rēgīna fīliam laudāvit.","rēgīna fīlium terruit.","fīlia rēgīnam terruit.","rēgīna fīliam terruit."]'),
    (20, 'Match the scene: The son praised the mother.', 'fīlius mātrem laudāvit.', '["fīlius mātrem amāvit.","fīlia mātrem laudāvit.","māter fīlium laudāvit.","fīlius mātrem laudāvit."]')
  ) as questions(n, prompt, answer, choices);
end
$pictures$;
