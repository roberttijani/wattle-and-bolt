// Mouse-aimed golden Corn Decoy throw system that lures the Farmer away from the turkey.

import * as THREE from 'three';
import { CORRIDOR_HALF_WIDTH, PLAYER_TUNING } from '../core/gameConstants.js';

export function createCornDecoySystem(scene) {
  const activeDecoys = [];
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const intersectPoint = new THREE.Vector3();

  // Crisp subtle ground aim reticle for mouse targeting
  const reticleGroup = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(0.45, 0.62, 24);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffd154,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.y = 0.06;
  reticleGroup.add(ringMesh);
  reticleGroup.visible = false;
  scene.add(reticleGroup);

  const cobMat = new THREE.MeshStandardMaterial({
    color: 0xf6c431,
    emissive: 0x5c3c00,
    emissiveIntensity: 0.35,
    roughness: 0.42,
  });
  const huskMat = new THREE.MeshStandardMaterial({
    color: 0x739938,
    roughness: 0.72,
  });

  function buildCornCobMesh() {
    const group = new THREE.Group();
    const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 6, 10), cobMat);
    cob.rotation.z = Math.PI * 0.5;
    cob.castShadow = true;
    group.add(cob);

    const husk = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.30, 6), huskMat);
    husk.position.x = -0.22;
    husk.rotation.z = -Math.PI * 0.5;
    group.add(husk);

    const pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.48, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xffcf48,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      }),
    );
    pulseRing.position.y = -0.14;
    group.add(pulseRing);
    return { group, pulseRing };
  }

  function updateAimReticle(camera, pointer, playerState, isPlaying) {
    if (!isPlaying || playerState.decoys <= 0) {
      reticleGroup.visible = false;
      return;
    }

    let aimX = playerState.x + (pointer.insideCanvas ? 0 : 3.2);
    let aimZ = playerState.z - 6.5;

    if (pointer.insideCanvas) {
      raycaster.setFromCamera(new THREE.Vector2(pointer.ndcX, pointer.ndcY), camera);
      if (raycaster.ray.intersectPlane(groundPlane, intersectPoint)) {
        const dx = intersectPoint.x - playerState.x;
        const dz = intersectPoint.z - playerState.z;
        const dist = Math.hypot(dx, dz);
        const clamped = Math.min(13.5, Math.max(2.5, dist));
        const scale = dist > 0.001 ? clamped / dist : 1;
        aimX = Math.max(-CORRIDOR_HALF_WIDTH + 0.8, Math.min(CORRIDOR_HALF_WIDTH - 0.8, playerState.x + dx * scale));
        aimZ = playerState.z + dz * scale;
      }
    }

    pointer.aimWorldX = aimX;
    pointer.aimWorldZ = aimZ;
    reticleGroup.position.set(aimX, 0.02, aimZ);
    reticleGroup.visible = true;
    ringMesh.rotation.z += 0.03;
  }

  function throwDecoy(playerState, targetX, targetZ) {
    if (playerState.decoys <= 0 || playerState.decoyCooldown > 0) return null;
    playerState.decoys -= 1;
    playerState.decoyCooldown = PLAYER_TUNING.decoyCooldown;

    const { group, pulseRing } = buildCornCobMesh();
    scene.add(group);

    const decoy = {
      id: `decoy-${Date.now()}-${activeDecoys.length}`,
      startX: playerState.x,
      startZ: playerState.z - 0.5,
      targetX,
      targetZ,
      x: playerState.x,
      y: 0.85,
      z: playerState.z - 0.5,
      flightT: 0,
      flightDuration: 0.42,
      landed: false,
      lureTimer: 6.5,
      luredFarmer: false,
      mesh: group,
      pulseRing,
    };
    activeDecoys.push(decoy);
    return decoy;
  }

  function update(dt, onDecoyLand) {
    for (let i = activeDecoys.length - 1; i >= 0; i -= 1) {
      const d = activeDecoys[i];
      if (!d.landed) {
        d.flightT += dt / d.flightDuration;
        const t = Math.min(1, d.flightT);
        d.x = d.startX + (d.targetX - d.startX) * t;
        d.z = d.startZ + (d.targetZ - d.startZ) * t;
        d.y = 0.85 * (1 - t) + 0.22 * t + Math.sin(t * Math.PI) * 3.1;
        d.mesh.position.set(d.x, d.y, d.z);
        d.mesh.rotation.y += dt * 10;
        d.mesh.rotation.x += dt * 7;
        if (t >= 1) {
          d.landed = true;
          d.y = 0.22;
          d.mesh.rotation.x = 0;
          if (onDecoyLand) onDecoyLand(d);
        }
      } else {
        d.lureTimer -= dt;
        d.mesh.position.set(d.x, 0.22, d.z);
        const pulse = (6.5 - d.lureTimer) * 2.4;
        const ringScale = 1 + (pulse % 1) * 3.2;
        d.pulseRing.scale.set(ringScale, ringScale, 1);
        d.pulseRing.material.opacity = (1 - (pulse % 1)) * 0.72;
        if (d.lureTimer <= 0) {
          scene.remove(d.mesh);
          activeDecoys.splice(i, 1);
        }
      }
    }
  }

  function getActiveLandedDecoy() {
    for (let i = activeDecoys.length - 1; i >= 0; i -= 1) {
      if (activeDecoys[i].landed && activeDecoys[i].lureTimer > 0.4) {
        return activeDecoys[i];
      }
    }
    return null;
  }

  function clear() {
    for (let i = 0; i < activeDecoys.length; i += 1) {
      scene.remove(activeDecoys[i].mesh);
    }
    activeDecoys.length = 0;
    reticleGroup.visible = false;
  }

  return {
    activeDecoys,
    updateAimReticle,
    throwDecoy,
    update,
    getActiveLandedDecoy,
    clear,
  };
}
