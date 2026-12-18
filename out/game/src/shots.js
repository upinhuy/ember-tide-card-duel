// Ember Tide — screenshot presets: fixed tables for the four screenshots.
// One job: build the exact state each screenshot shows, from the game's
// own rules, so every screenshot is a real render of this code.
// ?shot=title | play | win | loss

import { CARDS } from './config.js';
import { computeIntent, newGame, startPlay } from './state.js';

function handOf(state, ids) {
  state.player.hand = [...ids];
}

export function presetState(shot) {
  if (shot === 'title') {
    const state = newGame(11);
    state.phase = 'title';
    return state;
  }
  if (shot === 'play') {
    const state = newGame(20261218);
    startPlay(state);
    // A mid-game table: hands full, a wound on each side, ember to spend,
    // and Kestrel's intent on the banner.
    state.round = 4;
    state.player.ember = 4;
    state.rival.ember = 4;
    state.player.hp = 24;
    state.rival.hp = 19;
    state.player.shield = 4;
    handOf(state, ['ember-slash', 'wildfire', 'tide-lash', 'thorn-wall', 'bloom-mend', 'stone-fist']);
    state.rival.hand = ['ember-slash', 'wildfire', 'tide-lash', 'riptide', 'stone-fist'];
    state.player.deck = CARDS.map((c) => c.id).concat(CARDS.map((c) => c.id));
    state.rival.deck = CARDS.map((c) => c.id);
    state.log = [
      'The tide is rising. Kestrel waits across the table.',
      'Ember Slash hits Kestrel for 4.',
      "Kestrel's Tide Lash hits you for 3.",
      'Thorn Wall raises 6 shield.',
      '— Round 4 — ember rises to 4.',
    ];
    state.intent = computeIntent(state);
    return state;
  }
  if (shot === 'win') {
    const state = newGame(7);
    startPlay(state);
    state.round = 6;
    state.player.hp = 14;
    state.player.shield = 2;
    state.rival.hp = 0;
    state.player.ember = 3;
    handOf(state, ['wildfire', 'tide-lash', 'bastion']);
    state.rival.hand = ['ember-slash', 'thorn-wall'];
    state.log = [
      'Wildfire hits Kestrel for 9.',
      'Resonance! A second Flame card sings — +2.',
      'Kestrel bows. The tide is yours!',
    ];
    state.phase = 'win';
    state.winner = 'player';
    state.intent = computeIntent(state);
    return state;
  }
  if (shot === 'loss') {
    const state = newGame(9);
    startPlay(state);
    state.round = 7;
    state.player.hp = 0;
    state.rival.hp = 11;
    state.rival.shield = 3;
    state.player.ember = 2;
    handOf(state, ['thorn-wall', 'bloom-mend']);
    state.rival.hand = ['wildfire', 'stone-fist', 'tide-lash'];
    state.log = [
      "Kestrel's Wildfire hits you for 7.",
      "Kestrel's Stone Fist hits you for 5.",
      'The ember fades. Kestrel takes the table.',
    ];
    state.phase = 'loss';
    state.winner = 'rival';
    state.intent = computeIntent(state);
    return state;
  }
  return null;
}

// The win and loss states above are reachable by playing through state.js:
// a Wildfire with Resonance finishes a rival at 9 life, and two big
// rival hits finish a player at 12 life with no shield left.
