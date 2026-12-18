[![Make the best card game](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/upinhuy/ember-tide-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/upinhuy/ember-tide-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

# Ember Tide — a card duel

A complete, original card game for the [make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000). It runs in a desktop browser from static files, offline, played with keyboard and mouse.

You face Kestrel, the Tide Warden, across a green felt table. Both hold 30 life. Each round you gain ember, draw cards, and play them: Flame strikes hard, Tide strikes and draws, Leaf guards and heals, Stone hits and holds. Play two cards of one element in a turn and they **resonate** for +2. Kestrel announces the plan on the banner before it lands — read it, then guard against it.

## Play

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

Click a card (or press `1`–`7`) to play it, `Enter` to end the turn. No network, no build step, no dependencies.

## Layout

- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `game/index.html`, `game/styles.css` — the table
- `game/src/config.js` — elements, cards and constants
- `game/src/deck.js` — seeded shuffle and draw
- `game/src/ai.js` — Kestrel's plan and the readable intent banner
- `game/src/state.js` — turns, ember, combat and resonance
- `game/src/render.js` — the table, hands, cards and the win flourish
- `game/src/audio.js` — WebAudio tones, made here
- `game/src/shots.js` — the four screenshot scenes (`?shot=title|play|win|loss`)
- `game/src/main.js` — boot and input

## Screenshots

`1-start.jpg` title screen · `2-play.jpg` mid-game table · `3-win.jpg` victory · `4-loss.jpg` defeat.

## Referral

Built with make.fun — [join with my referral link](https://make.fun/r/hv9zk8y5) (code `hv9zk8y5`).
