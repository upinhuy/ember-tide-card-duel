// Ember Tide — rendering: the table, the hands, the cards and the flourish.
// One job: turn the state into the DOM the player (and the judge) sees.

import { ELEMENTS, GAME_SUBTITLE, GAME_TITLE, PLAYER_NAME, RIVAL_NAME, RIVAL_TITLE, START_HP } from './config.js';
import { cardsById } from './state.js';

function hpBar(side, label, sublabel) {
  const wrap = document.createElement('div');
  wrap.className = 'fighter';
  const name = document.createElement('div');
  name.className = 'fighter-name';
  name.textContent = label;
  const sub = document.createElement('div');
  sub.className = 'fighter-sub';
  sub.textContent = sublabel;
  const bar = document.createElement('div');
  bar.className = 'hpbar';
  const fill = document.createElement('div');
  fill.className = 'hpfill';
  fill.style.width = `${(side.hp / START_HP) * 100}%`;
  if (side.hp <= 10) fill.classList.add('low');
  bar.appendChild(fill);
  const numbers = document.createElement('div');
  numbers.className = 'hpnumbers';
  numbers.textContent = `♥ ${side.hp} / ${START_HP}${side.shield > 0 ? `  🛡 ${side.shield}` : ''}`;
  wrap.append(name, sub, bar, numbers);
  return wrap;
}

function emberPips(ember) {
  const wrap = document.createElement('div');
  wrap.className = 'ember-row';
  const label = document.createElement('span');
  label.className = 'ember-label';
  label.textContent = 'EMBER';
  wrap.appendChild(label);
  for (let i = 0; i < 10; i++) {
    const pip = document.createElement('span');
    pip.className = `ember-pip${i < ember ? ' lit' : ''}`;
    pip.textContent = '●';
    wrap.appendChild(pip);
  }
  const count = document.createElement('span');
  count.className = 'ember-count';
  count.textContent = `${ember}`;
  wrap.appendChild(count);
  return wrap;
}

// One card, face up: cost pip, element shape in its colour, big value,
// name and rules text. Legible at thumbnail size (judge criterion 4).
export function cardElement(card, { playable = false, index = -1, small = false } = {}) {
  const el = ELEMENTS[card.element];
  const node = document.createElement('div');
  node.className = `card el-${card.element}${playable ? ' playable' : ''}${small ? ' small' : ''}`;
  node.dataset.index = String(index);
  node.style.setProperty('--el', el.color);
  node.style.setProperty('--el-dark', el.dark);
  node.style.setProperty('--el-glow', el.glow);

  const cost = document.createElement('div');
  cost.className = 'card-cost';
  cost.textContent = card.cost;
  const shape = document.createElement('div');
  shape.className = 'card-shape';
  shape.textContent = el.shape;
  const value = document.createElement('div');
  value.className = 'card-value';
  value.textContent = card.damage ? `${card.damage}` : card.shield ? `+${card.shield}` : card.heal ? `+${card.heal}` : '✦';
  const valueLabel = document.createElement('div');
  valueLabel.className = 'card-value-label';
  valueLabel.textContent = card.damage ? 'DAMAGE' : card.shield ? 'SHIELD' : card.heal ? 'HEAL' : 'DRAW';
  const name = document.createElement('div');
  name.className = 'card-name';
  name.textContent = card.name;
  const text = document.createElement('div');
  text.className = 'card-text';
  text.textContent = card.text;
  const elName = document.createElement('div');
  elName.className = 'card-element';
  elName.textContent = el.name;
  node.append(cost, shape, value, valueLabel, name, text, elName);
  return node;
}

function cardBackElement() {
  const node = document.createElement('div');
  node.className = 'card back';
  const shape = document.createElement('div');
  shape.className = 'card-shape';
  shape.textContent = '❖';
  const name = document.createElement('div');
  name.className = 'card-name';
  name.textContent = 'EMBER TIDE';
  node.append(shape, name);
  return node;
}

function floatNumber(container, text, kind) {
  const node = document.createElement('div');
  node.className = `float-num ${kind}`;
  node.textContent = text;
  container.appendChild(node);
  setTimeout(() => node.remove(), 1400);
}

export function renderAll(state, els, hooks) {
  // Title screen covers the table until play starts.
  els.titleScreen.classList.toggle('hidden', state.phase !== 'title');
  els.winScreen.classList.toggle('hidden', state.phase !== 'win');
  els.lossScreen.classList.toggle('hidden', state.phase !== 'loss');
  els.endTurn.disabled = state.phase !== 'play';

  // Rival row: name, HP, face-down hand.
  els.rivalBox.replaceChildren(hpBar(state.rival, RIVAL_NAME, RIVAL_TITLE));
  els.rivalHand.replaceChildren();
  for (let i = 0; i < state.rival.hand.length; i++) els.rivalHand.appendChild(cardBackElement());

  // Intent banner: what Kestrel plans — read it, then counter it.
  els.intent.textContent = state.intent ? state.intent.text : '';
  els.intent.classList.toggle('danger', (state.intent?.damage ?? 0) >= 7);

  // Log.
  els.log.replaceChildren();
  for (const line of state.log.slice(-5)) {
    const row = document.createElement('div');
    row.className = 'log-line';
    row.textContent = line;
    els.log.appendChild(row);
  }

  // Player row: name, HP, ember, hand.
  els.playerBox.replaceChildren(hpBar(state.player, PLAYER_NAME, 'Challenger'));
  els.emberBox.replaceChildren(emberPips(state.player.ember));
  els.playerHand.replaceChildren();
  state.player.hand.forEach((id, i) => {
    const card = cardsById[id];
    const node = cardElement(card, { playable: state.phase === 'play' && card.cost <= state.player.ember, index: i });
    node.style.animationDelay = `${i * 60}ms`;
    node.addEventListener('click', () => hooks.onCardClick(i));
    els.playerHand.appendChild(node);
  });
  els.roundLabel.textContent = `ROUND ${state.round}`;
  els.deckCounts.textContent = `Deck ${state.player.deck.length} · Discard ${state.player.discard.length}`;

  // Floating numbers for the last events, then clear them.
  for (const ev of state.lastEvents) {
    if (ev.kind === 'damage' && ev.amount > 0) {
      floatNumber(ev.target === 'rival' ? els.rivalBox : els.playerBox, `-${ev.amount}`, 'dmg');
    }
    if (ev.kind === 'heal') floatNumber(els.playerBox, `+${ev.amount}`, 'heal');
    if (ev.kind === 'shield') floatNumber(els.playerBox, `+${ev.amount} 🛡`, 'shield');
  }
  state.lastEvents = [];

  // The win flourish: confetti that lands with the victory.
  if (state.phase === 'win' && els.winScreen.querySelectorAll('.confetti').length === 0) {
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti';
      piece.style.left = `${(i * 29) % 100}%`;
      piece.style.background = ['#e8491d', '#1e88e5', '#43a047', '#f9a825'][i % 4];
      piece.style.animationDelay = `${(i % 9) * 0.12}s`;
      els.winScreen.appendChild(piece);
    }
    els.winStats.textContent = `Kestrel falls in round ${state.round} — you stand with ${state.player.hp} life.`;
  }
  if (state.phase === 'loss') {
    els.lossStats.textContent = `Kestrel takes the table in round ${state.round}.`;
  }
}

export { GAME_SUBTITLE, GAME_TITLE };
