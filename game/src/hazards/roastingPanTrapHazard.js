// Stage 4 sizzling copper roasting pan floor traps guarding shortcuts beside butcher blocks.

import * as THREE from 'three';

export function createRoastingPanTrapHazard(scene, config) {
  const x = config.x;
  const z = config.z;
  const width = config.width || 2.1;
  const depth = config.depth || 2.5;

  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const matCopper = new THREE.MeshStandardMaterial({
    color: 0xc86428,
    roughness: 0.34,
    metalness: 0.76,
  });
  const matSizzle = new THREE.MeshStandardMaterial({
    color: 0xff6e24,
    emissive: 0xd93a0c,
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.26, depth), matCopper);
  base.position.y = 0.13;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const innerGlow = new THREE.Mesh(new THREE.BoxGeometry(width - 0.28, 0.08, depth - 0.28), matSizzle);
  innerGlow.position.y = 0.25;
  group.add(innerGlow);

  let closeCallCooldown = 0;

  function update(dt, simTime, playerState, particles) {
    const distZ = Math.abs(z - playerState.z);
    const visible = distZ < 62;
    group.visible = visible;
    if (!visible) return { hit: false, closeCall: false };

    if (closeCallCooldown > 0) closeCallCooldown = Math.max(0, closeCallCooldown - dt);
    matSizzle.emissiveIntensity = 1.3 + Math.sin(simTime * 10 + x) * 0.35;

    if (particles && distZ < 32 && Math.floor(simTime * 12 + x * 3) % 4 === 0) {
      particles.spawnSteamWisp(x + Math.sin(simTime * 4) * 0.4, 0.35, z);
    }

    const dx = Math.abs(playerState.x - x);
    const dz = Math.abs(playerState.z - z);
    let hit = false;
    let closeCall = false;

    if (dx < width * 0.5 + 0.25 && dz < depth * 0.5 + 0.25) {
      if (playerState.y < 0.42) {
        hit = true;
      } else if (closeCallCooldown <= 0 && playerState.y < 2.2) {
        closeCallCooldown = 1.6;
        closeCall = true;
      }
    }

    return { hit, closeCall };
  }

  return {
    group,
    update,
  };
}
