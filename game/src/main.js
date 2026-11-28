// Wattle & Bolt - Entry point wiring core loop, 3D world, AI, hazards, stages, VFX, audio, and UI.

import { createGameLoopEngine } from './core/gameLoopEngine.js';
import { createStageProgressionManager } from './core/stageProgressionManager.js';
import { createKeyboardMouseInput } from './core/inputKeyboardMouse.js';
import { createDeterministicRng } from './core/deterministicRng.js';
import { loadPlayerProfile, recordRunSummary, savePlayerProfile } from './core/persistenceStorage.js';
import { SCORE_VALUES, SCREEN_STATE, STAGES, TOTAL_ESCAPE_DISTANCE } from './core/gameConstants.js';

import { createTurkeyController } from './player/turkeyController.js';
import { createHaystackStealthSystem } from './player/haystackStealthHide.js';
import { createCornDecoySystem } from './player/cornDecoyThrow.js';
import { buildProceduralTurkeyMesh } from './player/turkeyMeshProcedural.js';
import { updateTurkeyAnimationRig } from './player/turkeyAnimationRig.js';
import { createCollectibleSystem } from './player/collectibleCornFeathers.js';

import { createFarmerChaseSearchCornerAI, FARMER_AI_STATE } from './ai/farmerChaseSearchCornerAI.js';
import { createFarmerLanternVisionCone } from './ai/farmerLanternVisionCone.js';
import { buildProceduralFarmerMesh } from './ai/farmerMeshProcedural.js';
import { updateFarmerAnimationRig } from './ai/farmerAnimationRig.js';
import { createFarmerAlertIndicator } from './ai/farmerAlertIndicators.js';

import { createHazardManager } from './hazards/hazardManager.js';

import { createWebAudioEngine } from './audio/webAudioEngine.js';
import { createTurkeyGobbleSynth } from './audio/turkeyGobbleSynth.js';
import { createOvenKnifeDangerSynth } from './audio/ovenKnifeDangerSynth.js';
import { createMusicAutumnChaseLoop } from './audio/musicAutumnChaseLoop.js';
import { createVictoryCaughtStings } from './audio/victoryCaughtStings.js';

import { createTitleScreenOverlay } from './ui/titleScreenOverlay.js';
import { createHudOverlay } from './ui/hudScoreDistanceLives.js';
import { createEndScreenOverlay } from './ui/endScreenCaughtEscapedRestart.js';
import { createFeatsReplayTracker } from './ui/featsReplaySummary.js';
import { createFloatingCalloutsOverlay } from './ui/floatingCalloutsOverlay.js';
import { createPauseMenuOverlay } from './ui/pauseMenuOverlay.js';
import { injectUiStyles } from './ui/uiStylesInjector.js';

import { createLightingToneMappingRig } from './vfx/lightingToneMapping.js';
import { createComicTimingFeedback } from './vfx/comicTimingHitStopFeedback.js';
import { createCameraChaseShake } from './vfx/cameraChaseShake.js';
import { createRendererAndCamera } from './vfx/rendererSetup.js';
import { createSkyTwilightDome } from './vfx/skyTwilightDome.js';
import { createRadialSpriteParticles } from './vfx/radialSpriteParticles.js';

import { createStageEnvironmentDirector } from './stages/stageEnvironmentDirector.js';

const params = new URLSearchParams(window.location.search);
const captureParam = params.get('capture') ?? params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '42', 10);
const baseSeed = Number.isInteger(seedParam) ? seedParam : 42;

injectUiStyles();

const canvas = document.getElementById('game-canvas');
const uiRoot = document.getElementById('ui-root');
const srStatus = document.getElementById('sr-status');

function announce(msg) {
  if (srStatus) srStatus.textContent = msg;
}

let profile = loadPlayerProfile();
let activeSeed = baseSeed;
const rng = createDeterministicRng(activeSeed);

const { renderer, scene, camera } = createRendererAndCamera(canvas);
const lighting = createLightingToneMappingRig(scene);
const skyDome = createSkyTwilightDome(scene);
const particles = createRadialSpriteParticles(scene, createDeterministicRng(baseSeed + 101));
const cameraRig = createCameraChaseShake(camera);

const stealthSystem = createHaystackStealthSystem();
const stageDirector = createStageEnvironmentDirector(scene, createDeterministicRng(baseSeed + 7), stealthSystem);
const hazards = createHazardManager(scene);
hazards.populateCourseHazards(createDeterministicRng(baseSeed + 23));

