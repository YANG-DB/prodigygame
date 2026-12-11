# Wand Quest: game plan and status

Wand Quest is a browser game for a 7-year-old boy: an original wizard RPG (in the genre of Prodigy, with no copied characters, art or names) that teaches English reading and math.
Repo: https://github.com/YANG-DB/prodigygame (public). Work folder: `/Volumes/X9 Pro/projects/protegy`.

## Reference material (from the parent)
Use these only for genre feel, pacing and how the gameplay works: battle flow, the world map, menus and how rewards feel. Wand Quest stays original. Do **not** copy any characters, art, names, music, levels or the look of a specific screen.
- Old Prodigy build 3-15-3: https://daboss7173.github.io/oldprodigy/3-15-3/
- Old Prodigy version picker: https://daboss7173.github.io/oldprodigy/select/

## What the parent asked for (all requests so far)
1. A super-gamified HTML game in the style of Prodigy. Reading level: short stories. Math: adding and taking away within 20, adaptive. Theme: wizards and magic. Extras: read-aloud voice, saved progress, shop and avatar.
2. The child chooses his character, magic skills (element), outfit, magic tools, type of battle, quests and enemies.
3. A public git repo named `prodigygame`. **Done.**
4. A more realistic **anime style** for characters and animation, using an engine if needed. The style preview (`style-preview.html`) is **approved** ("I like this style").
5. More animation and character movement.
6. **Pets take their own turn in battle and do real damage** to the enemy.
7. The child can choose the character's **gender** (boy or girl).
8. Make the **surroundings more 3D-like**, and add an **elaborate map** with cool features and texture.
9. **Add scenarios** (story missions) **and more learning skills**.
10. Run agents in parallel, with cheaper models for simple work.

