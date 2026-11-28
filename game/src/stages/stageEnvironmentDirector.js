// Orchestrates all 4 progressive 3D stages, obstacles, stealth cover, and distance visibility culling.

import * as THREE from 'three';
import { createProceduralPbrTextures } from './proceduralPbrTextures.js';
import { buildFarmyardStage } from './farmyardStageBuilder.js';
import { buildCornfieldStage } from './cornfieldStageBuilder.js';
import { buildBarnStage } from './barnStageBuilder.js';
import { buildKitchenStage } from './kitchenStageBuilder.js';
import { buildEscapeWindowBreakout } from './escapeWindowBreakout.js';

export function createStageEnvironmentDirector(scene, rng, stealthSystem) {
  const textures = createProceduralPbrTextures();
  const obstacles = [];

  const farmyard = buildFarmyardStage(scene, textures, rng, obstacles, stealthSystem);
  const cornfield = buildCornfieldStage(scene, textures, rng, obstacles, stealthSystem);
  const barn = buildBarnStage(scene, textures, rng, obstacles, stealthSystem);
  const kitchen = buildKitchenStage(scene, textures, rng, obstacles, stealthSystem);
  const escapeWindow = buildEscapeWindowBreakout(scene, textures);

  // Subtle warm golden ground bounce keeping outdoor grass, soil, and snow painterly and free of crushed blacks
  const goldenBounce = new THREE.AmbientLight(0xffe1c2, 0.24);
  scene.add(goldenBounce);

  function updateVisibility(focusZ, simTime, breakoutOpen = 0) {
    const dist = Math.max(0, -focusZ);
    farmyard.visible = dist < 395;
    cornfield.visible = dist > 205 && dist < 695;
    barn.visible = dist > 505 && dist < 995;
    kitchen.visible = dist > 805;
    escapeWindow.group.visible = dist > 1020;

    if (escapeWindow.group.visible) {
      escapeWindow.animateBreakout(breakoutOpen, simTime);
    }
  }

  return {
    textures,
    obstacles,
    farmyard,
    cornfield,
    barn,
    kitchen,
    escapeWindow,
    updateVisibility,
  };
}
