// Turkey player state, movement physics, damage/invulnerability, and live run telemetry recorder.

import { MAX_LIVES, PLAYER_TUNING, TOTAL_ESCAPE_DISTANCE } from '../core/gameConstants.js';
import { resolvePlayerWorldCollisions } from '../core/collisionHitboxFairness.js';
import { updateTurkeyJumpAndDash } from './turkeyDodgeJumpDash.js';

export function createTurkeyController() {
  const state = {
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    facingYaw: 0,
    grounded: true,
    coyoteTimer: 0,
    airFlapsRemaining: 1,
    sprinting: false,
    crouching: false,
    hidden: false,
    hiddenSpotId: null,
    stamina: PLAYER_TUNING.maxStamina,
    lives: MAX_LIVES,
    invulnTimer: 0,
    decoys: PLAYER_TUNING.startingDecoys,
    decoyCooldown: 0,
    distance: 0,
    maxDistance: 0,
    score: 0,
    streak: 1,
    bestStreak: 1,
    streakTimer: 0,
    closeCalls: 0,
    knifeCloseCalls: 0,
    ovenCloseCalls: 0,
    barrelVaults: 0,
    stealthEvades: 0,
    decoyTricks: 0,
    decoysUsed: 0,
    pickupsCollected: 0,
    ovenHitsTaken: 0,
    tookAnyDamage: false,
    elapsedSec: 0,
    squashY: 1,
    squashXZ: 1,
    stepPhase: 0,
    flapImpulse: 0,
    hitFlashTimer: 0,
    lastStepSoundPhase: 0,
    stageScores: [0, 0, 0, 0],
    timelineSamples: [],
    milestones: [],
    lastSampleDist: -50,
  };

  function addScore(points) {
    if (!points) return;
    state.score += points;
    const stageIdx = Math.max(0, Math.min(3, Math.floor(state.distance / 300)));
    state.stageScores[stageIdx] += points;
  }

  function recordMilestone(label, kind = 'event') {
    const dist = Math.max(0, Math.min(TOTAL_ESCAPE_DISTANCE, Math.round(state.distance)));
    if (state.milestones.length >= 8) return;
    if (state.milestones.some((m) => m.label === label && Math.abs(m.dist - dist) < 90)) return;
    state.milestones.push({ dist, label, kind });
  }

  function sampleTelemetry(farmerDist) {
    if (state.distance - state.lastSampleDist < 28 && state.timelineSamples.length > 0) return;
    state.lastSampleDist = state.distance;
    const speedNorm = Math.min(1, Math.hypot(state.vx, state.vz) / PLAYER_TUNING.sprintSpeed);
    const dangerNorm = Math.max(0.05, Math.min(1, 1 - (farmerDist - 2) / 22));
    state.timelineSamples.push({
      dist: Math.min(TOTAL_ESCAPE_DISTANCE, Math.round(state.distance)),
      speed: Number(speedNorm.toFixed(2)),
      danger: Number(dangerNorm.toFixed(2)),
    });
    if (state.timelineSamples.length > 52) {
      state.timelineSamples.shift();
    }
  }

  function reset(startDistance = 0) {
    state.x = 0;
    state.y = 0;
    state.z = -startDistance;
    state.vx = 0;
    state.vy = 0;
    state.vz = 0;
    state.facingYaw = 0;
    state.grounded = true;
    state.coyoteTimer = 0;
    state.airFlapsRemaining = 1;
    state.sprinting = false;
    state.crouching = false;
    state.hidden = false;
    state.hiddenSpotId = null;
    state.stamina = PLAYER_TUNING.maxStamina;
    state.lives = MAX_LIVES;
    state.invulnTimer = 0;
    state.decoys = PLAYER_TUNING.startingDecoys;
    state.decoyCooldown = 0;
    state.distance = startDistance;
    state.maxDistance = startDistance;
    state.score = 0;
    state.streak = 1;
    state.bestStreak = 1;
    state.streakTimer = 0;
    state.closeCalls = 0;
    state.knifeCloseCalls = 0;
    state.ovenCloseCalls = 0;
    state.barrelVaults = 0;
    state.stealthEvades = 0;
    state.decoyTricks = 0;
    state.decoysUsed = 0;
    state.pickupsCollected = 0;
    state.ovenHitsTaken = 0;
    state.tookAnyDamage = false;
    state.elapsedSec = 0;
    state.squashY = 1;
    state.squashXZ = 1;
    state.stepPhase = 0;
    state.flapImpulse = 0;
    state.hitFlashTimer = 0;
    state.lastStepSoundPhase = 0;
    state.stageScores = [0, 0, 0, 0];
    state.timelineSamples = [{ dist: Math.round(startDistance), speed: 0.45, danger: 0.32 }];
    state.milestones = [];
    state.lastSampleDist = startDistance;
  }

  function applyDamage(sourceType = 'hazard', knockZ = 2.6) {
    if (state.invulnTimer > 0 || state.lives <= 0) return false;
    state.lives = Math.max(0, state.lives - 1);
    state.invulnTimer = PLAYER_TUNING.invulnDuration;
    state.hitFlashTimer = 0.32;
    state.tookAnyDamage = true;
    state.streak = 1;
    state.streakTimer = 0;
    if (sourceType === 'oven') state.ovenHitsTaken += 1;
    state.vy = 6.2;
    state.grounded = false;
    state.vz = knockZ;
    state.squashY = 0.68;
    state.squashXZ = 1.32;
    recordMilestone(sourceType === 'oven' ? 'OVEN SCORCH' : sourceType === 'knife' ? 'KNIFE HIT' : 'FARMER HIT', 'danger');
    return true;
  }

  function awardCloseCall(kind = 'hazard') {
    state.closeCalls += 1;
    if (kind === 'knife') {
      state.knifeCloseCalls += 1;
      recordMilestone('KNIFE CLOSE CALL', 'close');
    } else if (kind === 'oven') {
      state.ovenCloseCalls += 1;
      recordMilestone('450F OVEN LEAP', 'close');
    } else if (kind === 'barrel') {
      state.barrelVaults += 1;
      recordMilestone('BARREL VAULT', 'close');
    }
    state.streak = Math.min(5, state.streak + 1);
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.streakTimer = 6.5;
    const points = 150 * state.streak;
    addScore(points);
    return points;
  }

  function update(dt, input, obstacles, stealthSystem, callbacks) {
    state.elapsedSec += dt;
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
    if (state.decoyCooldown > 0) state.decoyCooldown = Math.max(0, state.decoyCooldown - dt);
    if (state.hitFlashTimer > 0) state.hitFlashTimer = Math.max(0, state.hitFlashTimer - dt);
    if (state.flapImpulse > 0) state.flapImpulse = Math.max(0, state.flapImpulse - dt * 3.4);

    if (state.streakTimer > 0) {
      state.streakTimer = Math.max(0, state.streakTimer - dt);
      if (state.streakTimer === 0) state.streak = 1;
    }

    const move = input.getMoveAxes();
    const jumpDashEvents = updateTurkeyJumpAndDash(dt, state, input, move);

    const forwardInput = move.forward;
    const lateralInput = move.x;
    const targetSpeed = state.crouching
      ? PLAYER_TUNING.crouchSpeed
      : state.sprinting
        ? PLAYER_TUNING.sprintSpeed
        : PLAYER_TUNING.baseSpeed;

    let desiredVx = lateralInput * PLAYER_TUNING.lateralSpeed * (state.crouching ? 0.62 : state.sprinting ? 1.18 : 1.0);
    let desiredVz = -forwardInput * targetSpeed;

    if (forwardInput !== 0 && lateralInput !== 0) {
      const diag = 0.78;
      desiredVx *= diag;
      desiredVz *= diag;
    }

    const accel = state.grounded ? 15.5 : 8.2;
    state.vx += (desiredVx - state.vx) * Math.min(1, accel * dt);
    state.vz += (desiredVz - state.vz) * Math.min(1, accel * dt);

    state.x += state.vx * dt;
    state.z += state.vz * dt;
    if (state.z > 8) state.z = 8;

    const prevY = state.y;
    state.vy -= PLAYER_TUNING.gravity * dt;
    state.y += state.vy * dt;

    const groundHeight = resolvePlayerWorldCollisions(state, obstacles);
    if (state.y <= groundHeight) {
      if (!state.grounded && prevY > groundHeight + 0.12) {
        state.squashY = 0.74;
        state.squashXZ = 1.24;
        if (callbacks && callbacks.onLand) callbacks.onLand(state);
      }
      state.y = groundHeight;
      state.vy = 0;
      state.grounded = true;
      state.airFlapsRemaining = 1;
      state.coyoteTimer = PLAYER_TUNING.coyoteTime;
    } else {
      state.grounded = false;
      state.coyoteTimer = Math.max(0, state.coyoteTimer - dt);
    }

    const planarSpeed = Math.hypot(state.vx, state.vz);
    if (planarSpeed > 0.35) {
      const targetYaw = Math.atan2(-state.vx, -state.vz);
      let deltaYaw = targetYaw - state.facingYaw;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      state.facingYaw += deltaYaw * Math.min(1, 14 * dt);
    }

    if (state.grounded && planarSpeed > 0.8) {
      state.stepPhase += planarSpeed * dt * 1.45;
      if (Math.floor(state.stepPhase / Math.PI) > Math.floor(state.lastStepSoundPhase / Math.PI)) {
        if (callbacks && callbacks.onFootstep) callbacks.onFootstep(state);
      }
      state.lastStepSoundPhase = state.stepPhase;
    }

    state.squashY += (1 - state.squashY) * Math.min(1, 11 * dt);
    state.squashXZ += (1 - state.squashXZ) * Math.min(1, 11 * dt);

    state.distance = Math.max(0, -state.z);
    if (state.distance > state.maxDistance) {
      const gained = state.distance - state.maxDistance;
      addScore(gained * 1.25);
      state.maxDistance = state.distance;
    }

    const stealthResult = stealthSystem.evaluatePlayerConcealment(state);
    if (stealthResult.justEntered) {
      recordMilestone('HAYSTACK HIDE', 'stealth');
      if (callbacks && callbacks.onHideEnter) callbacks.onHideEnter(state);
    }

    if (jumpDashEvents.jumped && callbacks && callbacks.onJump) {
      callbacks.onJump(state, jumpDashEvents.doubleFlap);
    }

    return {
      ...jumpDashEvents,
      stealthResult,
      progressRatio: Math.min(1, state.distance / TOTAL_ESCAPE_DISTANCE),
    };
  }

  return {
    state,
    reset,
    update,
    addScore,
    recordMilestone,
    sampleTelemetry,
    applyDamage,
    awardCloseCall,
  };
}