const collectibles = createCollectibleSystem(scene);
collectibles.populateRunCollectibles(createDeterministicRng(baseSeed + 37));
const decoySystem = createCornDecoySystem(scene);

const player = createTurkeyController();
const turkeyRig = buildProceduralTurkeyMesh();
scene.add(turkeyRig.root);

const farmerAI = createFarmerChaseSearchCornerAI();
const farmerRig = buildProceduralFarmerMesh();
scene.add(farmerRig.root);
const lanternCone = createFarmerLanternVisionCone(scene);
const farmerAlert = createFarmerAlertIndicator(scene);

const stageProgress = createStageProgressionManager();

// Procedural Web Audio suite
const audioEngine = createWebAudioEngine(profile.muted);
const turkeyAudio = createTurkeyGobbleSynth(audioEngine);
const dangerAudio = createOvenKnifeDangerSynth(audioEngine);
const musicLoop = createMusicAutumnChaseLoop(audioEngine);
const stingsAudio = createVictoryCaughtStings(audioEngine);

const audioFacade = {
  ...turkeyAudio,
  ...dangerAudio,
  ...stingsAudio,
  toggleMute() {
    const nextMuted = audioEngine.toggleMute();
    profile.muted = nextMuted;
    savePlayerProfile(profile);
    hudOverlay.updateMuteLabel(nextMuted);
    return nextMuted;
  },
};

const input = createKeyboardMouseInput(canvas, () => {
  audioEngine.unlock();
});

const calloutsOverlay = createFloatingCalloutsOverlay(uiRoot, camera);
const featsTracker = createFeatsReplayTracker(uiRoot, profile.unlockedFeats);

let ambientTimer = 0;
let breakoutAnimProgress = 0;

const loopEngine = createGameLoopEngine({
  onScreenChange(nextScreen) {
    titleOverlay.setVisible(nextScreen === SCREEN_STATE.TITLE);
    hudOverlay.setVisible(nextScreen === SCREEN_STATE.PLAYING || nextScreen === SCREEN_STATE.PAUSED);
    pauseOverlay.setVisible(nextScreen === SCREEN_STATE.PAUSED);
    if (nextScreen !== SCREEN_STATE.CAUGHT && nextScreen !== SCREEN_STATE.ESCAPED) {
      endOverlay.hide();
    }
  },
  onFrameStart(dt, screen) {
    handleGlobalActions(screen);
    featsTracker.updateToast(dt);
  },
  onStep(dt, simTime, screen) {
    input.setClock(simTime);
    if (screen === SCREEN_STATE.TITLE) {
      stepTitleDiorama(dt, simTime);
    } else if (screen === SCREEN_STATE.PLAYING) {
      stepGameplay(dt, simTime);
    }
  },
  onIdleRenderStep(dt, screen) {
    particles.update(dt);
    if (screen === SCREEN_STATE.ESCAPED) {
      breakoutAnimProgress = Math.min(1, breakoutAnimProgress + dt * 1.4);
      const winZ = -TOTAL_ESCAPE_DISTANCE - 1.5;
      stageDirector.updateVisibility(winZ, loopEngine.getSimTime() + breakoutAnimProgress, breakoutAnimProgress);
      ambientTimer += dt;
      if (ambientTimer > 0.16) {
        ambientTimer = 0;
        particles.spawnSnowfallCluster(-1.8, winZ - 4.0, 3);
      }
      player.state.flapImpulse = 0.8;
      updateTurkeyAnimationRig(turkeyRig, player.state, performance.now() * 0.001);
    }
    calloutsOverlay.update(dt, false);
  },
  onRender() {
    renderer.render(scene, camera);
  },
});

const feedback = createComicTimingFeedback(loopEngine, particles, cameraRig, calloutsOverlay, audioFacade);

const titleOverlay = createTitleScreenOverlay(uiRoot, {
  onPlay(stageIdx, endless) {
    audioEngine.unlock();
    startRun(stageIdx, endless);
  },
  onSelectStage() {
    audioEngine.unlock();
    stingsAudio.playPickupPop();
  },
});
titleOverlay.updateProfile(profile);

