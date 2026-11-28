// Procedural plucked autumn banjo and bass pulse loop scaling tempo with stage intensity.

export function createMusicAutumnChaseLoop(audioEngine) {
  const melodyScale = [220, 261.63, 293.66, 329.63, 392.0, 440.0, 329.63, 293.66];
  const bassNotes = [110, 110, 146.83, 130.81];
  let stepIndex = 0;
  let beatTimer = 0;

  function triggerPluck(freq, isBass) {
    const bus = audioEngine.getContextAndDest();
    if (!bus) return;
    const { ctx, dest } = bus;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    osc.type = isBass ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isBass ? 420 : 1650, now);
    filter.frequency.exponentialRampToValueAtTime(isBass ? 140 : 480, now + 0.14);

    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(isBass ? 0.11 : 0.055, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.001, now + (isBass ? 0.22 : 0.15));

    osc.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function update(dt, isPlaying, stageId, isChased) {
    if (!isPlaying) return;
    const bpm = 114 + stageId * 12 + (isChased ? 18 : 0);
    const stepInterval = 60 / bpm / 2;
    beatTimer += dt;
    if (beatTimer >= stepInterval) {
      beatTimer -= stepInterval;
      if (stepIndex % 2 === 0) {
        triggerPluck(bassNotes[(stepIndex / 2) % bassNotes.length], true);
      }
      if (isChased || stepIndex % 2 === 1) {
        const note = melodyScale[stepIndex % melodyScale.length] * (stageId === 3 ? 1.122 : 1.0);
        triggerPluck(note, false);
      }
      stepIndex += 1;
    }
  }

  return { update };
}
