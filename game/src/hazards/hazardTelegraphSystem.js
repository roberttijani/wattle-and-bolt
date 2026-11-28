// High-contrast floor danger telegraphs for carving knives, oven heat waves, and rolling barrels.

import * as THREE from 'three';

function createHazardStripeTexture(baseColor, stripeColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = stripeColor;
  ctx.lineWidth = 18;
  for (let i = -128; i < 256; i += 36) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
  }
  // Crisp outer danger border
  ctx.strokeStyle = 'rgba(255, 224, 130, 0.92)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 122, 122);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHazardTelegraphSystem() {
  const knifeTex = createHazardStripeTexture('rgba(195, 24, 24, 0.56)', 'rgba(255, 110, 48, 0.85)');
  const ovenTex = createHazardStripeTexture('rgba(220, 74, 18, 0.48)', 'rgba(255, 194, 64, 0.85)');
  const barrelTex = createHazardStripeTexture('rgba(180, 110, 28, 0.34)', 'rgba(255, 208, 92, 0.65)');

  function createFloorTelegraph(width, depth, kind = 'knife') {
    const tex = kind === 'oven' ? ovenTex : kind === 'barrel' ? barrelTex : knifeTex;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const geo = new THREE.PlaneGeometry(width, depth);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.055;
    return mesh;
  }

  function pulseTelegraph(mesh, intensity, simTime) {
    const flicker = 0.78 + Math.sin(simTime * 16) * 0.22;
    mesh.material.opacity = Math.max(0.08, Math.min(0.95, intensity * flicker));
  }

  return {
    createFloorTelegraph,
    pulseTelegraph,
  };
}
