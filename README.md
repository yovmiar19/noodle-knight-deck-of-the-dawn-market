# 🍜 Noodle Knight — Deck of the Dawn Market

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounties/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yovmiar19/noodle-knight-deck-of-the-dawn-market/rank.svg)](https://make.fun/bounties/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yovmiar19/noodle-knight-deck-of-the-dawn-market/reward.svg)](https://make.fun/bounties/best-roguelike-deckbuilder-game-20261212-1600)

![Noodle Knight cover](screenshots/01-cover.jpg)

A bright, busy roguelike deckbuilder in the browser. You are the Noodle Knight, a
chef with a ladle sword and a wok shield, climbing three acts of branching rooms —
the **Dawn Market**, the **Chili Volcano** and the **Midnight Banquet** — to season,
serve and defeat the Banquet Maw. Every enemy telegraphs its intent, every run is
seeded, and every card is delicious. **Stir · Simmer · Slay.**

## How to play

Serve the `game/` folder with any static HTTP server and open `index.html` in a
desktop browser. No build step, no network requests, no libraries — plain
HTML/CSS/ES modules with hand-drawn inline SVG characters and WebAudio synth sound.

- **Map:** glowing rooms are reachable. ⚔️ battle · 👑 elite (win a relic) · ❓ event ·
  🛒 shop · 🔥 rest (heal or upgrade a card) · 💎 treasure · 👹 boss at the top of each act.
- **Combat:** ⚡ 3 Energy, draw 5 cards a turn. Click a card (or press **1–9**) to play
  it, click an enemy to target it, **E** ends your turn. The bubble over each enemy is
  its intent: ⚔️ attack · 🛡️ block · 💪 Might · 💧 Soggy · ♨️ Simmer.
- **Build:** after battles choose 1 of 3 cards; buy cards, relics and potions at
  Mama Mochi's stall; remove weak cards; upgrade at rest sites (upgraded `+` cards
  wear a gold ring and show their stronger numbers in green); Powers stay active
  for the whole combat.
- **Keys:** 1–9 play card · E end turn · D deck · H help · M mute · Esc pause.
- **Seed & spice:** type any seed for a reproducible run, and pick Spice Level 0–5
  for a harder climb. Medals persist between runs.

## Content

- **48 cards** (attacks, skills, powers; common/uncommon/rare), each with an upgraded `+` form
- **20 foes**: 14 regular enemies, 3 elites and 3 act bosses, all with intent patterns
  (attack, multi-hit, defend, buff, debuff, simmer)
- **3 acts × 7 floors** of branching rooms (21 floors total), each act ending in a boss
- **18 relics**, **6 potions**, **8 branching events**, shops with card removal,
  rest sites, treasure rooms, 1-of-3 card rewards
- Status effects: Might, Block, Cracked, Soggy, Simmer; draw/discard/exhaust piles;
  run summary, 6 medals, pause/help, deck viewer, synthesized music and SFX

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/` modules split by job:
  card/world data, engine, art, audio, rendering, input)
- `screenshots/` — four real renders of the game (cover, combat, map, shop)
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to `/output`
  (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`
- `shots.json` — the deterministic screenshot states (`?shot=cover|combat|map|shop&seed=…`)

## License

MIT — see [LICENSE](LICENSE).
