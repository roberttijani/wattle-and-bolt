// Comic timing coordinator: close-call hit-stop, feather bursts, shake pulses, and floating callouts.

export function createComicTimingFeedback(loopEngine, particles, cameraRig, calloutsUi, audio) {
  function onCloseCall(playerState, points, label = 'CLOSE CALL') {
    loopEngine.triggerHitStop(0.045, 0.20, 0.62);
    particles.spawnFeatherBurst(playerState.x, playerState.y + 0.75, playerState.z, 12);
    cameraRig.addTrauma(0.32);
    calloutsUi.spawnCallout(`${label} +${points}`, 'closecall', playerState.x, playerState.y + 1.85, playerState.z);
    if (audio) audio.playCloseCallSparkle(playerState.streak);
  }

  function onTurkeyHit(playerState, sourceLabel) {
    loopEngine.triggerHitStop(0.065, 0.24, 0.52);
    particles.spawnFeatherBurst(playerState.x, playerState.y + 0.7, playerState.z, 20);
    cameraRig.addTrauma(0.75);
    calloutsUi.spawnCallout(sourceLabel || 'OUCH!', 'danger', playerState.x, playerState.y + 1.8, playerState.z);
    calloutsUi.flashDamageVignette();
    if (audio) audio.playGobblePanic();
  }

  function onStealthHidden(playerState) {
    particles.spawnDustPuff(playerState.x, playerState.y + 0.1, playerState.z);
    calloutsUi.spawnCallout('HIDDEN', 'stealth', playerState.x, playerState.y + 1.55, playerState.z);
    if (audio) audio.playHayRustle();
  }

  function onStealthEvade(playerState) {
    calloutsUi.spawnCallout('SLIPPED PAST +200', 'stealth', playerState.x, playerState.y + 1.9, playerState.z);
    if (audio) audio.playCloseCallSparkle(2);
  }

  function onDecoyLured(decoy) {
    calloutsUi.spawnCallout('DECOY LURED +180', 'decoy', decoy.x, 1.4, decoy.z);
    if (audio) audio.playGobbleHappy();
  }

  function onSpotted(farmerState) {
    cameraRig.addTrauma(0.22);
    calloutsUi.spawnCallout('! SPOTTED !', 'spotted', farmerState.x, 2.9, farmerState.z);
    if (audio) audio.playSpottedHorn();
  }

  function onStageBanner(stageConfig) {
    calloutsUi.showStageBanner(`STAGE ${stageConfig.number}: ${stageConfig.name.toUpperCase()}`);
  }

  return {
    onCloseCall,
    onTurkeyHit,
    onStealthHidden,
    onStealthEvade,
    onDecoyLured,
    onSpotted,
    onStageBanner,
  };
}
