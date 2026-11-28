// Deterministic ?capture=1..4 showcase mode rendering all 4 Vintage Almanac 3D shots cleanly.

import { STAGES, TOTAL_ESCAPE_DISTANCE } from '../core/gameConstants.js';
import { FARMER_AI_STATE } from '../ai/farmerChaseSearchCornerAI.js';
import { updateTurkeyAnimationRig } from '../player/turkeyAnimationRig.js';
import { updateFarmerAnimationRig } from '../ai/farmerAnimationRig.js';

export function stageCaptureShowcase(captureIndex, ctx) {
  const {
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
  } = ctx;

  particles.clear();
  calloutsOverlay.clear();
  titleOverlay.setVisible(false);
  hudOverlay.setVisible(false);
  hudOverlay.setShowcaseOverrides(null);
  endOverlay.hide();

  if (captureIndex === 1) {
    // Shot 1: Golden-dusk Title Screen - Vintage Almanac Route Board left, open 3D hero Turkey + Farmhouse + Farmer right!
    player.reset(0);
    player.state.x = -0.65;
    player.state.y = 1.12;
    player.state.z = -5.2;
    player.state.facingYaw = -2.42;
    player.state.flapImpulse = 0.45;

    farmerAI.reset(0);
    farmerAI.state.x = 2.75;
    farmerAI.state.z = -12.6;
    farmerAI.state.facingYaw = 2.74;
    farmerAI.state.lanternSweepOffset = -0.20;
    farmerAI.state.aiState = FARMER_AI_STATE.PATROL_SEARCH;
    farmerAI.state.stepPhase = 1.1;

    stageDirector.updateVisibility(-10, 1.5, 0);
    lighting.updateForStage(STAGES[0], 0, -10, 1, true);
    lighting.keyLight.intensity = 1.85;
    lighting.rimLight.intensity = 1.38;
    lighting.turkeyRimLight.position.set(0.1, 2.4, -3.2);
    lighting.turkeyRimLight.intensity = 11.5;
    skyDome.update(-10, 0);
    skyDome.setMoonPosition(21, 22, -78);

    updateTurkeyAnimationRig(turkeyRig, player.state, 1.2);
    updateFarmerAnimationRig(farmerRig, farmerAI.state, 1.2);
    lanternCone.updateVisual(farmerAI.state, false, 1.2);
    farmerAlert.update(farmerAI.state, 1.2);

    particles.spawnChimneySmokePlume(0.75, 10.95, -31.7);
    for (let i = 0; i < 8; i += 1) {
      particles.spawnAmbientWeather(0.4, -10, 0);
    }
    particles.update(0.18);

    cameraRig.setFixedFraming([1.75, 2.48, -0.15], [-1.15, 1.72, -7.2]);
    titleOverlay.setVisible(true);
    return;
  }

  if (captureIndex === 2) {
    // Shot 2: Stage 2 Golden-Dusk Cornfield + Almanac HUD + Goals Clipboard + Barnaby Dialogue + Bottom Gauges!
    player.reset(420);
    player.state.x = 1.85;
    player.state.y = 0.14;
    player.state.z = -419.8;
    player.state.vx = 4.2;
    player.state.vz = -10.8;
    player.state.facingYaw = -0.38;
    player.state.sprinting = true;
    player.state.stamina = 76;
    player.state.score = 1840;
    player.state.lives = 3;
    player.state.decoys = 3;
    player.state.streak = 2;
    player.state.pickupsCollected = 4;
    player.state.stepPhase = 2.1;

    // Position Farmer cleanly in center-left aisle so he stays clear of both the Goals Clipboard and Barnaby's dialogue card
    farmerAI.reset(420);
    farmerAI.state.x = -0.95;
    farmerAI.state.z = -414.4;
    farmerAI.state.vx = 3.6;
    farmerAI.state.vz = -8.2;
    farmerAI.state.facingYaw = -0.56;
    farmerAI.state.lanternSweepOffset = -0.05;
    farmerAI.state.aiState = FARMER_AI_STATE.DIRECT_CHASE;

    stageDirector.updateVisibility(-420, 2.5, 0);
    lighting.updateForStage(STAGES[1], 0, -420, 1, true);
    lighting.keyLight.intensity = 1.75;
    lighting.turkeyRimLight.position.set(2.2, 2.3, -417.6);
    lighting.turkeyRimLight.intensity = 11.5;
    skyDome.update(-420, 1);
    skyDome.setMoonPosition(17, 13.0, -80);

    updateTurkeyAnimationRig(turkeyRig, player.state, 2.5);
    updateFarmerAnimationRig(farmerRig, farmerAI.state, 2.5);
    lanternCone.updateVisual(farmerAI.state, true, 2.5);
    farmerAlert.update(farmerAI.state, 2.5);

    particles.spawnFeatherBurst(1.2, 0.72, -419.2, 8);
    for (let i = 0; i < 8; i += 1) {
      particles.spawnAmbientWeather(0, -424, 1);
    }
    particles.update(0.16);

    cameraRig.setFixedFraming([2.8, 4.9, -407.4], [0.25, 1.38, -424.5]);
    hudOverlay.setBestScore(6840);
    hudOverlay.setShowcaseOverrides({
      goals: [
        { text: 'Dodge Farmer Patrol', done: true },
        { text: 'Collect Golden Corn (4/6)', done: true },
        { text: 'Hide in Haystack', done: false },
        { text: 'Reach Barn Gate (600m)', done: false },
      ],
      dialogue: {
        speaker: 'BARNABY',
        quote: 'That lantern is getting close! Dive into the haystack!',
      },
    });
    hudOverlay.setVisible(true);
    hudOverlay.update(player.state, farmerAI.state, STAGES[1], false);
    calloutsOverlay.spawnCallout('HAYSTACK COVER', 'stealth', 3.9, 2.85, -426, true);
    return;
  }

  if (captureIndex === 3) {
    // Shot 3: Hearth Kitchen Climax - Slim Top Bar + Left Goals + Right Hazard Alert + Bottom Strip + 450F Oven + Carving Knife + CLOSE CALL! +150!
    const climaxZ = -996.5;
    player.reset(996);
    player.state.x = 0.45;
    player.state.y = 1.65;
    player.state.z = climaxZ;
    player.state.vx = 2.8;
    player.state.vz = -11.5;
    player.state.vy = 2.4;
    player.state.grounded = false;
    player.state.facingYaw = -0.52;
    player.state.squashY = 1.18;
    player.state.squashXZ = 0.88;
    player.state.flapImpulse = 1.25;
    player.state.stamina = 64;
    player.state.score = 4680;
    player.state.lives = 2;
    player.state.decoys = 2;
    player.state.streak = 3;

    farmerAI.reset(996);
    farmerAI.state.x = -3.65;
    farmerAI.state.z = climaxZ + 4.9;
    farmerAI.state.vx = 3.2;
    farmerAI.state.vz = -11.0;
    farmerAI.state.facingYaw = -0.52;
    farmerAI.state.aiState = FARMER_AI_STATE.CORNERING_FLANK;
    farmerAI.state.lungeTimer = 0.25;

    stageDirector.updateVisibility(climaxZ, 3.2, 0);
    lighting.updateForStage(STAGES[3], 0, climaxZ, 1, true);
    lighting.hemiLight.intensity = 1.38;
    lighting.keyLight.intensity = 1.95;
    lighting.turkeyRimLight.position.set(player.state.x + 1.5, player.state.y + 1.4, player.state.z + 2.0);
    lighting.turkeyRimLight.intensity = 20.0;
    skyDome.update(climaxZ, 3);

    for (const oven of hazards.ovens) {
      if (Math.abs(oven.z - -992) < 4) {
        oven.group.position.z = -998.5;
        oven.telegraph.position.z = -998.5;
        oven.setForcedBlast(true);
      }
    }
    for (const knife of hazards.knives) {
      if (Math.abs(knife.z - -1005) < 4) {
        knife.setForcedAngle(0.24);
      }
    }
    hazards.update(0.016, 3.2, player.state, particles, null);

    for (let i = 0; i < 24; i += 1) {
      particles.spawnOvenEmber(-6.6, 0.95, -998.5, 1);
    }
    particles.spawnFeatherBurst(player.state.x, player.state.y + 0.25, player.state.z, 16);
    particles.update(0.20);

    updateTurkeyAnimationRig(turkeyRig, player.state, 3.2);
    updateFarmerAnimationRig(farmerRig, farmerAI.state, 3.2);
    lanternCone.updateVisual(farmerAI.state, true, 3.2);
    farmerAlert.update(farmerAI.state, 3.2);

    cameraRig.setFixedFraming([5.55, 4.65, climaxZ + 12.6], [-1.05, 1.65, climaxZ - 3.6]);
    hudOverlay.setBestScore(6840);
    hudOverlay.setShowcaseOverrides({
      goals: [
        { text: 'Clear Lantern Barn', done: true },
        { text: 'Leap 450F Ovens', done: false },
        { text: 'Evade Carving Knife', done: false },
        { text: 'Break Out Window', done: false },
      ],
      hideDialogue: true,
    });
    hudOverlay.setVisible(true);
    hudOverlay.update(player.state, farmerAI.state, STAGES[3], false);
    calloutsOverlay.spawnCallout('CLOSE CALL! +150', 'closecall', player.state.x + 2.4, player.state.y + 2.15, player.state.z - 0.6, true);
    return;
  }

  // Shot 4: Two-Clipboard Editorial End Screen over bright golden-dusk snowy window breakout diorama!
  const winZ = -TOTAL_ESCAPE_DISTANCE - 1.5;
  player.reset(TOTAL_ESCAPE_DISTANCE);
  player.state.x = 5.4;
  player.state.y = 5.55;
  player.state.z = winZ - 6.8;
  player.state.vx = 6.2;
  player.state.vy = 3.8;
  player.state.vz = -5.4;
  player.state.facingYaw = -0.88;
  player.state.grounded = false;
  player.state.sprinting = true;
  player.state.flapImpulse = 1.5;

  farmerAI.reset(TOTAL_ESCAPE_DISTANCE);
  farmerAI.state.x = 0.35;
  farmerAI.state.y = 1.65;
  farmerAI.state.z = winZ + 0.55;
  farmerAI.state.facingYaw = -0.82;
  farmerAI.state.aiState = FARMER_AI_STATE.DIRECT_CHASE;
  farmerAI.state.lungeTimer = 0.28;

  stageDirector.updateVisibility(winZ, 4.0, 1.0);
  lighting.updateForStage(STAGES[0], 4, winZ - 5, 1, true);
  lighting.hemiLight.intensity = 1.32;
  lighting.keyLight.intensity = 1.85;
  lighting.turkeyRimLight.position.set(2.4, 5.2, winZ - 4.2);
  lighting.turkeyRimLight.intensity = 28.0;

  skyDome.update(winZ - 5, 0);
  skyDome.setMoonPosition(0, 39, 82);

  updateTurkeyAnimationRig(turkeyRig, player.state, 4.0);
  turkeyRig.bodyPivot.rotation.x = -0.32;
  turkeyRig.leftWing.rotation.z = 1.18;
  turkeyRig.rightWing.rotation.z = -1.18;
  turkeyRig.tailFanGroup.scale.set(1.22, 1.22, 1);

  updateFarmerAnimationRig(farmerRig, farmerAI.state, 4.0);
  farmerRig.torsoPivot.rotation.x = -0.40;
  farmerRig.panArm.rotation.x = -1.42;

  lanternCone.updateVisual(farmerAI.state, true, 4.0);
  farmerAlert.update(farmerAI.state, 4.0);
  farmerAlert.sprite.position.set(farmerAI.state.x + 0.15, farmerAI.state.y + 3.05, farmerAI.state.z - 0.3);

  particles.spawnSnowfallCluster(4.5, winZ - 8.5, 60);
  for (let i = 0; i < 6; i += 1) {
    const t = i / 5;
    particles.spawnFeatherBurst(
      1.2 + (player.state.x - 1.2) * t,
      3.4 + (player.state.y - 3.4) * t + Math.sin(t * Math.PI) * 0.5,
      winZ - 1.2 + (player.state.z - (winZ - 1.2)) * t,
      2,
    );
  }
  particles.update(0.14);

  // Center the soaring Turkey & glowing breakout window cleanly in the open middle lane between the two clipboards!
  cameraRig.setFixedFraming([14.8, 4.35, winZ - 19.2], [3.2, 4.65, winZ - 2.6]);

  endOverlay.show({
    escaped: true,
    grade: 'S',
    score: 6840,
    isNewBest: true,
    distance: TOTAL_ESCAPE_DISTANCE,
    closeCalls: 9,
    bestStreak: 5,
    ovensLeapt: 8,
    knivesDodged: 14,
    decoysUsed: 3,
    elapsedSec: 168,
    stageScores: [1180, 1520, 1790, 2350],
    unlockedFeatIds: [
      'first_escape',
      'ghost_gobbler',
      'blade_dancer',
      'oven_dodger',
      'corn_trickster',
      'close_call_ace',
      'high_roller',
    ],
    timelineSamples: [
      { dist: 0, speed: 0.42, danger: 0.25 },
      { dist: 120, speed: 0.65, danger: 0.48 },
      { dist: 240, speed: 0.35, danger: 0.72 },
      { dist: 360, speed: 0.74, danger: 0.36 },
      { dist: 480, speed: 0.80, danger: 0.68 },
      { dist: 600, speed: 0.72, danger: 0.54 },
      { dist: 740, speed: 0.86, danger: 0.78 },
      { dist: 880, speed: 0.79, danger: 0.65 },
      { dist: 990, speed: 0.94, danger: 0.90 },
      { dist: 1090, speed: 0.92, danger: 0.84 },
      { dist: 1200, speed: 0.98, danger: 0.32 },
    ],
    milestones: [
      { dist: 230, label: 'HAYSTACK HIDE', kind: 'stealth' },
      { dist: 480, label: 'DECOY TOSSED', kind: 'stealth' },
      { dist: 880, label: '450F OVEN LEAP', kind: 'close' },
      { dist: 1030, label: 'KNIFE CLOSE CALL', kind: 'danger' },
      { dist: 1185, label: 'WINDOW BREAKOUT', kind: 'close' },
    ],
    highlightText: 'Peak run: x5 Close Call streak in Hearth Kitchen, 8 ovens leapt, zero feathers singed!',
  });
}
