// Procedural animation rig for the Farmer: menacing stride, swinging lantern, and roasting-pan lunge.

import { FARMER_AI_STATE } from './farmerChaseSearchCornerAI.js';

export function updateFarmerAnimationRig(rig, state, simTime) {
  const speed = Math.hypot(state.vx, state.vz);
  const moveNorm = Math.min(1, speed / 10);
  const chasing = state.aiState !== FARMER_AI_STATE.PATROL_SEARCH;

  rig.root.position.set(state.x, state.y, state.z);
  rig.root.rotation.y = state.facingYaw;

  // Heavy stomping stride
  const stride = Math.sin(state.stepPhase) * 0.64 * moveNorm;
  rig.leftLeg.rotation.x = stride;
  rig.rightLeg.rotation.x = -stride;

  // Forward aggressive lean while chasing or lunging
  const stompBob = Math.abs(Math.sin(state.stepPhase)) * 0.08 * moveNorm;
  rig.torsoPivot.position.y = 1.02 + stompBob;
  rig.torsoPivot.rotation.x = state.lungeTimer > 0 ? -0.34 : chasing ? -0.18 : -0.05;
  rig.torsoPivot.rotation.z = Math.sin(state.stepPhase) * 0.06 * moveNorm;

  // Lantern arm swings with lantern search offset
  rig.lanternArm.rotation.x = -0.35 + Math.sin(simTime * 3.5) * 0.07;
  rig.lanternArm.rotation.y = state.lanternSweepOffset * 0.85;
  rig.lanternGroup.rotation.z = Math.sin(simTime * 5.2 + state.stepPhase) * 0.16;

  // Roasting pan arm windup and swipe on lunge
  if (state.lungeWindup > 0) {
    rig.panArm.rotation.x = 1.15;
    rig.panArm.rotation.z = 0.35;
  } else if (state.lungeTimer > 0) {
    rig.panArm.rotation.x = -1.10;
    rig.panArm.rotation.z = -0.25;
  } else {
    rig.panArm.rotation.x = -0.25 - stride * 0.55;
    rig.panArm.rotation.z = 0.08;
  }

  // Head tilt when confused by Corn Decoy or hidden turkey
  if (state.investigateDecoy || state.confusedTimer > 0) {
    rig.headGroup.rotation.y = Math.sin(simTime * 6.5) * 0.45;
    rig.headGroup.rotation.z = Math.sin(simTime * 3.2) * 0.16;
  } else {
    rig.headGroup.rotation.y = state.lanternSweepOffset * 0.45;
    rig.headGroup.rotation.z = 0;
  }
}
