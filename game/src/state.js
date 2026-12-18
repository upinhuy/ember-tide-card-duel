// Ember Tide — game state: turns, ember, combat, resonance and the end.
// One job: the rules, and the one place they change.

import {
  CARDS, DECK_COPIES, DRAW_PER_TURN, LOG_LINES, MAX_EMBER, MAX_HAND,
  RESONANCE_BONUS, START_HP,
} from './config.js';
import { buildDeck, drawCards, makeRng } from './deck.js';
import { planRivalTurn, rivalIntent } from './ai.js';

export const cardsById = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function newGame(seed = (Date.now() % 2147483647)) {
  const rng = makeRng(seed);
  const state = {
    seed,
    round: 1,
    phase: 'title', // title | play | win | loss
    player: { hp: START_HP, shield: 0, ember: 1, hand: [], deck: [], discard: [] },
    rival: { hp: START_HP, shield: 0, ember: 1, hand: [], deck: [], discard: [] },
    playedThisTurn: [],
    log: [LOG_LINES.welcome],
    intent: null,
    lastEvents: [],
    winner: null,
  };
  state.player.deck = buildDeck(CARDS, DECK_COPIES, rng);
  state.rival.deck = buildDeck(CARDS, DECK_COPIES, rng);
  drawCards(state.player.deck, state.player.discard, state.player.hand, 3, MAX_HAND);
  drawCards(state.rival.deck, state.rival.discard, state.rival.hand, 3, MAX_HAND);
  state.player.ember = 1;
  state.rival.ember = 1;
  state.intent = computeIntent(state);
  return state;
}

export function computeIntent(state) {
  return rivalIntent(state.rival.hand, state.rival.ember, cardsById, {
    playerHp: state.player.hp,
    rivalHp: state.rival.hp,
    playerThreat: bestDamageInHand(state.player.hand),
  });
}

export function bestDamageInHand(hand) {
  return hand.reduce((sum, id) => sum + (cardsById[id].damage || 0), 0);
}

function applyHit(target, amount) {
  let left = amount;
  const blocked = Math.min(target.shield, left);
  target.shield -= blocked;
  left -= blocked;
  target.hp = Math.max(0, target.hp - left);
  return { blocked, dealt: left };
}

function log(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.shift();
}

// Play one card from the player's hand. Returns false when it cannot be played.
export function playCard(state, handIndex) {
  if (state.phase !== 'play') return false;
  const id = state.player.hand[handIndex];
  if (id === undefined) return false;
  const card = cardsById[id];
  if (card.cost > state.player.ember) return false;

  const resonant = state.playedThisTurn.includes(card.element);
  const bonus = resonant ? RESONANCE_BONUS : 0;
  state.player.ember -= card.cost;
  state.player.hand.splice(handIndex, 1);
  state.player.discard.push(id);
  state.playedThisTurn.push(card.element);
  const events = [];

  if (card.damage) {
    const hit = applyHit(state.rival, card.damage + bonus);
    events.push({ kind: 'damage', target: 'rival', amount: hit.dealt, blocked: hit.blocked });
    log(state, `${card.name} hits Kestrel for ${hit.dealt}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`);
  }
  if (card.shield) {
    state.player.shield += card.shield + bonus;
    events.push({ kind: 'shield', target: 'player', amount: card.shield + bonus });
    log(state, `${card.name} raises ${card.shield + bonus} shield.`);
  }
  if (card.heal) {
    state.player.hp = Math.min(START_HP, state.player.hp + card.heal);
    events.push({ kind: 'heal', target: 'player', amount: card.heal });
    log(state, `${card.name} restores ${card.heal} life.`);
  }
  if (card.draw) {
    const drawn = drawCards(state.player.deck, state.player.discard, state.player.hand, card.draw, MAX_HAND);
    events.push({ kind: 'draw', target: 'player', amount: drawn.length });
    log(state, `${card.name} draws ${drawn.length} card${drawn.length === 1 ? '' : 's'}.`);
  }
  if (resonant) log(state, LOG_LINES.resonance(card.element));
  state.lastEvents = events;
  checkEnd(state);
  return true;
}

// End the player's turn: Kestrel plays the plan the intent banner showed,
// then a new round begins for the player.
export function endTurn(state) {
  if (state.phase !== 'play') return;
  state.playedThisTurn = [];
  const plan = planRivalTurn(state.rival.hand, state.rival.ember, cardsById, {
    playerHp: state.player.hp,
    rivalHp: state.rival.hp,
    playerThreat: bestDamageInHand(state.player.hand),
  });
  for (const card of plan.plays) {
    const resonant = state.rival.hand.includes(card.id) && plan.plays.filter((p) => p.element === card.element).indexOf(card) > 0;
    state.rival.hand.splice(state.rival.hand.indexOf(card.id), 1);
    state.rival.discard.push(card.id);
    const bonus = resonant ? RESONANCE_BONUS : 0;
    if (card.damage) {
      const hit = applyHit(state.player, card.damage + bonus);
      log(state, `Kestrel's ${card.name} hits you for ${hit.dealt}${hit.blocked ? ` (${hit.blocked} blocked)` : ''}.`);
      state.lastEvents.push({ kind: 'damage', target: 'player', amount: hit.dealt, blocked: hit.blocked });
    }
    if (card.shield) {
      state.rival.shield += card.shield + bonus;
      log(state, `Kestrel's ${card.name} raises ${card.shield + bonus} shield.`);
    }
    if (card.heal) {
      state.rival.hp = Math.min(START_HP, state.rival.hp + card.heal);
      log(state, `Kestrel's ${card.name} restores ${card.heal} life.`);
    }
    if (card.draw) drawCards(state.rival.deck, state.rival.discard, state.rival.hand, card.draw, MAX_HAND);
  }
  if (checkEnd(state)) return;

  // A new round: both sides draw, ember grows with the round.
  state.round += 1;
  state.rival.ember = Math.min(MAX_EMBER, state.round);
  state.player.ember = Math.min(MAX_EMBER, state.round);
  drawCards(state.rival.deck, state.rival.discard, state.rival.hand, DRAW_PER_TURN, MAX_HAND);
  drawCards(state.player.deck, state.player.discard, state.player.hand, DRAW_PER_TURN, MAX_HAND);
  log(state, `— Round ${state.round} — ember rises to ${state.player.ember}.`);
  state.intent = computeIntent(state);
}

export function checkEnd(state) {
  if (state.rival.hp <= 0) {
    state.phase = 'win';
    state.winner = 'player';
    log(state, 'Kestrel bows. The tide is yours!');
    return true;
  }
  if (state.player.hp <= 0) {
    state.phase = 'loss';
    state.winner = 'rival';
    log(state, 'The ember fades. Kestrel takes the table.');
    return true;
  }
  return false;
}

export function startPlay(state) {
  state.phase = 'play';
}