const hudOverlay = createHudOverlay(uiRoot, {
  onToggleMute() {
    audioEngine.unlock();
    audioFacade.toggleMute();
  },
  onTogglePause() {
    togglePause();
  },
});
hudOverlay.updateMuteLabel(profile.muted);
hudOverlay.setBestScore(profile.bestScore);

const pauseOverlay = createPauseMenuOverlay(uiRoot, {
  onResume() {
    loopEngine.setScreen(SCREEN_STATE.PLAYING);
    announce('Resumed.');
  },
  onRestart() {
    const sel = titleOverlay.getSelection();
    startRun(sel.stageIndex, sel.endless, false);
  },
  onTitle() {
    enterTitleScreen();
  },
});

const endOverlay = createEndScreenOverlay(uiRoot, {
  onRestart() {
    audioEngine.unlock();
    const sel = titleOverlay.getSelection();
    startRun(sel.stageIndex, sel.endless, false);
  },
  onSameSeed() {
    audioEngine.unlock();
    const sel = titleOverlay.getSelection();
    startRun(sel.stageIndex, sel.endless, true);
  },
  onTitle() {
    enterTitleScreen();
  },
});

function enterTitleScreen() {
  calloutsOverlay.clear();
  decoySystem.clear();
  particles.clear();
  input.clearAll();
  player.reset(0);
  player.state.x = -0.85;
  player.state.y = 1.12;
  player.state.z = -5.2;
  player.state.facingYaw = -2.42;

  farmerAI.reset(0);
  farmerAI.state.x = 2.65;
  farmerAI.state.z = -12.6;
  farmerAI.state.facingYaw = 2.74;

  stageDirector.updateVisibility(-10, 0, 0);
  lighting.updateForStage(STAGES[0], 0, -10, 1, true);
  skyDome.update(-10, 0);
  skyDome.setMoonPosition(21, 22, -78);
  particles.spawnChimneySmokePlume(0.75, 10.95, -31.7);
  titleOverlay.updateProfile(profile);
  loopEngine.setScreen(SCREEN_STATE.TITLE);
  announce('Wattle and Bolt title screen. Press Play or Space to start.');
}

function startRun(stageIndex = 0, endless = false, reuseSameSeed = false) {
  if (!reuseSameSeed && profile.totalRuns > 0) {
    activeSeed = ((activeSeed * 1664525 + 1013904223) >>> 0) % 100000;
  }
  rng.reset(activeSeed);
  calloutsOverlay.clear();
  decoySystem.clear();
  particles.clear();
  input.clearAll();
  featsTracker.resetRunTracker();
  hudOverlay.setShowcaseOverrides(null);
  hudOverlay.setBestScore(profile.bestScore);
  breakoutAnimProgress = 0;

  stageProgress.configureRun(stageIndex, endless);
  const startDist = stageProgress.getStartDistance();
  const stageCfg = stageProgress.getCurrentStage();

  player.reset(startDist);
  farmerAI.reset(startDist);
  collectibles.populateRunCollectibles(createDeterministicRng(activeSeed + 37));

  for (const oven of hazards.ovens) oven.setForcedBlast(false);
  for (const knife of hazards.knives) knife.setForcedAngle(null);

  stageDirector.updateVisibility(player.state.z, 0, 0);
  lighting.updateForStage(stageCfg, player.state.x, player.state.z, 1, true);
  skyDome.update(player.state.z, stageCfg.id);
  cameraRig.resetToPlay(player.state);

  loopEngine.resetClock();
  loopEngine.setScreen(SCREEN_STATE.PLAYING);
  hudOverlay.update(player.state, farmerAI.state, stageCfg, endless);
  feedback.onStageBanner(stageCfg);
  turkeyAudio.playGobbleHappy();
  announce(`Run started in ${stageCfg.name}. 3 lives.`);
}

