// Predictive cornering flank targeter and obstacle-avoiding steering for the Farmer AI.

import { CORRIDOR_HALF_WIDTH } from '../core/gameConstants.js';

export function computeCorneringTarget(farmerState, playerState, stageId) {
  const leadTime = 0.55 + stageId * 0.14;
  const predictedX = playerState.x + playerState.vx * leadTime;
  const predictedZ = playerState.z + playerState.vz * leadTime;

  // Push flank angle toward whichever corridor wall the turkey leans toward
  const wallBias = predictedX >= 0 ? 1.85 : -1.85;
  const targetX = Math.max(-CORRIDOR_HALF_WIDTH + 1.2, Math.min(CORRIDOR_HALF_WIDTH - 1.2, predictedX + wallBias * 0.45));
  const targetZ = predictedZ - 1.2;

  return { x: targetX, z: targetZ };
}

export function steerAroundObstacles(farmerState, targetX, targetZ, obstacles) {
  let dx = targetX - farmerState.x;
  let dz = targetZ - farmerState.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.01) {
    return { dirX: 0, dirZ: -1 };
  }
  dx /= dist;
  dz /= dist;

  let avoidX = 0;
  let avoidZ = 0;
  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    if (obs.isPlatform) continue;
    if (Math.abs(obs.centerZ - farmerState.z) > 6.5) continue;

    const ox = farmerState.x - obs.centerX;
    const oz = farmerState.z - obs.centerZ;
    const clearRadius = Math.max(obs.halfW, obs.halfD) + 1.35;
    const d = Math.hypot(ox, oz);
    if (d < clearRadius && d > 0.001) {
      const push = (clearRadius - d) / clearRadius;
      avoidX += (ox / d) * push * 2.1;
      avoidZ += (oz / d) * push * 1.4;
    }
  }

  let rx = dx + avoidX;
  let rz = dz + avoidZ;
  const rLen = Math.hypot(rx, rz);
  if (rLen < 0.001) return { dirX: dx, dirZ: dz };
  return { dirX: rx / rLen, dirZ: rz / rLen };
}
