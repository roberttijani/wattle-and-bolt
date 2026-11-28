// Procedural close-call sparkle, corn pickup pop, comic caught brass sting, and victory fanfare.

export function createVictoryCaughtStings(audioEngine) {
  function playToneSequence(freqs, stepSec, waveType = 'triangle', peakGain = 0.16) {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const start = now + idx * stepSec;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = waveType;
      osc.frequency.setValueAtTime(f, start);
      amp.gain.setValueAtTime(0.001, start);
      amp.gain.linearRampToValueAtTime(peakGain, start + 0.015);
      amp.gain.exponentialRampToValueAtTime(0.001, start + stepSec * 1.65);
      osc.connect(amp);
      amp.connect(dest);
      osc.start(start);
      osc.stop(start + stepSec * 1.75);
    });
  }

  function playCloseCallSparkle(streak = 1) {
    const shift = 1 + (Math.min(5, streak) - 1) * 0.08;
    playToneSequence([523.25 * shift, 659.25 * shift, 783.99 * shift], 0.055, 'sine', 0.14);
  }

  function playPickupPop() {
    playToneSequence([493.88, 659.25], 0.045, 'sine', 0.12);
  }

  function playDecoyToss() {
    playToneSequence([290, 420], 0.04, 'triangle', 0.13);
  }

  function playCaughtSting() {
    playToneSequence([311.13, 293.66, 261.63, 196.0], 0.15, 'sawtooth', 0.13);
  }

  function playVictoryFanfare() {
    playToneSequence([392.0, 493.88, 587.33, 783.99, 987.77], 0.10, 'triangle', 0.17);
  }

  return {
    playCloseCallSparkle,
    playPickupPop,
    playDecoyToss,
    playCaughtSting,
    playVictoryFanfare,
  };
}