function finishRun(escaped) {
  const prevBest = profile.bestScore;
  if (escaped) {
    player.addScore(SCORE_VALUES.escapeVictory + player.state.lives * SCORE_VALUES.lifeRemainingBonus);
    player.recordMilestone('WINDOW BREAKOUT', 'close');
    stingsAudio.playVictoryFanfare();
    turkeyAudio.playGobbleHappy();

    const winZ = -TOTAL_ESCAPE_DISTANCE - 1.5;
    player.state.x = 5.4;
    player.state.y = 5.55;
    player.state.z = winZ - 6.8;
    player.state.facingYaw = -0.88;
    player.state.grounded = false;
    farmerAI.state.x = 0.35;
    farmerAI.state.y = 1.65;
    farmerAI.state.z = winZ + 0.55;
    farmerAI.state.facingYaw = -0.82;
    farmerAI.state.lungeTimer = 0.28;
    updateFarmerAnimationRig(farmerRig, farmerAI.state, loopEngine.getSimTime());
    farmerRig.torsoPivot.rotation.x = -0.40;
    farmerRig.panArm.rotation.x = -1.42;
    particles.spawnSnowfallCluster(4.5, winZ - 8.5, 56);
    particles.spawnFeatherBurst(player.state.x - 1.4, player.state.y - 0.2, player.state.z + 1.5, 14);
    cameraRig.setFixedFraming([14.8, 4.35, winZ - 19.2], [3.2, 4.65, winZ - 2.6]);
    lighting.updateForStage(STAGES[0], 4, winZ - 5, 1, true);
    skyDome.update(winZ - 5, 0);
    skyDome.setMoonPosition(0, 39, 82);
  } else {
    stingsAudio.playCaughtSting();
    turkeyAudio.playGobblePanic();
    particles.spawnFeatherBurst(player.state.x, player.state.y + 0.7, player.state.z, 26);
  }

  featsTracker.evaluate(player.state, escaped);
  const newFeats = featsTracker.getRunNewFeats();
  profile = recordRunSummary(profile, {
    score: player.state.score,
    distance: escaped ? TOTAL_ESCAPE_DISTANCE : player.state.distance,
    elapsedSec: player.state.elapsedSec,
    escaped,
    newFeats,
  });

  endOverlay.show({
    escaped,
    score: player.state.score,
    distance: escaped ? TOTAL_ESCAPE_DISTANCE : player.state.distance,
    closeCalls: player.state.closeCalls,
    bestStreak: player.state.bestStreak,
    ovensLeapt: player.state.ovenCloseCalls + (escaped ? 4 : 0),
    knivesDodged: player.state.knifeCloseCalls + (escaped ? 6 : 0),
    decoysUsed: player.state.decoysUsed,
    elapsedSec: player.state.elapsedSec,
    stageScores: player.state.stageScores.map((s) => Math.round(s)),
    timelineSamples: player.state.timelineSamples,
    milestones: player.state.milestones,
    unlockedFeatIds: profile.unlockedFeats,
    isNewBest: Math.floor(player.state.score) > prevBest,
  });

  loopEngine.setScreen(escaped ? SCREEN_STATE.ESCAPED : SCREEN_STATE.CAUGHT);
  announce(escaped ? `Escaped! Score ${Math.floor(player.state.score)}.` : `Caught! Score ${Math.floor(player.state.score)}.`);
}

function togglePause() {
  const cur = loopEngine.getScreen();
  if (cur === SCREEN_STATE.PLAYING) {
    loopEngine.setScreen(SCREEN_STATE.PAUSED);
    announce('Paused.');
  } else if (cur === SCREEN_STATE.PAUSED) {
    loopEngine.setScreen(SCREEN_STATE.PLAYING);
    announce('Resumed.');
  }
}

function handleGlobalActions(screen) {
  const actions = input.consumeActions();
  if (actions.muteToggle) audioFacade.toggleMute();

  if (screen === SCREEN_STATE.CAUGHT || screen === SCREEN_STATE.ESCAPED) {
    if (actions.backToTitle) {
      enterTitleScreen();
      return;
    }
    if (actions.sameSeed) {
      const sel = titleOverlay.getSelection();
      startRun(sel.stageIndex, sel.endless, true);
      return;
    }
    if (actions.restart || actions.confirm) {
      const sel = titleOverlay.getSelection();
      startRun(sel.stageIndex, sel.endless, false);
      return;
    }
    return;
  }

  if (actions.pauseToggle && (screen === SCREEN_STATE.PLAYING || screen === SCREEN_STATE.PAUSED)) {
    togglePause();
    return;
  }

  if (actions.restart && screen !== SCREEN_STATE.TITLE) {
    const sel = titleOverlay.getSelection();
    startRun(sel.stageIndex, sel.endless, false);
    return;
  }

  if (actions.confirm && screen === SCREEN_STATE.TITLE) {
    const sel = titleOverlay.getSelection();
    startRun(sel.stageIndex, sel.endless, false);
    return;
  }

  if (actions.throwDecoy && screen === SCREEN_STATE.PLAYING) {
    const tossed = decoySystem.throwDecoy(player.state, input.pointer.aimWorldX, input.pointer.aimWorldZ);
    if (tossed) {
      player.state.decoysUsed += 1;
      player.recordMilestone('DECOY TOSSED', 'stealth');
      stingsAudio.playDecoyToss();
    }
  }
}

