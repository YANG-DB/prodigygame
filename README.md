# Wand Quest

An original anime-style wizard RPG that teaches reading and math, made for a 7-year-old.

## How to play
Open `index.html` in Chrome, Safari or Edge. It needs no install and no build step. Animations load GSAP from the internet; without it the game still works, just without animation.

## Features
- **Wizard studio:** boy or girl; skin, hair style and color, eye color; robe, hat, magic element (Fire, Ice, Nature, Storm, Star) and magic tool. Pose buttons make the wizard wave, cheer, spin or cast.
- **Living 3D-style world map:** an island with a waterfall, windmill, volcano and circling dragon. Your wizard walks between places.
- **Turn-based battles** in layered 3D-style lands:
  - A right answer casts your spell.
  - A wrong answer lets the monster attack, with a kind explanation of the right answer.
  - **Your pet takes its own turn** and does damage. Pets level up.
- **28 learning skills**, each with 0–5 mastery stars in the Spellbook:
  - Math: adding and taking away, doubles, missing numbers, comparing, tens and ones, skip counting, odd and even, word problems, telling time, money, shapes and patterns.
  - Reading: phonics, sight words, fill the blank, rhymes, opposites, spelling, story questions, sentence order, punctuation, synonyms, plurals, compound words and syllables.
- **11 story missions** with characters: Professor Hoot, Mayor Ribbons, Glimmer, Sir Bramble and Baker Bun. Each mission has puzzles that build a picture as you answer, plus battles.
- **Battle Arena:** pick the enemy, the subject and the battle type (Classic, Speed or Endless).
- **More:** a quest board, shop, daily quest and streak.
- **Read-aloud:** questions and explanations are spoken.
- **Adaptive difficulty:** questions get harder or easier with how your child is doing.
- **Saving:** progress stays in the browser on that device.

## Code layout
See `PLAN.md`. Plain scripts are in `js/` (data, questions, sprites, fx, stage, map, battle, game). The first version is kept in `legacy/`, and the approved art test is `style-preview.html`.

This is an independent learning game and is not affiliated with any commercial game.
