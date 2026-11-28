// Stage 3 Lantern Barn rolling oak barrel hazards that rumble down barn aisles.

import * as THREE from 'three';

export function createRollingBarrelHazard(scene, telegraphSystem, config) {
  const laneX = config.laneX;
  const startZ = config.startZ;
  const endZ = config.endZ;
  const speed = config.speed || 7.2;
  const phaseOffset = config.phaseOffset || 0;

  const group = new THREE.Group();
  scene.add(group);

  const matWood = new THREE.MeshStandardMaterial({
    color: 0x7c4a24,
    roughness: 0.78,
  });
  const matHoop = new THREE.MeshStandardMaterial({
    color: 0x2a2c30,
    roughness: 0.42,
    metalness: 0.78,
  });

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.48, 16), matWood);
  drum.rotation.z = Math.PI * 0.5;
  drum.castShadow = true;
  drum.receiveShadow = true;
  group.add(drum);

  for (const offset of [-0.52, 0, 0.52]) {
    const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.705, 0.705, 0.11, 16), matHoop);
    hoop.rotation.z = Math.PI * 0.5;
    hoop.position.x = offset;
    group.add(hoop);
  }

  const span = Math.abs(endZ - startZ);
  const telegraph = telegraphSystem.createFloorTelegraph(1.72, span, 'barrel');
  telegraph.position.set(laneX, 0.045, (startZ + endZ) * 0.5);
  scene.add(telegraph);

  let z = startZ;
  let lastCycle = -1;
  let vaultedCycle = -1;

  function update(dt, simTime, playerState, particles) {
    const midZ = (startZ + endZ) * 0.5;
    const distFromPlayer = Math.abs(midZ - playerState.z);
    const visible = distFromPlayer < 75;
    group.visible = visible;
    telegraph.visible = visible;
    if (!visible) return { hit: false, closeCall: false };

    const travelDuration = span / speed;
    const cycleFloat = (simTime + phaseOffset) / travelDuration;
    const cycleIndex = Math.floor(cycleFloat);
    const frac = cycleFloat - cycleIndex;

    // Roll from deeper in the barn (more negative Z) toward the incoming turkey (+Z)
    z = startZ + frac * (endZ - startZ);
    group.position.set(laneX, 0.68, z);
    group.rotation.x += speed * dt * 1.45;

    if (cycleIndex !== lastCycle) {
      lastCycle = cycleIndex;
    }

    telegraphSystem.pulseTelegraph(telegraph, 0.42, simTime);

    if (particles && distFromPlayer < 36 && Math.floor(simTime * 15) % 3 === 0) {
      particles.spawnDustPuff(laneX, 0.14, z - 0.55);
    }

    const dx = Math.abs(playerState.x - laneX);
    const dz = Math.abs(playerState.z - z);
    let hit = false;
    let closeCall = false;

    if (dx < 1.05 && dz < 0.95) {
      if (playerState.y < 1.12) {
        hit = true;
      } else if (vaultedCycle !== cycleIndex) {
        vaultedCycle = cycleIndex;
        closeCall = true;
      }
    } else if (dx < 1.95 && dz < 1.25 && vaultedCycle !== cycleIndex) {
      vaultedCycle = cycleIndex;
      closeCall = true;
    }

    return { hit, closeCall, kind: 'barrel' };
  }

  return {
    group,
    telegraph,
    update,
  };
}