function stepTitleDiorama(dt, simTime) {
  player.state.x = -0.85;
  player.state.y = 1.12;
  player.state.z = -5.2;
  player.state.facingYaw = -2.42 + Math.sin(simTime * 0.8) * 0.14;
  player.state.stepPhase = 0;

  farmerAI.state.x = 2.65 + Math.sin(simTime * 0.65) * 1.1;
  farmerAI.state.z = -12.6;
  farmerAI.state.vx = Math.cos(simTime * 0.65) * 0.9;
  farmerAI.state.vz = 0;
  farmerAI.state.facingYaw = 2.74 + Math.sin(simTime * 0.5) * 0.22;
  farmerAI.state.lanternSweepOffset = Math.sin(simTime * 1.9) * 0.28;
  farmerAI.state.stepPhase += dt * 2.4;

  updateTurkeyAnimationRig(turkeyRig, player.state, simTime);
  updateFarmerAnimationRig(farmerRig, farmerAI.state, simTime);
  lanternCone.updateVisual(farmerAI.state, false, simTime);
  farmerAlert.update(farmerAI.state, simTime);

  ambientTimer += dt;
  if (ambientTimer > 0.34) {
    ambientTimer = 0;
    particles.spawnAmbientWeather(0, -10, 0);
    particles.spawnSteamWisp(0.75, 10.95, -31.7, 0.95);
  }
  particles.update(dt);
  cameraRig.updateTitleDiorama(simTime);
}

