// Collectible glowing Golden Corn Cobs (refill decoys + score) and Harvest Crown Corn (stamina surge).

import * as THREE from 'three';
import { PLAYER_TUNING, SCORE_VALUES } from '../core/gameConstants.js';

function createGlowRingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 30);
  grad.addColorStop(0.0, 'rgba(255, 224, 96, 0.65)');
  grad.addColorStop(0.55, 'rgba(255, 178, 42, 0.28)');
  grad.addColorStop(1.0, 'rgba(255, 150, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCollectibleSystem(scene) {
  const items = [];
  const group = new THREE.Group();
  group.name = 'Collectibles';
  scene.add(group);

  const cornMat = new THREE.MeshStandardMaterial({
    color: 0xffd53d,
    emissive: 0x9c6400,
    emissiveIntensity: 0.65,
    roughness: 0.30,
  });
  const crownCornMat = new THREE.MeshStandardMaterial({
    color: 0xffe46b,
    emissive: 0xc47d0a,
    emissiveIntensity: 0.85,
    roughness: 0.24,
  });
  const huskMat = new THREE.MeshStandardMaterial({
    color: 0x5c9632,
    roughness: 0.62,
  });
  const glowRingMat = new THREE.MeshBasicMaterial({
    map: createGlowRingTexture(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  function spawnItem(x, z, kind = 'corn') {
    const isStaminaSurge = kind === 'apple';
    const mesh = new THREE.Group();

    // Unmistakable sculpted Golden Corn Cob with parted lush green husk leaves
    const scale = isStaminaSurge ? 1.24 : 1.05;
    const cobHolder = new THREE.Group();
    cobHolder.scale.setScalar(scale);

    const cob = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.17, 0.42, 6, 12),
      isStaminaSurge ? crownCornMat : cornMat,
    );
    cob.rotation.z = 0.28;
    cob.castShadow = true;
    cobHolder.add(cob);

    // Three parted green corn husk blades wrapping base of cob
    for (let h = 0; h < 3; h += 1) {
      const ang = (h / 3) * Math.PI * 2;
      const huskBlade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 5), huskMat);
      huskBlade.position.set(Math.cos(ang) * 0.14 - 0.05, -0.18, Math.sin(ang) * 0.14);
      huskBlade.rotation.z = 0.28 + Math.cos(ang) * 0.45;
      huskBlade.rotation.x = Math.sin(ang) * 0.45;
      cobHolder.add(huskBlade);
    }

    // Crisp horizontal golden aura ring around the pickup
    const haloRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 20).rotateX(-Math.PI / 2), glowRingMat);
    haloRing.position.y = -0.35;
    cobHolder.add(haloRing);

    mesh.add(cobHolder);
    mesh.position.set(x, 0.85, z);
    group.add(mesh);
    items.push({ x, z, kind, collected: false, mesh, phase: x * 0.7 + z * 0.2 });
  }

  function populateRunCollectibles(rng) {
    clear();
    for (let dist = 24; dist < 1185; dist += 24) {
      const laneX = rng.range(-6.0, 6.0);
      const kind = dist % 72 === 0 ? 'apple' : 'corn';
      spawnItem(laneX, -dist, kind);
    }
  }

  function update(dt, simTime, playerState, onCollect) {
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.collected) continue;
      if (Math.abs(item.z - playerState.z) > 65) {
        item.mesh.visible = false;
        continue;
      }
      item.mesh.visible = true;
      item.mesh.position.y = 0.82 + Math.sin(simTime * 3.8 + item.phase) * 0.16;
      item.mesh.rotation.y += dt * 2.2;

      const d = Math.hypot(playerState.x - item.x, playerState.z - item.z);
      if (d < 1.18 && playerState.y < 1.8) {
        item.collected = true;
        item.mesh.visible = false;
        playerState.pickupsCollected += 1;
        if (item.kind === 'apple') {
          playerState.stamina = PLAYER_TUNING.maxStamina;
          playerState.score += SCORE_VALUES.applePickup;
        } else {
          playerState.decoys = Math.min(PLAYER_TUNING.maxDecoys, playerState.decoys + 1);
          playerState.score += SCORE_VALUES.cornPickup;
        }
        if (onCollect) onCollect(item);
      }
    }
  }

  function clear() {
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }
    items.length = 0;
  }

  return {
    items,
    populateRunCollectibles,
    update,
    clear,
  };
}
