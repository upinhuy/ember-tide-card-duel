// Ember Tide — boot and input: keyboard, mouse and the screenshot hook.
// One job: wire the page to the state, and nothing else.

import { endTurn, newGame, playCard, startPlay } from './state.js';
import { renderAll } from './render.js';
import { presetState } from './shots.js';
import { sfx } from './audio.js';

const els = {
  titleScreen: document.getElementById('title-screen'),
  winScreen: document.getElementById('win-screen'),
  lossScreen: document.getElementById('loss-screen'),
  winStats: document.getElementById('win-stats'),
  lossStats: document.getElementById('loss-stats'),
  rivalBox: document.getElementById('rival-box'),
  rivalHand: document.getElementById('rival-hand'),
  playerBox: document.getElementById('player-box'),
  playerHand: document.getElementById('player-hand'),
  emberBox: document.getElementById('ember-box'),
  intent: document.getElementById('intent'),
  log: document.getElementById('log'),
  endTurn: document.getElementById('end-turn'),
  roundLabel: document.getElementById('round-label'),
  deckCounts: document.getElementById('deck-counts'),
  playButton: document.getElementById('play-button'),
  againButton: document.getElementById('again-button'),
  retryButton: document.getElementById('retry-button'),
};

let state = null;

function render() {
  renderAll(state, els, { onCardClick });
}

function onCardClick(index) {
  if (state.phase !== 'play') return;
  const before = state.rival.hp;
  if (playCard(state, index)) {
    sfx.play();
    if (state.rival.hp < before) sfx.hit();
    render();
    if (state.phase === 'win') sfx.win();
    if (state.phase === 'loss') sfx.loss();
  } else {
    sfx.click();
  }
}

function onEndTurn() {
  if (state.phase !== 'play') return;
  endTurn(state);
  sfx.deal();
  render();
  if (state.phase === 'win') sfx.win();
  if (state.phase === 'loss') sfx.loss();
}

function startNewGame(seed) {
  state = newGame(seed);
  startPlay(state);
  sfx.deal();
  render();
}

els.playButton.addEventListener('click', () => {
  sfx.click();
  startNewGame();
});
els.againButton.addEventListener('click', () => {
  sfx.click();
  startNewGame();
});
els.retryButton.addEventListener('click', () => {
  sfx.click();
  startNewGame();
});
els.endTurn.addEventListener('click', onEndTurn);

// Keyboard: 1–7 play a card from the hand, Enter/Space ends the turn.
document.addEventListener('keydown', (event) => {
  if (state.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    startNewGame();
    return;
  }
  if (state.phase !== 'play') return;
  if (event.key >= '1' && event.key <= '7') onCardClick(Number(event.key) - 1);
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onEndTurn();
  }
});

// A screenshot preset (?shot=title|play|win|loss) opens the game straight
// into that scene, so the screenshots are renders of this code.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  state = presetState(shot) ?? newGame(1);
  if (state.phase === 'win') sfx.win();
} else {
  state = newGame();
}
render();
