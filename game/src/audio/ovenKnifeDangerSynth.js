// Procedural danger audio synthesizer: 450F oven roar, carving knife metallic sweep, and Farmer alert.

export function createOvenKnifeDangerSynth(audioEngine) {
  function playOvenBlast() {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    const dur = 0.65;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(640, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(140, now + dur);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(0.28, now + 0.08);
    amp.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    src.start(now);
  }

  function playKnifeWhoosh() {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;

    const ring = ctx.createOscillator();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(2200, now);
    ring.frequency.exponentialRampToValueAtTime(1280, now + 0.16);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(0.11, now + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    ring.connect(amp);
    amp.connect(dest);
    ring.start(now);
    ring.stop(now + 0.19);
  }

  function playSpottedHorn() {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    const notes = [330, 440];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 1100;
      amp.gain.setValueAtTime(0.001, now + idx * 0.07);
      amp.gain.linearRampToValueAtTime(0.16, now + idx * 0.07 + 0.015);
      amp.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.18);
      osc.connect(filt);
      filt.connect(amp);
      amp.connect(dest);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.19);
    });
  }

  return {
    playOvenBlast,
    playKnifeWhoosh,
    playSpottedHorn,
  };
}
