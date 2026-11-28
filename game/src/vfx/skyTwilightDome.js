// Golden-dusk autumn sunset-to-twilight sky dome with moon-masked pale stars and silhouetted treeline.

import * as THREE from 'three';

function createTwilightSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Crisp golden-dusk autumn sunset: deep slate-violet zenith -> dusty plum-rose -> warm coral-amber horizon
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#161b3a');
  grad.addColorStop(0.22, '#272957');
  grad.addColorStop(0.42, '#493664');
  grad.addColorStop(0.58, '#7a4562');
  grad.addColorStop(0.73, '#b86250');
  grad.addColorStop(0.86, '#e58e4c');
  grad.addColorStop(1.0, '#f5ba68');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Painterly golden-coral dusk cloud bands along horizon
  for (let i = 0; i < 18; i += 1) {
    const cx = (i * 89 + 24) % 512;
    const cy = 278 + (i % 4) * 28;
    const cw = 78 + (i % 3) * 38;
    const cloudGrad = ctx.createRadialGradient(cx, cy, 6, cx, cy, cw);
    cloudGrad.addColorStop(0.0, 'rgba(255, 206, 138, 0.28)');
    cloudGrad.addColorStop(1.0, 'rgba(180, 92, 86, 0.0)');
    ctx.fillStyle = cloudGrad;
    ctx.fillRect(cx - cw, cy - 22, cw * 2, 44);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHorizonTreelineTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 1024, 192);

  // Soft plum-slate distant rolling hills
  ctx.fillStyle = '#33284a';
  ctx.beginPath();
  ctx.moveTo(0, 192);
  for (let x = 0; x <= 1024; x += 8) {
    const t = (x / 1024) * Math.PI * 2;
    const hillY = 102 + Math.sin(t * 3) * 18 + Math.cos(t * 7 + 1.2) * 11;
    ctx.lineTo(x, hillY);
  }
  ctx.lineTo(1024, 192);
  ctx.closePath();
  ctx.fill();

  // Evergreen pine treeline silhouette in deep dusk indigo
  ctx.fillStyle = '#1f1c34';
  for (let x = 0; x < 1024; x += 9) {
    const t = (x / 1024) * Math.PI * 2;
    const baseY = 122 + Math.sin(t * 3 + 0.4) * 16 + Math.cos(t * 11) * 7;
    const h = 22 + ((x * 37) % 28);
    const w = 7 + ((x * 13) % 6);
    ctx.beginPath();
    ctx.moveTo(x, baseY - h);
    ctx.lineTo(x + w, baseY + 12);
    ctx.lineTo(x - w, baseY + 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, 144, 1024, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHarvestMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(255, 252, 234, 1.0)');
  grad.addColorStop(0.38, 'rgba(255, 238, 186, 0.96)');
  grad.addColorStop(0.58, 'rgba(255, 198, 122, 0.36)');
  grad.addColorStop(1.0, 'rgba(255, 168, 76, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarfieldPoints(moonDirection) {
  const positions = [];
  const starDir = new THREE.Vector3();
  const moonDirNorm = moonDirection.clone().normalize();
  const r = 112;

  for (let i = 0; i < 240; i += 1) {
    const u = ((i * 73 + 19) % 1000) / 1000;
    const v = ((i * 151 + 43) % 1000) / 1000;
    const theta = u * Math.PI * 2;
    const phi = 0.14 + v * 0.82;
    const sx = Math.sin(phi) * Math.cos(theta);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(theta);
    starDir.set(sx, sy, sz);
    if (starDir.dot(moonDirNorm) > 0.935) continue;
    positions.push(sx * r, sy * r, sz * r);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xf4f7ff,
    size: 1.7,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.68,
    fog: false,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

export function createSkyTwilightDome(scene) {
  const group = new THREE.Group();
  group.name = 'TwilightSkyDome';

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(125, 32, 20),
    new THREE.MeshBasicMaterial({
      map: createTwilightSkyTexture(),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  group.add(dome);

  const horizonRing = new THREE.Mesh(
    new THREE.CylinderGeometry(96, 96, 26, 48, 1, true),
    new THREE.MeshBasicMaterial({
      map: createHorizonTreelineTexture(),
      transparent: true,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  horizonRing.position.y = 4.5;
  group.add(horizonRing);

  const defaultMoonPos = new THREE.Vector3(24, 24, -80);
  let stars = createStarfieldPoints(defaultMoonPos);
  group.add(stars);

  const moonSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createHarvestMoonTexture(),
      transparent: true,
      fog: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  moonSprite.position.copy(defaultMoonPos);
  moonSprite.scale.set(21, 21, 1);
  group.add(moonSprite);

  scene.add(group);

  function setMoonPosition(x, y, z) {
    moonSprite.position.set(x, y, z);
    group.remove(stars);
    stars.geometry.dispose();
    stars = createStarfieldPoints(moonSprite.position);
    group.add(stars);
  }

  function update(focusZ, stageId) {
    group.position.set(0, 0, focusZ);
    dome.material.color.setHex(stageId === 3 ? 0x7a5042 : stageId === 2 ? 0x947a6c : 0xffffff);
    const outdoor = stageId !== 2 && stageId !== 3;
    moonSprite.visible = outdoor;
    stars.visible = outdoor;
    horizonRing.visible = outdoor;
  }

  return {
    group,
    moonSprite,
    horizonRing,
    setMoonPosition,
    update,
  };
}
