// Procedural turkey gobble FM synthesizer, wing-flap whoosh, hay rustle, and footsteps.

export function createTurkeyGobbleSynth(audioEngine) {
  function playGobble(baseFreq = 390, panic = false) {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const amp = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(panic ? baseFreq * 1.48 : baseFreq * 0.76, now + 0.24);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(panic ? 34 : 24, now);
    lfoGain.gain.setValueAtTime(panic ? 95 : 65, now);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(panic ? 1350 : 980, now);
    filter.Q.value = 3.2;

    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(0.24, now + 0.03);
    amp.gain.exponentialRampToValueAtTime(0.001, now + (panic ? 0.34 : 0.26));

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(filter);
    filter.connect(amp);
    amp.connect(dest);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.36);
    lfo.stop(now + 0.36);
  }

  function playWingFlap(isDouble = false) {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    const dur = 0.14;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isDouble ? 820 : 520, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + dur);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.22, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    src.start(now);
  }

  function playFootstep(stageId = 0) {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'triangle';
    const pitch = stageId === 3 ? 215 : stageId === 2 ? 155 : 120;
    osc.frequency.setValueAtTime(pitch + Math.random() * 30, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.045);

    amp.gain.setValueAtTime(0.08, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(amp);
    amp.connect(dest);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  function playHayRustle() {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    const dur = 0.22;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const amp = ctx.createGain();
    amp.gain.value = 0.14;
    src.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    src.start(now);
  }

  return {
    playGobbleHappy: () => playGobble(360, false),
    playGobblePanic: () => playGobble(470, true),
    playWingFlap,
    playFootstep,
    playHayRustle,
  };
}