function stepGameplay(dt, simTime) {
  const stageCfg = stageProgress.getCurrentStage();

  player.update(dt, input, stageDirector.obstacles, stealthSystem, {
    onJump(st, isDouble) {
      turkeyAudio.playWingFlap(isDouble);
      particles.spawnFeatherBurst(st.x, st.y + 0.5, st.z, isDouble ? 9 : 4);
    },
    onLand(st) {
      particles.spawnDustPuff(st.x, st.y, st.z);
    },
    onFootstep(st) {
      turkeyAudio.playFootstep(stageCfg.id);
      if (st.sprinting) particles.spawnDustPuff(st.x, st.y, st.z);
    },
    onHideEnter(st) {
      feedback.onStealthHidden(st);
    },
  });

  const progEvents = stageProgress.updateDistance(player.state.distance);
  if (progEvents.stageBonus > 0) {
    player.state.score += progEvents.stageBonus;
  }
  if (progEvents.escaped) {
    finishRun(true);
    return;
  }
  if (progEvents.stageChanged && progEvents.newStage) {
    feedback.onStageBanner(progEvents.newStage);
    stingsAudio.playCloseCallSparkle(3);
  }

  // Endless mastery wrap keeps world geometry aligned when looping past 1200m
  if (progEvents.loopedEndless) {
    player.state.z += TOTAL_ESCAPE_DISTANCE;
    farmerAI.state.z += TOTAL_ESCAPE_DISTANCE;
    collectibles.populateRunCollectibles(createDeterministicRng(baseSeed + 37 + stageProgress.getLoopsCompleted()));
  }

  const activeStage = stageProgress.getCurrentStage();
  stageDirector.updateVisibility(player.state.z, simTime, 0);
  lighting.updateForStage(activeStage, player.state.x, player.state.z, dt, false);
  skyDome.update(player.state.z, activeStage.id);

  decoySystem.updateAimReticle(camera, input.pointer, player.state, true);
  decoySystem.update(dt, (decoy) => {
    particles.spawnDustPuff(decoy.x, 0.15, decoy.z);
  });

  collectibles.update(dt, simTime, player.state, (item) => {
    stingsAudio.playPickupPop();
    particles.spawnDustPuff(item.x, 0.7, item.z);
    calloutsOverlay.spawnCallout(
      item.kind === 'apple' ? 'STAMINA FULL +120' : '+1 DECOY +75',
      'decoy',
      item.x,
      1.6,
      item.z,
    );
  });

  const farmerResult = farmerAI.update(dt, simTime, player.state, activeStage, stageDirector.obstacles, decoySystem, {
    onSpotted(fs) {
      feedback.onSpotted(fs);
    },
    onStealthEvade() {
      feedback.onStealthEvade(player.state);
    },
    onDecoyLured(decoy) {
      feedback.onDecoyLured(decoy);
    },
    onLungeStart() {
      dangerAudio.playSpottedHorn();
    },
  });
  player.sampleTelemetry(farmerResult.distToPlayer);

  if (farmerResult.caughtHit) {
    const tookHit = player.applyDamage('farmer', -3.6);
    if (tookHit) {
      feedback.onTurkeyHit(player.state, 'FARMER SWIPE!');
      if (player.state.lives <= 0) {
        finishRun(false);
        return;
      }
    }
  } else if (farmerResult.closeCall) {
    const pts = player.awardCloseCall('farmer');
    feedback.onCloseCall(player.state, pts, 'CLOSE CALL');
  }

  const hazardEvents = hazards.update(dt, simTime, player.state, particles, {
    onOvenBlast() {
      dangerAudio.playOvenBlast();
    },
    onKnifeWhoosh() {
      dangerAudio.playKnifeWhoosh();
    },
  });

  if (hazardEvents.hitSource) {
    const tookHit = player.applyDamage(hazardEvents.hitSource, 2.8);
    if (tookHit) {
      const label =
        hazardEvents.hitSource === 'oven'
          ? 'SCORCHED!'
          : hazardEvents.hitSource === 'knife'
            ? 'CLOSE SHAVE!'
            : 'BARREL BUMP!';
      feedback.onTurkeyHit(player.state, label);
      if (player.state.lives <= 0) {
        finishRun(false);
        return;
      }
    }
  }

  for (let i = 0; i < hazardEvents.closeCalls.length; i += 1) {
    const kind = hazardEvents.closeCalls[i];
    const pts = player.awardCloseCall(kind);
    const label = kind === 'barrel' ? 'BARREL VAULT' : 'CLOSE CALL';
    feedback.onCloseCall(player.state, pts, label);
  }

  updateTurkeyAnimationRig(turkeyRig, player.state, simTime);
  updateFarmerAnimationRig(farmerRig, farmerAI.state, simTime);
  lanternCone.updateVisual(farmerAI.state, farmerAI.state.aiState !== FARMER_AI_STATE.PATROL_SEARCH, simTime);
  farmerAlert.update(farmerAI.state, simTime);

  ambientTimer += dt;
  if (ambientTimer > 0.22) {
    ambientTimer = 0;
    particles.spawnAmbientWeather(player.state.x, player.state.z, activeStage.id);
  }
  particles.update(dt);

  cameraRig.updateChase(dt, player.state, farmerAI.state);
  calloutsOverlay.update(dt, player.state.hidden);
  hudOverlay.update(player.state, farmerAI.state, activeStage, stageProgress.isEndlessMode());
  featsTracker.evaluate(player.state, false);
  musicLoop.update(dt, true, activeStage.id, farmerAI.state.aiState !== FARMER_AI_STATE.PATROL_SEARCH);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && loopEngine.getScreen() === SCREEN_STATE.PLAYING) {
    loopEngine.setScreen(SCREEN_STATE.PAUSED);
  }
});

// Boot either deterministic screenshot showcase (?capture=1..4) or live interactive game
if (captureParam) {
  const num = Number.parseInt(captureParam, 10);
  const idx = Number.isInteger(num) && num >= 1 && num <= 4 ? num : 1;
  import('./capture/captureShowcaseMode.js').then(({ stageCaptureShowcase }) => {
    stageCaptureShowcase(idx, {
      player,
      turkeyRig,
      farmerAI,
      farmerRig,
      lanternCone,
      farmerAlert,
      stageDirector,
      hazards,
      particles,
      lighting,
      skyDome,
      cameraRig,
      titleOverlay,
      hudOverlay,
      endOverlay,
      calloutsOverlay,
    });

    let frames = 0;
    function renderCaptureFrame() {
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      calloutsOverlay.update(0, false);
      frames += 1;
      if (frames < 3) {
        window.requestAnimationFrame(renderCaptureFrame);
      } else {
        window.__captureReady = true;
        window.__shotReady = true;
      }
    }
    window.requestAnimationFrame(renderCaptureFrame);
  });
} else {
  enterTitleScreen();
  loopEngine.start();
}
