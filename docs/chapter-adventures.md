# Chapter adventures

The game uses the chapter card → adventure page → verified move → server-only checkpoint → existing scoring procedure. Every completed journey is a separate attempt. Chapter 6 retains its original table. Chapters 1–5 use a composite exercise and pupil key. The teacher's class view reads only the chosen activity and enrolled pupils.

Deploy the app before applying supabase/migrations/20261229180019_chapter_adventures.sql (requires Chapter 6's temple migration and the six named chapters). Do not apply the local QA fixture to production. For Docker QA, install the Chapter 6 fixture first if missing, then run this migration once against the local database. With the local QA server on port 3100, run `npm run test:e2e -- tests/e2e/adventures.spec.ts tests/e2e/temple.spec.ts --workers=1` for a new or completed synthetic pupil journey.

## Artwork

Built-in image generation. Each sheet was split into four WebP room backgrounds in public/temple/ch{chapter}-{room}.webp, numbered from room zero.

Use case: stylized-concept. Asset: a single game background sprite sheet for a Latin escape adventure. Landscape, 3:2. A strict grid of 2 columns and 2 rows of equal rectangles, no gaps, no borders. Each quadrant is a separate full bleed cinematic wide environment, straight-on, eye level looking down a central path at a gate at dead centre, with interesting puzzle props on both sides. Rich detailed painterly fantasy realism, deep navy shadows, golden highlights, atmospheric light, ancient classical mythology, intriguing and beautiful school game art, polished. No text, lettering, numbers, watermarks, people, UI or symbols overlaid. Each scene has a different composition. Panels reading left to right, top to bottom:

1. Olympus: a soaring marble cloud staircase with gold eagle statues, an Olympian palace courtyard with a peacock fountain at sunrise, a sky forge with glowing anvil and blue lightning, a spectacular empty golden throne above clouds and thunderstorm.

2. Heroes of Rome: a sunlit pine forest trail to a Roman arch, an equipment tent with polished Roman shields spears and helmets, a dramatic Tiber river crossing on a wooden bridge before sunset, an imposing fortified Roman city gate at dusk with red banners.

3. Roman gods: an ancient Roman house with a central hearth and glowing red fire, a shrine of the household gods with bronze figures and offerings, a stormy rocky sea grotto with a luminous arch in the waves, a mountain peak shrine with a double bronze door of Janus. Turquoise and vermilion.

4. Hercules: a golden field beneath a gathering storm near a sacred grove, a dark rocky cave of Cacus with golden relics and smoke, a vast underworld cavern with a huge three headed dog statue guarding a bronze gate, a sunlit vine-covered shrine of gifts with golden offerings.

5. Roman festival: a street in ancient Rome with bright cloth garlands, a banquet in a Roman villa with bread and fruit, a chariot racing stable with a blue racing chariot and harness, the sunlit Roman circus race track seen facing a distant triumphal arch, multicolour banners and confetti.

Final rooms 1–4: Use case: stylized-concept. Asset: one original fantasy game background sprite sheet in landscape 3:2 format, exact 2 x 2 grid, no borders or gaps, each equal quadrant a full bleed separate environment, symmetrical cinematic eye level view facing a large central portal with golden lighting, props either side, high detail painterly realism and deep navy shadows. No text, letters, people, labels or UI. Top left: Greek Hall of Echoes, columns of white marble in the sky with lightning and stormclouds, imperial gold doors. Top right: Roman heroes' vaulted armoury full of gilded shields, standards and red banners. Bottom left: ornate twin bronze doors with hourglass and blue starry sky in a mysterious astrological hall of time. Bottom right: divine judgement hall with large golden balance scales, columns and a door of sunlight beyond.

Final room 5: Use case: stylized-concept. Single full-bleed wide 16:9 cinematic game background of an ancient Roman racing victory podium, at sunset. Luxurious green and gold laurel wreath crowning the centre above a triumphal arch, rich purple cloth banners, Roman chariot wheels and gold trophies to the sides, confetti in amber light, spectacular sunset beyond. Symmetrical composition facing the central arch, rich painterly realism, deep blue shadows and magical gold light. No people, words, letters, symbols or UI.
