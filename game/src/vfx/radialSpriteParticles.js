// Soft radial canvas-textured Sprite particle pool for embers, feathers, curved leaves, snow, dust, and chimney smoke.

import * as THREE from 'three';

function makeRadialGlowTexture(innerHex, midHex, outerRgba) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0.0, innerHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(1.0, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFeatherTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  ctx.save();
  ctx.translate(32, 32);
  ctx.rotate(-0.4);
  const grad = ctx.createLinearGradient(0, -24, 0, 24);
  grad.addColorStop(0.0, '#fae8be');
  grad.addColorStop(0.28, '#e88224');
  grad.addColorStop(0.7, '#993714');
  grad.addColorStop(1.0, '#4f1e0f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, 24);
  ctx.stroke();
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAutumnLeafTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  ctx.save();
  ctx.translate(32, 32);
  ctx.rotate(0.45);
  const grad = ctx.createLinearGradient(0, -22, 0, 22);
  grad.addColorStop(0.0, '#f2b144');
  grad.addColorStop(0.6, '#c95a1c');
  grad.addColorStop(1.0, '#822c12');
  ctx.fillStyle = grad;
  // Soft organic almond-shaped drifting autumn leaf (never star-shaped!)
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(16, -4, 0, 22);
  ctx.quadraticCurveTo(-16, -4, 0, -22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRadialSpriteParticles(scene, rng) {
  const textures = {
    ember: makeRadialGlowTexture('rgba(255,250,210,1)', 'rgba(255,112,28,0.75)', 'rgba(220,30,0,0)'),
    dust: makeRadialGlowTexture('rgba(235,220,195,0.62)', 'rgba(180,158,132,0.28)', 'rgba(120,100,80,0)'),
    snow: makeRadialGlowTexture('rgba(255,255,255,0.96)', 'rgba(195,228,255,0.58)', 'rgba(150,200,255,0)'),
    steam: makeRadialGlowTexture('rgba(238,232,226,0.44)', 'rgba(188,182,190,0.20)', 'rgba(140,136,155,0)'),
    feather: makeFeatherTexture(),
    leaf: makeAutumnLeafTexture(),
  };

  const pool = [];
  const maxParticles = 180;
  const group = new THREE.Group();
  group.name = 'RadialSpriteParticles';
  scene.add(group);

  for (let i = 0; i < maxParticles; i += 1) {
    const mat = new THREE.SpriteMaterial({
      map: textures.ember,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    group.add(sprite);
    pool.push({
      sprite,
      active: false,
      kind: 'ember',
      age: 0,
      life: 1,
      vx: 0,
      vy: 0,
      vz: 0,
      gravity: 0,
      startScale: 0.4,
      endScale: 0.1,
      spin: 0,
      swayPhase: 0,
    });
  }

  let cursor = 0;

  function allocate(opts) {
    const p = pool[cursor];
    cursor = (cursor + 1) % maxParticles;
    p.active = true;
    p.kind = opts.kind;
    p.age = 0;
    p.life = opts.life;
    p.vx = opts.vx;
    p.vy = opts.vy;
    p.vz = opts.vz;
    p.gravity = opts.gravity || 0;
    p.startScale = opts.startScale;
    p.endScale = opts.endScale;
    p.spin = opts.spin || 0;
    p.swayPhase = rng.range(0, Math.PI * 2);

    const mat = p.sprite.material;
    mat.map = textures[opts.kind] || textures.ember;
    mat.color.setHex(opts.color || 0xffffff);
    mat.blending = opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    mat.rotation = rng.range(0, Math.PI * 2);
    mat.opacity = 1;

    p.sprite.position.set(opts.x, opts.y, opts.z);
    p.sprite.scale.set(opts.startScale, opts.startScale, 1);
    p.sprite.visible = true;
    return p;
  }

  function spawnFeatherBurst(x, y, z, count = 12) {
    const tints = [0xffffff, 0xffd7a1, 0xffb169, 0xffe4b8];
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + rng.range(-0.3, 0.3);
      const spd = rng.range(2.2, 5.8);
      allocate({
        kind: 'feather',
        x: x + rng.range(-0.3, 0.3),
        y: y + rng.range(0.1, 0.7),
        z: z + rng.range(-0.3, 0.3),
        vx: Math.cos(ang) * spd,
        vy: rng.range(2.4, 5.2),
        vz: Math.sin(ang) * spd,
        gravity: 6.2,
        life: rng.range(0.75, 1.35),
        startScale: rng.range(0.46, 0.74),
        endScale: 0.34,
        spin: rng.range(-5, 5),
        color: rng.pick(tints),
        additive: false,
      });
    }
  }

  function spawnOvenEmber(x, y, z, fireDirX) {
    for (let i = 0; i < 2; i += 1) {
      allocate({
        kind: 'ember',
        x: x + rng.range(-0.3, 0.3),
        y: y + rng.range(-0.35, 0.45),
        z: z + rng.range(-1.1, 1.1),
        vx: fireDirX * rng.range(7.5, 14.5),
        vy: rng.range(0.8, 3.2),
        vz: rng.range(-1.8, 1.8),
        gravity: -1.4,
        life: rng.range(0.42, 0.88),
        startScale: rng.range(0.42, 0.85),
        endScale: 0.08,
        color: rng.chance(0.5) ? 0xffb347 : 0xff5a1f,
        additive: true,
      });
    }
  }

  function spawnDustPuff(x, y, z) {
    allocate({
      kind: 'dust',
      x: x + rng.range(-0.25, 0.25),
      y: y + 0.08,
      z: z + rng.range(-0.25, 0.25),
      vx: rng.range(-0.8, 0.8),
      vy: rng.range(0.6, 1.6),
      vz: rng.range(-0.6, 0.6),
      gravity: -0.3,
      life: rng.range(0.35, 0.6),
      startScale: 0.48,
      endScale: 1.05,
      color: 0xe6d3b3,
      additive: false,
    });
  }

  function spawnSteamWisp(x, y, z, scale = 0.65) {
    allocate({
      kind: 'steam',
      x: x + rng.range(-0.25, 0.25),
      y,
      z: z + rng.range(-0.25, 0.25),
      vx: rng.range(-0.35, 0.55),
      vy: rng.range(1.2, 2.2),
      vz: rng.range(-0.35, 0.35),
      gravity: -0.25,
      life: rng.range(1.0, 1.8),
      startScale: scale,
      endScale: scale * 2.4,
      color: 0xdfd8e0,
      additive: false,
    });
  }

  function spawnChimneySmokePlume(x, y, z) {
    for (let i = 0; i < 7; i += 1) {
      const rise = i * 0.85;
      allocate({
        kind: 'steam',
        x: x + i * 0.28 + rng.range(-0.18, 0.18),
        y: y + rise,
        z: z + rng.range(-0.2, 0.2),
        vx: 0.45,
        vy: 0.9,
        vz: 0.08,
        gravity: 0,
        life: 2.2,
        startScale: 0.95 + i * 0.32,
        endScale: 1.85 + i * 0.36,
        color: 0xd9d4e0,
        additive: false,
      });
    }
  }

  function spawnAmbientWeather(focusX, focusZ, stageId) {
    if (stageId <= 1) {
      // Drifting autumn leaves kept near mid/low canopy height so they never clutter the sky or moon
      allocate({
        kind: 'leaf',
        x: focusX + rng.range(-10, 10),
        y: rng.range(1.1, 3.3),
        z: focusZ + rng.range(-16, 4),
        vx: rng.range(-1.1, 1.1),
        vy: rng.range(-0.9, -0.45),
        vz: rng.range(-0.6, 0.6),
        gravity: 0,
        life: rng.range(2.2, 3.8),
        startScale: rng.range(0.24, 0.38),
        endScale: 0.24,
        spin: rng.range(-2.6, 2.6),
        color: rng.chance(0.55) ? 0xf2a83b : 0xd46224,
        additive: false,
      });
    } else if (stageId === 3) {
      allocate({
        kind: 'ember',
        x: focusX + rng.range(-8.5, 8.5),
        y: rng.range(0.2, 1.8),
        z: focusZ + rng.range(-22, 6),
        vx: rng.range(-0.5, 0.5),
        vy: rng.range(1.5, 3.2),
        vz: rng.range(-0.5, 0.5),
        gravity: -0.4,
        life: rng.range(1.0, 1.8),
        startScale: rng.range(0.24, 0.44),
        endScale: 0.06,
        color: 0xff9b35,
        additive: true,
      });
    }
  }

  function spawnSnowfallCluster(centerX, centerZ, count = 48) {
    for (let i = 0; i < count; i += 1) {
      allocate({
        kind: 'snow',
        x: centerX + rng.range(-10, 10),
        y: rng.range(0.8, 8.2),
        z: centerZ + rng.range(-12, 4),
        vx: rng.range(-0.75, 0.75),
        vy: rng.range(-1.4, -0.55),
        vz: rng.range(-0.45, 0.45),
        gravity: 0,
        life: rng.range(2.4, 4.8),
        startScale: rng.range(0.18, 0.38),
        endScale: 0.18,
        color: 0xeaf6ff,
        additive: true,
      });
    }
  }

  function update(dt) {
    for (let i = 0; i < maxParticles; i += 1) {
      const p = pool[i];
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }
      const t = p.age / p.life;
      p.vy -= p.gravity * dt;
      if (p.kind === 'feather' || p.kind === 'leaf') {
        p.vx += Math.sin(p.age * 7 + p.swayPhase) * dt * 2.2;
        if (p.vy < -1.8) p.vy = -1.8;
      }
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y = Math.max(0.06, p.sprite.position.y + p.vy * dt);
      p.sprite.position.z += p.vz * dt;

      const s = p.startScale + (p.endScale - p.startScale) * t;
      p.sprite.scale.set(s, s, 1);
      p.sprite.material.rotation += p.spin * dt;
      p.sprite.material.opacity = t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.12) / 0.88);
    }
  }

  function clear() {
    for (let i = 0; i < maxParticles; i += 1) {
      pool[i].active = false;
      pool[i].sprite.visible = false;
    }
  }

  return {
    spawnFeatherBurst,
    spawnOvenEmber,
    spawnDustPuff,
    spawnSteamWisp,
    spawnChimneySmokePlume,
    spawnAmbientWeather,
    spawnSnowfallCluster,
    update,
    clear,
  };
}
