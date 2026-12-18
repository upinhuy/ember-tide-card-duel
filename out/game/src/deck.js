// Ember Tide — deck: seeded random numbers, deck building, shuffle and draw.
// One job: the cards, in what order, and nothing else.

// mulberry32: a small deterministic generator, so a screenshot seed replays
// the same table every time.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeck(cardList, copies, rng) {
  const deck = [];
  for (const card of cardList) {
    for (let i = 0; i < copies; i++) deck.push(card.id);
  }
  // Fisher-Yates shuffle.
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function drawCards(deck, discard, hand, count, maxHand) {
  const drawn = [];
  for (let n = 0; n < count; n++) {
    if (hand.length >= maxHand) break;
    if (deck.length === 0) {
      if (discard.length === 0) break;
      deck.push(...discard.splice(0));
      // Reshuffle the discard pile back in with fresh entropy.
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
    }
    drawn.push(deck.pop());
  }
  hand.push(...drawn);
  return drawn;
}
