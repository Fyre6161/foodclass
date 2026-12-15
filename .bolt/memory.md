# Project memory

## Product intent & audience

- **The Great Feast**: a browser-based open-world adventure game where a small orange creature explores an island to find and eat one of every food type.
- Casual/playful audience; runs entirely client-side, no backend or database — a self-contained game.
- Replayability via procedural world generation ("Feast Again" regenerates a new world).

## Brand personality & voice

- Whimsical, lighthearted adventure tone.
- Copy is discovery-focused: toasts announce each new food tasted; the "Feast Log" frames collection as a culinary journey.

## Visual design & UX direction

- Canvas-rendered game world with seven biomes arranged radially: meadow, forest, desert, tundra, swamp, volcanic slopes, and an ocean coast ring; decorations vary per biome.
- Protagonist is a small orange creature; food spawns are biome-appropriate (chili in desert, frog legs in swamp, crab at shore). One ultra-rare food (dragon fruit) per world.
- UI built in React overlaying the canvas: title screen, HUD with minimap, collection log, victory screen.
- Minimap shows uneaten food as glowing yellow dots to guide exploration.
- Feedback patterns: sparkle burst particle effect on eating; toast notifications for discoveries; untasted log entries rendered greyed out to preserve mystery.
- Keyboard controls (WASD/arrows), bump-to-eat interaction — no complex input required.

## Decisions, constraints & rationale

- Stack: Vite + React, canvas for game rendering, React for UI screens; Tailwind classes, Lucide icons; `@/` path alias for imports (per `.bolt/prompt` instructions).
- No persistent storage or auth — game state is session-only; no external UI/icon packages beyond the default template.
- 31 total foods with biome-locked spawns and rarity tiers; world layout is randomized each run while keeping the seven-biome ring structure.
- Victory condition: all 31 foods eaten; triggers a completion screen.

## Open questions & assumptions

- No save/continue feature yet — progress is lost on reload; persistence (e.g., localStorage) is unconfirmed as desired.
- Mobile/touch controls not implemented; assumed desktop keyboard play for now.
- Whether players want food descriptions, lore, or stats in the Feast Log beyond name + biome is undecided.
- Difficulty/duration tuning (island size, food spread) hasn't been playtested or user-validated.