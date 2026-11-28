// High-contrast 3D billboarded alert icons (! spotted, ? decoy search) above the Farmer.

import * as THREE from 'three';
import { FARMER_AI_STATE } from './farmerChaseSearchCornerAI.js';

function createAlertBadgeTexture(symbol, bgColor, rimColor, textColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = rimColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = '900 78px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFarmerAlertIndicator(scene) {
  const texSpotted = createAlertBadgeTexture('!', '#d9281e', '#ffe082', '#fff8e7');
  const texSearch = createAlertBadgeTexture('?', '#d48817', '#fff0b3', '#fffdf5');

  const material = new THREE.SpriteMaterial({
    map: texSpotted,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.95, 0.95, 1);
  sprite.visible = false;
  scene.add(sprite);

  function update(farmerState, simTime) {
    const isAlert = farmerState.aiState !== FARMER_AI_STATE.PATROL_SEARCH;
    const isConfused = Boolean(farmerState.investigateDecoy) || farmerState.confusedTimer > 0;

    if (!isAlert && !isConfused) {
      sprite.visible = false;
      return;
    }

    sprite.visible = true;
    material.map = isAlert ? texSpotted : texSearch;
    const pulse = 1 + Math.sin(simTime * (isAlert ? 14 : 7)) * 0.12;
    const size = isAlert ? 1.05 * pulse : 0.92 * pulse;
    sprite.scale.set(size, size, 1);
    sprite.position.set(
      farmerState.x,
      3.08 + Math.sin(simTime * 8) * 0.08,
      farmerState.z,
    );
  }

  return {
    sprite,
    update,
  };
}
