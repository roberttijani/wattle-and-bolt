// 3-state Farmer AI FSM: PATROL_SEARCH, DIRECT_CHASE, and CORNERING_FLANK with decoy lures.

import { CORRIDOR_HALF_WIDTH, SCORE_VALUES } from '../core/gameConstants.js';
import { computeCorneringTarget, steerAroundObstacles } from './farmerCorneringPathfinder.js';
import { isPlayerInLanternCone } from './farmerLanternVisionCone.js';

export const FARMER_AI_STATE = Object.freeze({
  PATROL_SEARCH: 'PATROL_SEARCH',
  DIRECT_CHASE: 'DIRECT_CHASE',
  CORNERING_FLANK: 'CORNERING_FLANK',
});

export function createFarmerChaseSearchCornerAI() {
  const state = {
    x: -3.2,
    y: 0,
    z: 10.5,
    vx: 0,
    vz: 0,
    facingYaw: 0,
    lanternSweepOffset: 0,
    aiState: FARMER_AI_STATE.PATROL_SEARCH,
    alertLevel: 0,
    spottedTimer: 0,
    lungeCooldown: 0,
    lungeTimer: 0,
    lungeWindup: 0,
    investigateDecoy: null,
    confusedTimer: 0,
    patrolPhase: 0,
    stepPhase: 0,
    closeCallGivenForLunge: false,
    wasChasingBeforeHide: false,
  };

  function reset(startDistance = 0) {
    state.x = -2.8;
    state.y = 0;
    state.z = -startDistance + 12.0;
    state.vx = 0;
    state.vz = 0;
    state.facingYaw = 0;
    state.lanternSweepOffset = 0;
    state.aiState = FARMER_AI_STATE.PATROL_SEARCH;
    state.alertLevel = 0;
    state.spottedTimer = 0;
    state.lungeCooldown = 0;
    state.lungeTimer = 0;
    state.lungeWindup = 0;
    state.investigateDecoy = null;
    state.confusedTimer = 0;
    state.patrolPhase = 0;
    state.stepPhase = 0;
    state.closeCallGivenForLunge = false;
    state.wasChasingBeforeHide = false;
  }

  function update(dt, simTime, playerState, stageConfig, obstacles, decoySystem, callbacks) {
    state.patrolPhase += dt;
    if (state.lungeCooldown > 0) state.lungeCooldown = Math.max(0, state.lungeCooldown - dt);
    if (state.lungeTimer > 0) state.lungeTimer = Math.max(0, state.lungeTimer - dt);
    if (state.lungeWindup > 0) state.lungeWindup = Math.max(0, state.lungeWindup - dt);
    if (state.confusedTimer > 0) state.confusedTimer = Math.max(0, state.confusedTimer - dt);

    // Keep rubber-band pressure fair: never stall miles behind, never teleport onto player
    const distBehindPlayer = state.z - playerState.z;
    if (distBehindPlayer > 27) {
      state.z = playerState.z + 27;
    }

    const activeDecoy = decoySystem ? decoySystem.getActiveLandedDecoy() : null;
    const decoyInRange =
      activeDecoy && Math.hypot(activeDecoy.x - state.x, activeDecoy.z - state.z) < 22;

    if (decoyInRange && state.confusedTimer <= 0) {
      if (state.investigateDecoy !== activeDecoy) {
        state.investigateDecoy = activeDecoy;
        if (!activeDecoy.luredFarmer) {
          activeDecoy.luredFarmer = true;
          playerState.decoyTricks += 1;
          playerState.score += SCORE_VALUES.decoyTrick;
          if (callbacks && callbacks.onDecoyLured) callbacks.onDecoyLured(activeDecoy);
        }
      }
    } else if (!activeDecoy || activeDecoy.lureTimer <= 0.2) {
      state.investigateDecoy = null;
    }

    // Evaluate lantern vision cone and close proximity sight
    const lanternYaw = state.facingYaw + state.lanternSweepOffset;
    const seesTurkey =
      !state.investigateDecoy &&
      isPlayerInLanternCone(
        state,
        lanternYaw,
        playerState,
        stageConfig.farmerVisionRange,
        stageConfig.farmerVisionAngle,
      );

    const prevAiState = state.aiState;

    if (state.investigateDecoy) {
      state.aiState = FARMER_AI_STATE.PATROL_SEARCH;
      state.spottedTimer = Math.max(0, state.spottedTimer - dt * 1.6);
      state.alertLevel = Math.max(0, state.alertLevel - dt * 1.4);
    } else if (seesTurkey) {
      state.spottedTimer = 3.2;
      state.alertLevel = Math.min(1, state.alertLevel + dt * 3.8);
      const shouldFlank =
        stageConfig.id >= 1 &&
        Math.hypot(playerState.x - state.x, playerState.z - state.z) > 5.2 &&
        (Math.abs(playerState.vx) > 2.2 || stageConfig.id >= 2);
      state.aiState = shouldFlank ? FARMER_AI_STATE.CORNERING_FLANK : FARMER_AI_STATE.DIRECT_CHASE;
      state.wasChasingBeforeHide = true;
    } else {
      state.spottedTimer = Math.max(0, state.spottedTimer - dt);
      if (playerState.hidden && state.wasChasingBeforeHide && state.spottedTimer < 2.2) {
        state.wasChasingBeforeHide = false;
        state.spottedTimer = 0;
        state.alertLevel = 0.2;
        state.aiState = FARMER_AI_STATE.PATROL_SEARCH;
        state.confusedTimer = 1.6;
        playerState.stealthEvades += 1;
        playerState.score += SCORE_VALUES.stealthEvade;
        if (callbacks && callbacks.onStealthEvade) callbacks.onStealthEvade(state);
      } else if (state.spottedTimer <= 0) {
        state.aiState = FARMER_AI_STATE.PATROL_SEARCH;
        state.alertLevel = Math.max(0, state.alertLevel - dt * 0.9);
      }
    }

    if (prevAiState === FARMER_AI_STATE.PATROL_SEARCH && state.aiState !== FARMER_AI_STATE.PATROL_SEARCH) {
      if (callbacks && callbacks.onSpotted) callbacks.onSpotted(state);
    }

    // Choose navigation target based on FSM state
    let targetX = state.x;
    let targetZ = state.z - 6;
    let moveSpeed = stageConfig.farmerBaseSpeed;

    if (state.investigateDecoy) {
      targetX = state.investigateDecoy.x;
      targetZ = state.investigateDecoy.z;
      const decoyDist = Math.hypot(targetX - state.x, targetZ - state.z);
      moveSpeed = decoyDist < 1.3 ? 0 : stageConfig.farmerBaseSpeed * 0.92;
      state.lanternSweepOffset = Math.sin(simTime * 5.2) * 0.55;
    } else if (state.aiState === FARMER_AI_STATE.PATROL_SEARCH) {
      const patrolSway = Math.sin(state.patrolPhase * 0.85) * (CORRIDOR_HALF_WIDTH * 0.62);
      targetX = patrolSway;
      targetZ = Math.min(state.z - 4.5, playerState.z + 5.5);
      moveSpeed = state.confusedTimer > 0 ? stageConfig.farmerBaseSpeed * 0.42 : stageConfig.farmerBaseSpeed;
      state.lanternSweepOffset = Math.sin(simTime * 2.15) * 0.52;
    } else if (state.aiState === FARMER_AI_STATE.DIRECT_CHASE) {
      targetX = playerState.x;
      targetZ = playerState.z;
      moveSpeed = stageConfig.farmerChaseSpeed;
      state.lanternSweepOffset *= Math.max(0, 1 - dt * 8);
    } else {
      // CORNERING_FLANK: predictive intercept ahead of the turkey's escape line
      const flank = computeCorneringTarget(state, playerState, stageConfig.id);
      targetX = flank.x;
      targetZ = flank.z;
      moveSpeed = stageConfig.farmerChaseSpeed * 1.04;
      state.lanternSweepOffset *= Math.max(0, 1 - dt * 6);
    }

    // Lunge mechanic when closing in during chase/flank
    const distToPlayer = Math.hypot(playerState.x - state.x, playerState.z - state.z);
    if (
      !playerState.hidden &&
      !state.investigateDecoy &&
      state.aiState !== FARMER_AI_STATE.PATROL_SEARCH &&
      distToPlayer < 4.6 &&
      state.lungeCooldown <= 0 &&
      state.lungeWindup <= 0 &&
      state.lungeTimer <= 0
    ) {
      state.lungeWindup = 0.28;
      state.closeCallGivenForLunge = false;
      if (callbacks && callbacks.onLungeStart) callbacks.onLungeStart(state);
    }

    if (state.lungeWindup > 0 && state.lungeWindup <= dt * 1.5) {
      state.lungeTimer = 0.34;
      state.lungeCooldown = Math.max(1.8, 3.0 - stageConfig.id * 0.28);
    }

    if (state.lungeTimer > 0) {
      moveSpeed = stageConfig.farmerChaseSpeed * 1.38;
    } else if (state.lungeWindup > 0) {
      moveSpeed *= 0.52;
    }

    const steered = steerAroundObstacles(state, targetX, targetZ, obstacles);
    const desiredVx = steered.dirX * moveSpeed;
    const desiredVz = steered.dirZ * moveSpeed;

    state.vx += (desiredVx - state.vx) * Math.min(1, 9.5 * dt);
    state.vz += (desiredVz - state.vz) * Math.min(1, 9.5 * dt);
    state.x = Math.max(-CORRIDOR_HALF_WIDTH + 0.8, Math.min(CORRIDOR_HALF_WIDTH - 0.8, state.x + state.vx * dt));
    state.z += state.vz * dt;

    const speed = Math.hypot(state.vx, state.vz);
    if (speed > 0.3) {
      const targetYaw = Math.atan2(-state.vx, -state.vz);
      let diff = targetYaw - state.facingYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.facingYaw += diff * Math.min(1, 8.5 * dt);
      state.stepPhase += speed * dt * 0.85;
    }

    // Contact and close-call check against turkey
    let caughtHit = false;
    let closeCall = false;
    if (!playerState.hidden && playerState.y < 1.55) {
      const catchRadius = state.lungeTimer > 0 ? 1.18 : 0.96;
      if (distToPlayer < catchRadius) {
        caughtHit = true;
      } else if (state.lungeTimer > 0 && distToPlayer < 2.35 && !state.closeCallGivenForLunge) {
        state.closeCallGivenForLunge = true;
        closeCall = true;
      }
    }

    return {
      aiState: state.aiState,
      seesTurkey,
      caughtHit,
      closeCall,
      distToPlayer,
    };
  }

  return {
    state,
    reset,
    update,
  };
}
