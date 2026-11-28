// Fair hitbox resolution, close-call graze detection, obstacle blocking, and platform landing.

import { CORRIDOR_HALF_WIDTH, PLAYER_TUNING } from './gameConstants.js';

export function resolveCircleVsAabb(cx, cz, radius, box) {
  const closestX = Math.max(box.minX, Math.min(cx, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(cz, box.maxZ));
  const dx = cx - closestX;
  const dz = cz - closestZ;
  const distSq = dx * dx + dz * dz;
  if (distSq >= radius * radius) {
    return { hit: false, pushX: 0, pushZ: 0 };
  }
  const dist = Math.sqrt(distSq);
  if (dist < 0.0001) {
    const overlapLeft = Math.abs(cx - box.minX);
    const overlapRight = Math.abs(box.maxX - cx);
    const overlapBack = Math.abs(cz - box.minZ);
    const overlapFront = Math.abs(box.maxZ - cz);
    const minOverlap = Math.min(overlapLeft, overlapRight, overlapBack, overlapFront);
    if (minOverlap === overlapLeft) return { hit: true, pushX: -(overlapLeft + radius), pushZ: 0 };
    if (minOverlap === overlapRight) return { hit: true, pushX: overlapRight + radius, pushZ: 0 };
    if (minOverlap === overlapBack) return { hit: true, pushX: 0, pushZ: -(overlapBack + radius) };
    return { hit: true, pushX: 0, pushZ: overlapFront + radius };
  }
  const penetration = radius - dist;
  return {
    hit: true,
    pushX: (dx / dist) * penetration,
    pushZ: (dz / dist) * penetration,
  };
}

export function resolvePlayerWorldCollisions(player, obstacles) {
  let groundHeight = 0;
  const radius = PLAYER_TUNING.hurtboxRadius;

  player.x = Math.max(-CORRIDOR_HALF_WIDTH + radius, Math.min(CORRIDOR_HALF_WIDTH - radius, player.x));

  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    if (Math.abs(obs.centerZ - player.z) > 12) continue;

    if (obs.isPlatform) {
      const withinFootprint =
        player.x >= obs.minX - radius * 0.45 &&
        player.x <= obs.maxX + radius * 0.45 &&
        player.z >= obs.minZ - radius * 0.45 &&
        player.z <= obs.maxZ + radius * 0.45;
      if (withinFootprint && player.y >= obs.height - 0.45) {
        groundHeight = Math.max(groundHeight, obs.height);
        continue;
      }
    }

    if (player.y >= obs.height - 0.12) {
      continue;
    }

    const res = resolveCircleVsAabb(player.x, player.z, radius, obs);
    if (res.hit) {
      player.x += res.pushX;
      player.z += res.pushZ;
      if (Math.abs(res.pushX) > 0.001) player.vx *= 0.35;
    }
  }

  player.x = Math.max(-CORRIDOR_HALF_WIDTH + radius, Math.min(CORRIDOR_HALF_WIDTH - radius, player.x));
  return groundHeight;
}

export function evaluateDangerProximity(playerPos, dangerCenter, dangerRadius, verticalMin, verticalMax) {
  const dx = playerPos.x - dangerCenter.x;
  const dz = playerPos.z - dangerCenter.z;
  const planarDist = Math.hypot(dx, dz);
  const insideVertical = playerPos.y + 0.85 >= verticalMin && playerPos.y <= verticalMax;

  // Inner forgiving hurtbox vs outer rewarding close-call ring.
  const hitThreshold = dangerRadius + PLAYER_TUNING.hurtboxRadius * 0.85;
  const grazeThreshold = dangerRadius + PLAYER_TUNING.grazeRadius;

  if (insideVertical && planarDist < hitThreshold) {
    return 'hit';
  }
  if (planarDist < grazeThreshold && playerPos.y <= verticalMax + 1.15) {
    return 'graze';
  }
  return 'safe';
}
