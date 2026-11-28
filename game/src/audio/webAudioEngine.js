// Offline Web Audio API engine with safe first-gesture unlock, dynamics compressor, and mute toggle.

export function createWebAudioEngine(initialMuted = false) {
  let ctx = null;
  let masterGain = null;
  let muted = Boolean(initialMuted);

  function unlock() {
    if (muted) return false;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!ctx) {
        ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.ratio.value = 6;
        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0 : 0.72;
        masterGain.connect(compressor);
        compressor.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.03);
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function getContextAndDest() {
    if (muted || !ctx || !masterGain || ctx.state !== 'running') return null;
    return { ctx, dest: masterGain };
  }

  return {
    unlock,
    setMuted,
    toggleMute,
    isMuted: () => muted,
    getContextAndDest,
  };
}
