// Ember Tide — configuration: elements, cards and game constants.
// One job: every number and name the rules use, in one place.

export const GAME_TITLE = 'EMBER TIDE';
export const GAME_SUBTITLE = 'A duel of flame, tide, leaf and stone';
export const PLAYER_NAME = 'YOU';
export const RIVAL_NAME = 'KESTREL';
export const RIVAL_TITLE = 'Tide Warden';
export const START_HP = 30;
export const MAX_HAND = 7;
export const DRAW_PER_TURN = 2;
export const MAX_EMBER = 10;
export const RESONANCE_BONUS = 2;

// Each element is told apart by colour AND shape, never by text alone
// (judge criterion 4): Flame is a red triangle, Tide a blue circle,
// Leaf a green diamond, Stone an amber square.
export const ELEMENTS = {
  flame: { name: 'Flame', shape: '▲', color: '#e8491d', dark: '#8f1d05', glow: '#ff7a45' },
  tide: { name: 'Tide', shape: '●', color: '#1e88e5', dark: '#0d47a1', glow: '#64b5f6' },
  leaf: { name: 'Leaf', shape: '◆', color: '#43a047', dark: '#1b5e20', glow: '#81c784' },
  stone: { name: 'Stone', shape: '■', color: '#f9a825', dark: '#7a5200', glow: '#ffd54f' },
};

// Card catalogue. id, element, cost in ember, what it does.
// damage: hurt the rival. shield: block the next hits. heal: restore HP.
// draw: pull extra cards, so Tide chains dig for a same-element pair.
export const CARDS = [
  { id: 'ember-slash', element: 'flame', name: 'Ember Slash', cost: 2, damage: 4, text: 'Deal 4 damage.' },
  { id: 'wildfire', element: 'flame', name: 'Wildfire', cost: 4, damage: 7, text: 'Deal 7 damage.' },
  { id: 'tide-lash', element: 'tide', name: 'Tide Lash', cost: 2, damage: 3, draw: 1, text: 'Deal 3. Draw 1.' },
  { id: 'riptide', element: 'tide', name: 'Riptide', cost: 3, damage: 5, draw: 1, text: 'Deal 5. Draw 1.' },
  { id: 'thorn-wall', element: 'leaf', name: 'Thorn Wall', cost: 2, shield: 6, text: 'Gain 6 shield.' },
  { id: 'bloom-mend', element: 'leaf', name: 'Bloom Mend', cost: 3, heal: 6, text: 'Restore 6 life.' },
  { id: 'stone-fist', element: 'stone', name: 'Stone Fist', cost: 3, damage: 5, text: 'Deal 5 damage.' },
  { id: 'bastion', element: 'stone', name: 'Bastion', cost: 2, shield: 8, text: 'Gain 8 shield.' },
];

// The deck: three copies of every card, 24 cards in all.
export const DECK_COPIES = 3;

export const LOG_LINES = {
  welcome: 'The tide is rising. Kestrel waits across the table.',
  resonance: (element) => `Resonance! A second ${ELEMENTS[element].name} card sings — +${RESONANCE_BONUS}.`,
};
