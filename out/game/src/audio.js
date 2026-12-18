// Ember Tide — sounds: tiny WebAudio tones, made here, no files.
// One job: the click, the deal, the hit and the win fanfare.

let ctx = null;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, seconds, type = 'sine', gain = 0.08, when = 0) {
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + when);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + seconds);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + seconds);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  deal() { tone(440, 0.07, 'sine', 0.05); tone(554, 0.07, 'sine', 0.05, 0.06); },
  play() { tone(523, 0.09, 'triangle', 0.08); tone(784, 0.12, 'triangle', 0.08, 0.07); },
  hit() { tone(180, 0.16, 'sawtooth', 0.09); tone(90, 0.2, 'square', 0.06, 0.02); },
  shield() { tone(392, 0.12, 'sine', 0.07); },
  heal() { tone(587, 0.12, 'sine', 0.06); tone(880, 0.16, 'sine', 0.06, 0.09); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.13)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'sine', 0.07, i * 0.16)); },
};