## Status
| Item | State |
|---|---|
| v1 game (single file, flat cartoon style) | Done, moved to `legacy/index-v1.html`. All features work and were tested in headless Chrome |
| Public GitHub repo | Done |
| Anime style preview `style-preview.html` | Done and approved. Use it as the art and animation reference |
| v2 modular rebuild (this plan) | **Done** (2026-12-10). All 6 modules built in parallel, integrated, and passing a headless Chrome click-through with no errors |
| Known v2 gaps | Leaving mid-puzzle restarts that step; replaying a mission pays 10 coins; ponytail sits at the side; the hood hides buns and the ponytail; the hero draws over map buildings; map labels crowd a little at 360px; animation motion needs a real-browser check |
| GitHub Pages | Offered, not yet enabled (waiting for the parent's yes) |

## v2 architecture
Plain classic scripts (no ES modules, so `index.html` opens straight from disk over file://). There is no build step. GSAP 3.12.5 comes from cdnjs. Every module must still work if `window.gsap` is missing: no animation, but nothing breaks.

```
index.html        shell: fonts, GSAP, css, scripts in this order ↓
css/style.css     all game screens (owner: game agent)
js/data.js        WQ.data: items, zones, quests, story/word content, SCENARIOS
js/questions.js   WQ.q: learning-skill generators and mastery tracking
js/sprites.js     WQ.sprites: anime hero, monsters, NPCs, idle life, poses
js/fx.js          WQ.fx: canvas particle engine and screen effects
js/stage.js       WQ.stage: pseudo-3D battle backgrounds and puzzle scene art
js/map.js         WQ.map: elaborate pseudo-3D world map with a walking hero
js/battle.js      WQ.battle: turn-based battle (hero, pet, monster turns)
js/game.js        state/save, HUD, routing, screens, scenario runner, main()
```
Every file starts with `window.WQ=window.WQ||{};` and attaches one namespace. Modules may read `WQ.data` and call others only at run time, not at load time. Each module that needs its own CSS injects one `<style id="wq-<module>-css">` once, with class names prefixed `wq<module>-` (for example `wqmap-`). Write no `console.log` noise. Escape all player-entered text (the wizard name) before it goes into HTML.

### Shared look and feel
- Anime style as in `style-preview.html`: cel shading, a dark line `#2b2135` with stroke width about 1.8, big glossy eyes with two highlights, hair shine, blush, gradients, a soft ground shadow.
- Fonts: Fredoka for UI, Andika for reading text (made for early readers), Dela Gothic One for impact text such as damage numbers, "VICTORY!" and cut-ins.
- Palette: game frame `--deep:#0f3a44`, actions in coral `#ff6b4a`, coins in gold `#ffc93c`. Each zone has its own palette (below).
- Elements: fire `#ff7a2a`/`#ffd34d`, ice `#6fdcff`/`#fff`, storm `#ffe94d`/`#fff`, nature `#5fd65a`/`#d6ffb0`, star `#ff6fd6`/`#ffe680`.
- Respect `prefers-reduced-motion`: skip big motion and keep the game playable.
- Kid-friendly: never punishing. Mistakes show a gentle explanation; the explanation is spoken aloud.

### State `S` (localStorage key `wandquest-v1`; older saves must migrate)
```
name, gender:'boy'|'girl', skin, hairC, hairS:'short'|'long'|'spiky'|'buns'|'ponytail', eyeC,
robe:id, hat:id, tool:id, elem:'fire'|'ice'|'nature'|'storm'|'star',
pet:index|-1, pets:[{k,c,n,lv:1,xp:0}], coins, xp, lvl, owned:[ids],
prog:{woods,lake,caves,peak}, stars:{zoneId+stage:1..3},
skills:{[skillId]:{lvl:0..5, run:0, right:0, wrong:0}}, focus:[skillIds] (chosen by the parent; empty = automatic),
scen:{[scenarioId]: stepIndex | 'done'}, at:'academy' (map location),
right, wrong, streak, last, daily:{day,wins,claimed}, q:{active:[ids],p:{},done}, arena:{e,subj,mode}, best,
auto (read aloud), sound, dragonWins
```
Migration from v1: carry the old `mathL`/`readL` into the matching skill levels. Missing new fields take defaults: gender `boy`, eyeC `#2fa4ff`. Pets without `lv` get `lv:1, xp:0`.

### Look object (game.js builds it from S for the sprites)
`{gender, skin, hairC, hairS, eyeC, robe:'#hex', hat:'h0'|'h1'|'h2'|'h3'|'h4'|'h5'|'hx', tool:{t:'wand'|'staff'|'orb'|'book', c:'#hex'}}`

## Module contracts

### js/data.js → `WQ.data`
Carry over everything from `legacy/index-v1.html`: SKINS, HAIRC, ROBES, HATS, TOOLS, ELEMS, ZONES, QUESTS, STORIES, BLANKS, OPP, RHY, SPELL, WP. Add:
- `EYEC`: 6 eye colors. `HAIRS`: `[['short','Short'],['long','Long'],['spiky','Spiky'],['buns','Buns'],['ponytail','Ponytail']]`.
- `NPCS`: `{owl:{n:'Professor Hoot'}, toad:{n:'Mayor Ribbons'}, fairy:{n:'Glimmer'}, fox:{n:'Sir Bramble'}, bunny:{n:'Baker Bun'}}`.
- `SCENARIOS` (story missions; at least 2 per land, 8 or more in total), each:
```
{id:'woods1', zone:'woods', n:'The Broken Bridge', npc:'fox', unlock:{zone:'woods',prog:1},
 steps:[ {t:'talk', who:'fox'|'hero', text:'...'},
         {t:'puzzle', scene:'bridge', title:'Fix the bridge', text:'Answer 3 questions to put the planks back!', goal:3, pool:'add20'},
         {t:'battle', m:['slime','#6fd36b','Bandit Slime'], pool:'mix', max:8},
         {t:'reward', coins:50, item:null, text:'...'} ]}
```
`scene` must be one of: `bridge, bakery, chest, garden, potion, stars, boat, tower`. `pool` is a skill id, `'math'`, `'read'` or `'mix'`. A "hero" line may use `{name}`.

### js/questions.js → `WQ.q`
- `WQ.q.SKILLS`: `[{id, n, subj:'math'|'read', desc, unlock}]`. `unlock` is the player level needed (1 = from the start). Skills to provide:
  - math: `add10, sub10, add20, sub20, doubles, missing, compare, placevalue, skipcount, evenodd, word, time, money, shapes, patterns`
  - reading: `phonics, sightwords, blanks, rhyme, opposites, spelling, story, sentence, punctuation, synonyms, plurals, compound, syllables`
- `WQ.q.make(pool, S)` returns a question. `pool` is `'math'`, `'read'`, `'mix'`, a skill id or an array of ids. Pick a skill weighted toward `S.focus`, unlocked skills, and low but not zero mastery. Avoid recent repeats.
- Question object: `{kind:'math'|'read', skill, sub:'math'|'story'|'word', html, say, choices:[2..4], ans, hint:'html'|'', explain:'html', expSay:'text', story:'html'|'', visual:'svg html'|'', word:bool, timeMul:number}`. Compare answers with `String(a)===String(b)`. Story words are `<span class="w" data-w="word">` so a tap speaks them. `visual` holds things like an analog clock, coins or shapes as inline SVG.
- `WQ.q.result(q, ok, S)` updates `S.skills[q.skill]`. Four right in a row moves the level up (max 5); two wrong in a row moves it down. Returns `{levelUp:bool, levelDown:bool, skill}`.
- `WQ.q.mastery(S, id)` returns 0..5. `WQ.q.label(id)` returns the skill name.

### js/sprites.js → `WQ.sprites`
- `hero(look, {cls, crop})` returns an SVG string with viewBox `0 0 200 340`, unique gradient ids per call, and parts with classes: `.all .hairback .tail .cape .larm .head .eyes .hurt .mh .ms .arm .crystal .glow`. `crop:'face'` gives a face portrait (HUD and cut-in).
  - Gender: a girl has longer lashes, a skirt-flare robe and a hair bow when she has no hat; a boy has thicker brows and a straight robe. Every hair style is open to both.
  - Hats: h0 classic, h1 star, h2 crown, h3 top hat, h4 hood, h5 viking, hx none (shows an ahoge).
  - Tools: wand, staff, orb, book. `.crystal` marks the casting point.
- `mon(kind, color, {cls})` returns an SVG string, viewBox `0 0 200 200`. Kinds: `slime, mush, frog, ghost, bat, rock, dragon, wisp`. Parts: `.mbody .meyes`, plus `.wingL .wingR` (bat, dragon), `.armL .armR` (ghost, rock), `.cap` (mush), `.tail` (dragon), `.dhead` (dragon). Mouth anchor for effects: about 50% x, 55–75% y.
- `npc(id)` returns an anime NPC SVG (viewBox `0 0 200 240`) for owl, toad, fairy, fox, bunny.
- `life(rootEl, kind)` starts idle loops (GSAP) for a hero (`kind:'hero'`) or a monster kind: breathing, blinking, hair/cape sway, wing flaps, ghost float, frog hops. `stopLife()` kills them all, and game.js calls it on every screen change.
- `pose(rootEl, name)` returns a Promise. Poses: `wave, cheer, spin, cast, hurt, victory, fall, walk`. It animates the hero's parts; container moves are battle.js's job.

### js/fx.js → `WQ.fx`
- `init(containerEl)` adds a full-size canvas on top (pointer-events none, device-pixel-ratio aware, ResizeObserver). `destroy()`.
- `rel(el, fx=.5, fy=.5)` returns a point relative to the container.
- Effects (Promise-returning where timing matters): `burst(pt, elemId|{c,c2,shape,g}, n, speed)`, `charge(pt, elem, ms)`, `shoot(a, b, elem, {big, arc})`, `bolt(a, b, color)`, `stream(a, b, elem, ms)` (fire breath and spores), `tongue(a, b, color, ms)`, `rock(a, b)`, `ambient(type)` (`'pollen'|'sparkle'|'crystal'|'ember'|'snow'|null`), `flash(strength)`, `shake(el, px)`, `dmgText(text, pt, color)`, `cutin(faceSvg, text, color)`, `banner(text)` (the VICTORY sunburst), `vignette(color)`.
- `ELEM`: the particle styles for fire, ice, storm, nature and star, as in the preview.

### js/stage.js → `WQ.stage`
- `bg(zoneId)` returns HTML for a **layered pseudo-3D battle background**: sky, far, mid and near parallax layers, a perspective ground plane (CSS 3D `rotateX`) with texture, fog and light rays, and zone props:
  - woods: big layered trees and mushrooms
  - lake: water with reflections and lily pads
  - caves: glowing crystals and stalactites
  - peak: volcano, lava and embers
  - arena: a colosseum
- `parallax(rootEl)` adds subtle depth movement (pointer or idle drift).
- `scene(sceneId, progress0to1)` returns SVG art for puzzle steps that visibly builds as progress grows: bridge planks appear, the cookie jar fills, the chest opens, the garden grows, the potion fills, stars light up, the boat is built, the tower rises.

### js/map.js → `WQ.map`
- `render(el, opts, onPick)` draws an **elaborate, textured pseudo-3D world map**:
  - Look: an isometric or tilted perspective, SVG texture filters (feTurbulence for grass, water and rock), soft shadows.
  - Animation: water, a waterfall, a windmill, drifting clouds and cloud shadows, birds, smoke, glowing crystals, the dragon circling the peak.
  - Locations (ids): `academy` (shop), `arena`, `board` (quests), `library` (spellbook and skills), `den` (pets), `woods`, `lake`, `caves`, `peak`.
  - `opts = {S, heroSvg:()=>string, locked:{peak:true}, badges:{board:2}, markers:[{id, loc, label}]}`. Markers are scenario "!" bubbles; a click calls `onPick('scen:'+id)`. Clicking a location calls `onPick(locId)` after the hero walks there.
  - The hero (`heroSvg`) walks along the paths from `S.at` with a step bob and faces the walking direction. Return `{walkTo(locId):Promise}`.
  - Labels stay readable at 360px wide, and the map works without GSAP.

### js/battle.js → `WQ.battle`
- `start(rootEl, cfg, api)`.
  - `cfg = {m:[kind,color,name], zone:'woods', pool, mode:'classic'|'speed'|'endless', max, si, story:bool, arena:bool, scen:id|null}`.
  - `api = {S, save, hud, gainXP, qEvent, toast, speak, sfx, modal, close, onWin(res), onLose(res), onExit}`.
- **Turn system**, shown with a turn chip ("Your turn!", "Pip's turn!", "Bandit Slime attacks!"):
  1. Question. A right answer is the hero's turn: wind-up, magic circle, charge, projectile (super spell with a cut-in), impact. A wrong answer is the monster's turn: a kind-specific attack (dragon fire breath, frog tongue, bat swoop, ghost dash, golem rock throw, spores, slime lunge). The ice shield blocks the first hit.
  2. Then, **if a pet is active, the pet takes its turn every round**: a kind-specific attack (slime body-slam, bat swoop, frog tongue, ghost "Boo!", mushroom spores, golem rock throw) that does `1+floor((lv-1)/2)` damage.
  3. Next question. A wrong answer shows the explanation at once, and "Got it!" continues after the animations finish.
- Damage: hero spell 2, super spell 4 (Fire 5). A super spell comes every 3 in a row (Storm: every 2). Nature heals 1 heart every 4 right answers. Monster HP: `6+si*2`; the dragon has `24+4*dragonWins`; endless mode `6+min(8,kills)`.
- Entrance: the hero walks in, the monster drops in, the pet hops in. Victory: the monster dissolves into particles, the hero does a victory pose, the pet jumps, then the banner. Loss: the fall pose with dizzy stars.
- Speed mode has a timer (15s for math, 25s for word problems, 40s for stories, times `q.timeMul`). Endless mode chains new monsters.
- Uses `WQ.q`, `WQ.sprites`, `WQ.fx` and `WQ.stage`. `leave()` cleans up; `live()` returns whether a battle is running.
- Result: `{won, lost, mode, m, kills, stars}`. Rewards are game.js's job: coins, XP, pet XP (`+1` per win and level up at `xp>=3*lv`), quests, stars and progress.

### js/game.js (+ css/style.css, index.html) → main
- Everything v1 had (title, creator, map, zones, arena picker, quest board, shop, pets, settings, daily quest, streak), moved to the v2 modules and anime sprites.
- Creator ("Wizard studio"): adds gender, eye color and ponytail, plus **pose buttons** (wave, cheer, spin, cast) on the live preview.
- New screens:
  - **Spellbook** (from the map's `library`): every learning skill with its mastery stars. Tap one to practise it in a battle. A grown-up section lets the parent pin focus skills.
  - **Scenario runner**: talk steps show a dialogue box with the NPC portrait and typewriter text that is read aloud. Puzzle steps show `WQ.stage.scene` filling up as questions are answered. Battle steps call `WQ.battle`. Reward steps give coins or an item.
- Pets screen: shows pet level, power and a "Bring" button.
- HUD avatar uses `WQ.sprites.hero(look,{crop:'face'})`.

## Testing (every agent)
- `node --check` on each JS file.
- A headless Chrome smoke test: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --virtual-time-budget=... --dump-dom` or `--screenshot`. Inject a harness that records `window.onerror` into `document.title`.
- Put scratch harness files in `/private/tmp/claude-501/s/490528156245/scratchpad`, not the repo.
- Do not commit. The coordinator integrates, tests and commits.

## Agent assignments (v2)
| Agent | Files | Model |
|---|---|---|
| content | js/data.js (carry over + SCENARIOS) | haiku |
| skills | js/questions.js | sonnet |
| sprites | js/sprites.js | opus |
| fx-stage | js/fx.js, js/stage.js | sonnet |
| map | js/map.js | sonnet |
| game | js/battle.js, js/game.js, css/style.css, index.html | opus |
| coordinator | integration, tests, README, commit | main session |
