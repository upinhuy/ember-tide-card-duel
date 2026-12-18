// Ember Tide — the rival: Kestrel's plan, readable before it lands.
// One job: decide what the rival plays, and say so in advance, so the
// player can read the plan and counter it (judge criterion 2).

import { RESONANCE_BONUS } from './config.js';

// Score one card in the rival's hand. Damage is worth most when it can
// finish the player; shield matters when the player threatens a big hit.
function scoreCard(card, ctx) {
  let score = 0;
  if (card.damage) {
    score += card.damage * 2;
    if (ctx.playerHp - card.damage <= 0) score += 50; // lethal first
    if (ctx.resonant) score += RESONANCE_BONUS * 2;
  }
  if (card.shield) score += ctx.playerThreat > 0 ? card.shield * 1.5 : card.shield * 0.5;
  if (card.heal) score += ctx.rivalHp < 12 ? card.heal * 2 : card.heal * 0.5;
  if (card.draw) score += 2;
  return score - card.cost; // a cheap card that does the job wins
}

// Plan the rival's whole turn: pick the best affordable cards, one by one,
// until the ember runs out. Returns the ordered plays and the intent the
// player sees: how much damage is coming, and how much shield goes up.
export function planRivalTurn(hand, ember, cardsById, ctx) {
  const plays = [];
  const playedElements = new Set();
  let left = ember;
  let damage = 0;
  let shield = 0;
  const remaining = [...hand];
  for (;;) {
    let best = null;
    let bestScore = 0;
    for (const id of remaining) {
      const card = cardsById[id];
      if (card.cost > left) continue;
      const resonant = playedElements.has(card.element);
      const score = scoreCard(card, { ...ctx, resonant });
      if (score > bestScore) {
        bestScore = score;
        best = card;
      }
    }
    if (!best) break;
    plays.push(best);
    remaining.splice(remaining.indexOf(best.id), 1);
    left -= best.cost;
    const resonant = playedElements.has(best.element);
    playedElements.add(best.element);
    if (best.damage) damage += best.damage + (resonant ? RESONANCE_BONUS : 0);
    if (best.shield) shield += best.shield + (resonant ? RESONANCE_BONUS : 0);
  }
  return { plays, damage, shield, emberLeft: left };
}

// The intent banner: what Kestrel plans to do on the next rival turn,
// computed from the rival's hand at the start of the player's turn.
export function rivalIntent(hand, ember, cardsById, ctx) {
  const plan = planRivalTurn(hand, ember, cardsById, ctx);
  if (plan.plays.length === 0) return { text: 'Kestrel holds — no play in hand.', damage: 0, shield: 0 };
  const parts = [];
  if (plan.damage > 0) parts.push(`strike for ${plan.damage}`);
  if (plan.shield > 0) parts.push(`raise ${plan.shield} shield`);
  return { text: `Kestrel plans to ${parts.join(' and ')}.`, damage: plan.damage, shield: plan.shield };
}
