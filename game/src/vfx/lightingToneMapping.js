// Brightened golden-dusk painterly 3D lighting rig with warm fill and crisp Turkey rim spotlight.

import * as THREE from 'three';

export function createLightingToneMappingRig(scene) {
  const hemiLight = new THREE.HemisphereLight(0xb6b8e8, 0x6b4e38, 1.24);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffd6ad, 1.68);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 68;
  const d = 22;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const rimLight = new THREE.DirectionalLight(0xffb866, 1.12);
  rimLight.position.set(-10, 8, -14);
  scene.add(rimLight);
  scene.add(rimLight.target);

  // Dedicated warm accent light keeping the Turkey silhouette gleaming clearly across all stages
  const turkeyRimLight = new THREE.PointLight(0xffd996, 8.5, 11.0, 1.35);
  scene.add(turkeyRimLight);

  const targetBg = new THREE.Color(0x3b334f);
  const targetHemiSky = new THREE.Color(0xb6b8e8);
  const targetSun = new THREE.Color(0xffd6ad);
  const targetRim = new THREE.Color(0xffb866);

  function updateForStage(stageConfig, focusX, focusZ, dt = 0.016, snap = false) {
    const blend = snap ? 1 : Math.min(1, dt * 2.4);

    targetBg.setHex(stageConfig.fogColor);
    targetHemiSky.setHex(stageConfig.ambientColor);
    targetSun.setHex(stageConfig.sunColor);
    targetRim.setHex(stageConfig.warmAccent);

    scene.background.lerp(targetBg, blend);
    if (scene.fog) {
      scene.fog.color.lerp(targetBg, blend);
      scene.fog.near += (stageConfig.fogNear - scene.fog.near) * blend;
      scene.fog.far += (stageConfig.fogFar - scene.fog.far) * blend;
    }

    hemiLight.color.lerp(targetHemiSky, blend);
    hemiLight.intensity += (stageConfig.ambientIntensity + 0.34 - hemiLight.intensity) * blend;
    keyLight.color.lerp(targetSun, blend);
    keyLight.intensity += (stageConfig.sunIntensity - keyLight.intensity) * blend;
    rimLight.color.lerp(targetRim, blend);
    rimLight.intensity = stageConfig.id === 3 ? 1.45 : 1.10;

    turkeyRimLight.position.set(focusX + 1.2, 2.8, focusZ + 1.8);
    turkeyRimLight.intensity = stageConfig.id >= 2 ? 15.0 : 8.5;

    keyLight.position.set(focusX + 12, 22, focusZ + 12);
    keyLight.target.position.set(focusX, 0, focusZ - 6);
    keyLight.target.updateMatrixWorld();

    rimLight.position.set(focusX - 11, 7.5, focusZ - 16);
    rimLight.target.position.set(focusX, 0.8, focusZ);
    rimLight.target.updateMatrixWorld();
  }

  return {
    hemiLight,
    keyLight,
    rimLight,
    turkeyRimLight,
    updateForStage,
  };
}
