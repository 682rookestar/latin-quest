# Escape from the Temple — Chapter 6

Deploy the app first, then apply the temple_adventure migration to add the Chapter 6 activity. The exercise record enables the card. Checkpoints are server-only; the standard class membership and chapter locks apply.

With Docker QA already running and Chapter 6 (Prophecy) present, run:

```sh
node tests/local/temple.mjs
SUPABASE_CLI=/opt/homebrew/bin/supabase npm run qa:app
```

Use the synthetic pupil1 sign-in described in tests/local/README.md, then My learning → Prophecy → Escape from the Temple. The local Chromium test uses pupil2. Run it with the local app active using `npm run test:e2e -- tests/e2e/temple.spec.ts --reporter=list`. It expects a new or completed run. It intentionally records a missed first answer on one puzzle and uses a hint.

A move is checked against server-only answers and guarded by the current pupil, run and revision. The first submitted answer counts. Retry until solved. Opening a hint is tracked separately. On final completion the existing idempotent scoring procedure writes the first attempts. Uncommitted puzzle adjustments are temporary. Replay replaces only the latest checkpoint, not completed scores. Teachers see the most recent journey and their class's completed attempts in the activity view. Elapsed time includes breaks.

## Artwork

Built-in image generation, web-optimised in public/temple. Prompts in room order:

### 0.webp

Use case: illustration-story. A beautiful cinematic widescreen 16:9 landscape adventure game background, hand-painted oil and gouache, ancient Roman oracle temple at Cumae. STRAIGHT-ON, symmetrical one-point perspective, from standing height. Deep midnight ultramarine shadow, luminous teal moonlight, warm amber shafts and gold sparks, painterly texture and lush atmospheric depth, rich contrast, magical and welcoming. Exactly ONE large closed ornate double door in centre middle distance, bronze round sun lock centred, on top of shallow marble steps. Two tall columns at edges, symmetrical open flames in two tall bronze braziers at 16 and 84 percent horizontal, halfway down frame. Open dark foreground stone floor at bottom. Detailed edge props but centre clear. No humans, no lettering, no text, no UI or border. Original classical historical educational puzzle game. The entrance hall: a grand ruined atrium, green ivy spilling from broken roof, sculpted winged lions flanking broad steps, blue starry night sky, marble, heavy dark turquoise double door with gold solar rays.

### 1.webp

Use case: illustration-story. A beautiful cinematic widescreen 16:9 landscape adventure game background, hand-painted oil and gouache, ancient Roman oracle temple at Cumae. STRAIGHT-ON, symmetrical one-point perspective, from standing height. Deep midnight ultramarine shadow, luminous teal moonlight, warm amber shafts and gold sparks, painterly texture and lush atmospheric depth, rich contrast, magical and welcoming. Exactly ONE large closed ornate double door in centre middle distance, bronze round sun lock centred, on top of shallow marble steps. Two tall columns at edges, symmetrical open flames in two tall bronze braziers at 16 and 84 percent horizontal, halfway down frame. Open dark foreground stone floor at bottom. Detailed edge props but centre clear. No humans, no lettering, no text, no UI or border. Original classical historical educational puzzle game. The observatory: open domed circular Roman chamber with enormous gold celestial armillary rings and stars, midnight blue zodiac ceiling, ornate brass disks, round inlaid mosaic sundial on floor, cobalt double door.

### 2.webp

Use case: illustration-story. A beautiful cinematic widescreen 16:9 landscape adventure game background, hand-painted oil and gouache, ancient Roman oracle temple at Cumae. STRAIGHT-ON, symmetrical one-point perspective, from standing height. Deep midnight ultramarine shadow, luminous teal moonlight, warm amber shafts and gold sparks, painterly texture and lush atmospheric depth, rich contrast, magical and welcoming. Exactly ONE large closed ornate double door in centre middle distance, bronze round sun lock centred, on top of shallow marble steps. Two tall columns at edges, symmetrical open flames in two tall bronze braziers at 16 and 84 percent horizontal, halfway down frame. Open dark foreground stone floor at bottom. Detailed edge props but centre clear. No humans, no lettering, no text, no UI or border. Original classical historical educational puzzle game. The treasury: Roman vault with ruby red walls, carved urns, treasure chests, heaps of gold coins to both sides, red and gold door.

### 3.webp

Use case: illustration-story. A beautiful cinematic widescreen 16:9 landscape adventure game background, hand-painted oil and gouache, ancient Roman oracle temple at Cumae. STRAIGHT-ON, symmetrical one-point perspective, from standing height. Deep midnight ultramarine shadow, luminous teal moonlight, warm amber shafts and gold sparks, painterly texture and lush atmospheric depth, rich contrast, magical and welcoming. Exactly ONE large closed ornate double door in centre middle distance, bronze round sun lock centred, on top of shallow marble steps. Two tall columns at edges, symmetrical open flames in two tall bronze braziers at 16 and 84 percent horizontal, halfway down frame. Open dark foreground stone floor at bottom. Detailed edge props but centre clear. No humans, no lettering, no text, no UI or border. Original classical historical educational puzzle game. The hall of echoes: ancient Roman library with hundreds of tightly rolled papyrus scrolls in timber shelves rising high either side, lapis and emerald mosaics, turquoise light through grilles, green doors.

### 4.webp

Use case: illustration-story. A beautiful cinematic widescreen 16:9 landscape adventure game background, hand-painted oil and gouache, ancient Roman oracle temple at Cumae. STRAIGHT-ON, symmetrical one-point perspective, from standing height. Deep midnight ultramarine shadow, luminous teal moonlight, warm amber shafts and gold sparks, painterly texture and lush atmospheric depth, rich contrast, magical and welcoming. Exactly ONE large closed ornate double door in centre middle distance, bronze round sun lock centred, on top of shallow marble steps. Two tall columns at edges, symmetrical open flames in two tall bronze braziers at 16 and 84 percent horizontal, halfway down frame. Open dark foreground stone floor at bottom. Detailed edge props but centre clear. No humans, no lettering, no text, no UI or border. Original classical historical educational puzzle game. The oracle: sacred grotto of Cumae, misty sea cave with giant amethyst geodes and gilded Roman arch, radiant violet light behind bronze doors, luminous lavender particles, symmetrical pools of water.
