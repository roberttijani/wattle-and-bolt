// Procedural Canvas PBR textures (seamless frost meadow, aged terracotta tiles, hearth brick, clapboard, snow).

import * as THREE from 'three';

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

function makeHashRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawWrappedRect(ctx, x, y, w, h, size) {
  for (const ox of [-size, 0, size]) {
    for (const oy of [-size, 0, size]) {
      if (x + ox + w >= 0 && x + ox <= size && y + oy + h >= 0 && y + oy <= size) {
        ctx.fillRect(x + ox, y + oy, w, h);
      }
    }
  }
}

function toTiledTexture(canvas, repX, repY, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralPbrTextures() {
  // 1. Seamless frost-dusted autumn meadow grass with scattered golden leaves and soft AO (zero tiling seams)
  const grass = makeCanvas(256);
  const gRng = makeHashRng(101);
  grass.ctx.fillStyle = '#26382b';
  grass.ctx.fillRect(0, 0, 256, 256);

  // Soft seamless moss & cool-frost mottling clouds
  for (let i = 0; i < 42; i += 1) {
    const cx = gRng() * 256;
    const cy = gRng() * 256;
    const rad = 22 + gRng() * 34;
    const coolFrost = gRng() < 0.38;
    const tint = coolFrost ? 'rgba(92, 118, 134, 0.16)' : gRng() < 0.5 ? 'rgba(54, 78, 52, 0.24)' : 'rgba(26, 36, 28, 0.22)';
    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        const px = cx + ox;
        const py = cy + oy;
        if (px + rad < 0 || px - rad > 256 || py + rad < 0 || py - rad > 256) continue;
        const grad = grass.ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0.0, tint);
        grad.addColorStop(1.0, 'rgba(38, 56, 43, 0.0)');
        grass.ctx.fillStyle = grad;
        grass.ctx.beginPath();
        grass.ctx.arc(px, py, rad, 0, Math.PI * 2);
        grass.ctx.fill();
      }
    }
  }

  // Organic grass blades & subtle frost tips
  for (let i = 0; i < 900; i += 1) {
    const x = gRng() * 256;
    const y = gRng() * 256;
    const r = gRng();
    grass.ctx.fillStyle = r < 0.14 ? 'rgba(130, 158, 174, 0.34)' : r < 0.55 ? '#314936' : '#1e2e22';
    drawWrappedRect(grass.ctx, x, y, 2, 4 + gRng() * 4, 256);
  }

  // Scattered fallen golden-amber and russet autumn leaves
  for (let i = 0; i < 75; i += 1) {
    const x = gRng() * 256;
    const y = gRng() * 256;
    const c = gRng();
    grass.ctx.fillStyle = c < 0.4 ? '#b86824' : c < 0.75 ? '#d49534' : '#8f391b';
    drawWrappedRect(grass.ctx, x, y, 4 + gRng() * 3, 3 + gRng() * 3, 256);
  }
  const frostGrassMap = toTiledTexture(grass.canvas, 7, 46, true);

  // 2. Furrowed twilight cornfield harvest soil with warm straw husks
  const soil = makeCanvas(256);
  const sRng = makeHashRng(202);
  soil.ctx.fillStyle = '#332318';
  soil.ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    const ridgeGrad = soil.ctx.createLinearGradient(x, 0, x + 32, 0);
    ridgeGrad.addColorStop(0.0, '#241810');
    ridgeGrad.addColorStop(0.5, '#432f20');
    ridgeGrad.addColorStop(1.0, '#241810');
    soil.ctx.fillStyle = ridgeGrad;
    soil.ctx.fillRect(x, 0, 32, 256);
  }
  for (let i = 0; i < 360; i += 1) {
    const x = sRng() * 256;
    const y = sRng() * 256;
    soil.ctx.fillStyle = sRng() < 0.28 ? 'rgba(196, 152, 74, 0.55)' : 'rgba(84, 58, 38, 0.45)';
    drawWrappedRect(soil.ctx, x, y, 5 + sRng() * 4, 2, 256);
  }
  const cornSoilMap = toTiledTexture(soil.canvas, 6, 70, true);

  // 3. Weathered cedar barn planks
  const wood = makeCanvas(256);
  const wRng = makeHashRng(303);
  wood.ctx.fillStyle = '#6c4226';
  wood.ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row += 1) {
    const y = row * 32;
    wood.ctx.fillStyle = row % 2 === 0 ? '#74482a' : '#5f3920';
    wood.ctx.fillRect(0, y, 256, 30);
    wood.ctx.fillStyle = '#2b180d';
    wood.ctx.fillRect(0, y + 30, 256, 2);
    for (let g = 0; g < 16; g += 1) {
      wood.ctx.fillStyle = 'rgba(40, 20, 10, 0.22)';
      wood.ctx.fillRect(wRng() * 230, y + 3 + wRng() * 22, 24 + wRng() * 22, 2);
    }
  }
  const barnWoodMap = toTiledTexture(wood.canvas, 6, 70, true);
  const fenceWoodMap = toTiledTexture(wood.canvas, 2, 1, true);

  // 4. Aged muted terracotta and warm parchment kitchen tiles with subtle grout
  const tile = makeCanvas(256);
  const tRng = makeHashRng(404);
  const cell = 64;
  for (let gy = 0; gy < 4; gy += 1) {
    for (let gx = 0; gx < 4; gx += 1) {
      const terracotta = (gx + gy) % 2 === 0;
      const base = terracotta
        ? (gx % 2 === 0 ? '#8c533c' : '#7e4834')
        : (gy % 2 === 0 ? '#b79c7d' : '#aa8e70');
      tile.ctx.fillStyle = base;
      tile.ctx.fillRect(gx * cell, gy * cell, cell, cell);

      // Soft warm inner sheen and subtle aged speckles
      tile.ctx.fillStyle = terracotta ? 'rgba(235, 178, 134, 0.12)' : 'rgba(255, 242, 220, 0.16)';
      tile.ctx.fillRect(gx * cell + 5, gy * cell + 5, cell - 10, cell - 10);
      for (let sp = 0; sp < 14; sp += 1) {
        tile.ctx.fillStyle = sp % 2 === 0 ? 'rgba(60, 34, 24, 0.12)' : 'rgba(255, 232, 200, 0.10)';
        tile.ctx.fillRect(gx * cell + 4 + tRng() * (cell - 8), gy * cell + 4 + tRng() * (cell - 8), 3, 3);
      }
      tile.ctx.strokeStyle = '#473228';
      tile.ctx.lineWidth = 3;
      tile.ctx.strokeRect(gx * cell + 1.5, gy * cell + 1.5, cell - 3, cell - 3);
    }
  }
  const kitchenTileMap = toTiledTexture(tile.canvas, 7, 82, true);

  // 5. Soft earthy warm hearth-brick wall texture
  const brick = makeCanvas(256);
  const bRng = makeHashRng(505);
  brick.ctx.fillStyle = '#3c2d25';
  brick.ctx.fillRect(0, 0, 256, 256);
  const bH = 32;
  const bW = 64;
  const brickTones = ['#6f3b2c', '#633326', '#7b4634', '#5c2f24'];
  for (let row = 0; row < 8; row += 1) {
    const offset = (row % 2) * (bW / 2);
    for (let col = -1; col < 5; col += 1) {
      brick.ctx.fillStyle = brickTones[Math.floor(bRng() * brickTones.length)];
      brick.ctx.fillRect(col * bW + offset + 3, row * bH + 3, bW - 6, bH - 6);
      brick.ctx.fillStyle = 'rgba(255, 214, 178, 0.08)';
      brick.ctx.fillRect(col * bW + offset + 4, row * bH + 4, bW - 8, 5);
    }
  }
  const brickHearthMap = toTiledTexture(brick.canvas, 42, 2, true);

  // 6. Golden haystack straw texture
  const hay = makeCanvas(256);
  const hRng = makeHashRng(606);
  hay.ctx.fillStyle = '#c48d2b';
  hay.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 540; i += 1) {
    const x = hRng() * 256;
    const y = hRng() * 256;
    hay.ctx.strokeStyle = i % 3 === 0 ? '#efc55c' : i % 2 === 0 ? '#9c6a1b' : '#dca73d';
    hay.ctx.lineWidth = 2.2;
    hay.ctx.beginPath();
    hay.ctx.moveTo(x, y);
    hay.ctx.lineTo(x + (hRng() - 0.5) * 18, y + 18);
    hay.ctx.stroke();
  }
  const hayStrawMap = toTiledTexture(hay.canvas, 2, 2, true);

  // 7. End-grain maple butcher block
  const butcher = makeCanvas(256);
  butcher.ctx.fillStyle = '#c6935e';
  butcher.ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 64) {
      const shade = ((x + y) / 32) % 3;
      butcher.ctx.fillStyle = shade === 0 ? '#d2a16b' : shade === 1 ? '#be8952' : '#c9945c';
      butcher.ctx.fillRect(x + 1, y + 1, 62, 30);
    }
  }
  const butcherBlockMap = toTiledTexture(butcher.canvas, 2, 2, true);

  // 8. Moonlit wind-swept snow texture for Escape Window exterior
  const snow = makeCanvas(256);
  const snRng = makeHashRng(707);
  snow.ctx.fillStyle = '#b6cde4';
  snow.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 36; i += 1) {
    const cx = snRng() * 256;
    const cy = snRng() * 256;
    const r = 24 + snRng() * 44;
    const grad = snow.ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    grad.addColorStop(0.0, i % 2 === 0 ? 'rgba(236, 246, 255, 0.45)' : 'rgba(128, 158, 198, 0.30)');
    grad.addColorStop(1.0, 'rgba(182, 205, 228, 0.0)');
    snow.ctx.fillStyle = grad;
    snow.ctx.beginPath();
    snow.ctx.arc(cx, cy, r, 0, Math.PI * 2);
    snow.ctx.fill();
  }
  for (let i = 0; i < 240; i += 1) {
    snow.ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    snow.ctx.fillRect(snRng() * 256, snRng() * 256, 2, 2);
  }
  const moonSnowMap = toTiledTexture(snow.canvas, 6, 4, true);

  // 9. Rustic weathered red farmhouse clapboard siding
  const clap = makeCanvas(256);
  clap.ctx.fillStyle = '#73281d';
  clap.ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) {
    const grad = clap.ctx.createLinearGradient(0, y, 0, y + 22);
    grad.addColorStop(0.0, '#853022');
    grad.addColorStop(0.84, '#6b2319');
    grad.addColorStop(1.0, '#3a120c');
    clap.ctx.fillStyle = grad;
    clap.ctx.fillRect(0, y, 256, 22);
  }
  const farmhouseClapboardMap = toTiledTexture(clap.canvas, 3, 2, true);

  return {
    frostGrassMap,
    cornSoilMap,
    barnWoodMap,
    fenceWoodMap,
    kitchenTileMap,
    brickHearthMap,
    hayStrawMap,
    butcherBlockMap,
    moonSnowMap,
    farmhouseClapboardMap,
  };
}
