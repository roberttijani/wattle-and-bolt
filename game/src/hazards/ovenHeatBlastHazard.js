// Roaring 450F open cast-iron kitchen oven hazard with rhythmic ember waves and heat telegraph.

import * as THREE from 'three';

function createOvenGaugeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#241812';
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = '#e0a548';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 56);
  ctx.fillStyle = '#ff6d2e';
  ctx.font = '900 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('450F', 64, 34);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHeatWaveTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgba(255, 245, 175, 0.92)');
  grad.addColorStop(0.32, 'rgba(255, 130, 32, 0.76)');
  grad.addColorStop(0.75, 'rgba(225, 48, 12, 0.38)');
  grad.addColorStop(1.0, 'rgba(180, 20, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOvenHeatBlastHazard(scene, telegraphSystem, config) {
  const side = config.side || -1; // -1 sits on left wall firing +X, +1 sits on right wall firing -X
  const z = config.z;
  const wallX = side * 8.15;
  const fireDirX = -side;
  const blastLength = config.blastLength || 8.8;
  const blastHalfDepth = 1.65;

  const group = new THREE.Group();
  group.position.set(wallX, 0, z);
  group.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  scene.add(group);

  const matIron = new THREE.MeshStandardMaterial({
    color: 0x262529,
    roughness: 0.48,
    metalness: 0.72,
  });
  const matBrass = new THREE.MeshStandardMaterial({
    color: 0xd99b3c,
    roughness: 0.32,
    metalness: 0.78,
  });
  const matFirebox = new THREE.MeshStandardMaterial({
    color: 0xff7c24,
    emissive: 0xff4c0a,
    emissiveIntensity: 3.2,
    roughness: 0.2,
  });
  const matGauge = new THREE.MeshBasicMaterial({ map: createOvenGaugeTexture() });

  // Heavy cast-iron oven housing
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 2.1), matIron);
  body.position.set(0, 1.35, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Chimney flue above oven
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 1.1), matIron);
  chimney.position.set(0, 3.8, -0.3);
  group.add(chimney);

  // Brass 450F temperature plaque above door
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.62), matGauge);
  plaque.position.set(0, 2.28, 1.07);
  group.add(plaque);

  // Glowing roaring firebox mouth
  const firebox = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.32, 0.42), matFirebox);
  firebox.position.set(0, 1.02, 0.92);
  group.add(firebox);

  // Iron grill bars across open oven mouth
  for (let i = -2; i <= 2; i += 1) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.32, 6), matIron);
    bar.position.set(i * 0.44, 1.02, 1.12);
    group.add(bar);
  }

  // Hinged open cast-iron oven door angled downward
  const openDoor = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.14, 1.15), matIron);
  openDoor.position.set(0, 0.24, 1.56);
  openDoor.rotation.x = 0.22;
  openDoor.castShadow = true;
  group.add(openDoor);

  const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.75, 8), matBrass);
  doorHandle.rotation.z = Math.PI * 0.5;
  doorHandle.position.set(0, 0.12, 2.18);
  group.add(doorHandle);

  // Volumetric flame jet cone shooting out along local +Z (which aligns with fireDirX in world!)
  const flameGeo = new THREE.ConeGeometry(1.75, blastLength, 20, 1, true);
  flameGeo.translate(0, -blastLength * 0.5, 0);
  flameGeo.rotateX(-Math.PI * 0.5);
  const flameMat = new THREE.MeshBasicMaterial({
    map: createHeatWaveTexture(),
    color: 0xff8a24,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const flameCone = new THREE.Mesh(flameGeo, flameMat);
  flameCone.position.set(0, 0.95, 1.08);
  group.add(flameCone);

  const coreFlameGeo = new THREE.ConeGeometry(0.95, blastLength * 0.82, 16, 1, true);
  coreFlameGeo.translate(0, -blastLength * 0.41, 0);
  coreFlameGeo.rotateX(-Math.PI * 0.5);
  const coreFlameMat = new THREE.MeshBasicMaterial({
    map: createHeatWaveTexture(),
    color: 0xffe484,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const coreFlameCone = new THREE.Mesh(coreFlameGeo, coreFlameMat);
  coreFlameCone.position.set(0, 0.95, 1.08);
  group.add(coreFlameCone);

  // Real warm hearth point light
  const ovenLight = new THREE.PointLight(0xff5e1a, 14, 18, 1.5);
  ovenLight.position.set(0, 1.25, 2.2);
  group.add(ovenLight);

  // Floor heat warning lane
  const telegraph = telegraphSystem.createFloorTelegraph(blastLength, blastHalfDepth * 2, 'oven');
  telegraph.position.set(wallX + fireDirX * (blastLength * 0.5 + 1.0), 0.055, z);
  scene.add(telegraph);

  const period = config.period || 4.4;
  const phaseOffset = config.phaseOffset || 0;
  let lastBlastCycle = -1;
  let closeCallTriggeredCycle = -1;
  let forceBlast = false;

  function setForcedBlast(active) {
    forceBlast = active;
  }

  function update(dt, simTime, playerState, particles, callbacks) {
    const distZ = Math.abs(z - playerState.z);
    const visible = distZ < 68;
    group.visible = visible;
    telegraph.visible = visible;
    if (!visible) return { hit: false, closeCall: false };

    const cycleFloat = (simTime + phaseOffset) / period;
    const cycleIndex = Math.floor(cycleFloat);
    const t = (cycleFloat - cycleIndex) * period;

    const charging = !forceBlast && t >= 1.85 && t < 2.85;
    const blasting = forceBlast || (t >= 2.85 && t < 4.05);

    if (blasting && lastBlastCycle !== cycleIndex) {
      lastBlastCycle = cycleIndex;
      if (callbacks && callbacks.onOvenBlast && distZ < 32) {
        callbacks.onOvenBlast(z);
      }
    }

    const flicker = 0.88 + Math.sin(simTime * 28 + phaseOffset) * 0.12;
    if (blasting) {
      const blastProgress = forceBlast ? 0.55 : Math.min(1, (t - 2.85) / 0.25);
      flameCone.scale.set(1, 1, 0.25 + blastProgress * 0.78);
      coreFlameCone.scale.set(1, 1, 0.3 + blastProgress * 0.72);
      flameMat.opacity = 0.86 * flicker;
      coreFlameMat.opacity = 0.92 * flicker;
      matFirebox.emissiveIntensity = 4.6 * flicker;
      ovenLight.intensity = 34 * flicker;
      telegraphSystem.pulseTelegraph(telegraph, 0.92, simTime);

      if (particles && distZ < 44) {
        const mouthX = wallX + fireDirX * 1.25;
        particles.spawnOvenEmber(mouthX, 0.95, z, fireDirX);
      }
    } else if (charging) {
      const chargeNorm = (t - 1.85) / 1.0;
      flameCone.scale.set(0.55, 0.55, 0.22 + chargeNorm * 0.18);
      flameMat.opacity = 0.26 * chargeNorm * flicker;
      coreFlameMat.opacity = 0.0;
      matFirebox.emissiveIntensity = 2.6 + chargeNorm * 2.0;
      ovenLight.intensity = 16 + chargeNorm * 14;
      telegraphSystem.pulseTelegraph(telegraph, 0.35 + chargeNorm * 0.55, simTime);
    } else {
      flameMat.opacity = 0.0;
      coreFlameMat.opacity = 0.0;
      matFirebox.emissiveIntensity = 1.6 * flicker;
      ovenLight.intensity = 11 * flicker;
      telegraphSystem.pulseTelegraph(telegraph, 0.14, simTime);
    }

    let hit = false;
    let closeCall = false;
    if (blasting && distZ < blastHalfDepth + 1.2) {
      const alongBlast = (playerState.x - (wallX + fireDirX * 1.1)) * fireDirX;
      const inLength = alongBlast >= -0.3 && alongBlast <= blastLength;
      if (inLength) {
        if (distZ < blastHalfDepth - 0.15 && playerState.y < 1.52) {
          hit = true;
        } else if (
          closeCallTriggeredCycle !== cycleIndex &&
          (distZ < blastHalfDepth + 0.95 || (distZ < blastHalfDepth && playerState.y >= 1.52 && playerState.y < 3.1))
        ) {
          closeCallTriggeredCycle = cycleIndex;
          closeCall = true;
        }
      }
    }

    return { hit, closeCall, blasting };
  }

  return {
    z,
    group,
    telegraph,
    setForcedBlast,
    update,
  };
}
