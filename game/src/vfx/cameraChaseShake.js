// Third-person 3/4 diorama chase camera with trauma screen shake and cinematic title/escape angles.

import * as THREE from 'three';

export function createCameraChaseShake(camera) {
  let trauma = 0;
  let shakeTime = 0;
  const currentPos = new THREE.Vector3(0, 6.4, 10.5);
  const currentLook = new THREE.Vector3(0, 1.0, -6.0);
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();

  function addTrauma(amount) {
    trauma = Math.min(1, trauma + amount);
  }

  function resetToPlay(playerState) {
    trauma = 0;
    currentPos.set(playerState.x * 0.58, playerState.y + 5.6, playerState.z + 10.8);
    currentLook.set(playerState.x * 0.45, playerState.y + 1.05, playerState.z - 6.8);
    camera.position.copy(currentPos);
    camera.lookAt(currentLook);
  }

  function updateChase(dt, playerState, farmerState) {
    shakeTime += dt;
    trauma = Math.max(0, trauma - dt * 1.9);

    const farmerDist = Math.abs(farmerState.z - playerState.z);
    const pullBack = farmerDist < 9 ? 1.2 : 0;

    desiredPos.set(
      playerState.x * 0.56,
      5.5 + playerState.y * 0.42 + pullBack * 0.35,
      playerState.z + 10.6 + pullBack,
    );
    desiredLook.set(
      playerState.x * 0.45,
      1.05 + playerState.y * 0.25,
      playerState.z - 7.4,
    );

    const smooth = Math.min(1, dt * 6.8);
    currentPos.lerp(desiredPos, smooth);
    currentLook.lerp(desiredLook, smooth);

    const shakeMag = trauma * trauma * 0.48;
    const sx = Math.sin(shakeTime * 42) * shakeMag;
    const sy = Math.cos(shakeTime * 51) * shakeMag * 0.7;

    camera.position.set(currentPos.x + sx, currentPos.y + sy, currentPos.z);
    camera.lookAt(currentLook.x + sx * 0.3, currentLook.y + sy * 0.3, currentLook.z);
  }

  function updateTitleDiorama(simTime) {
    const orbit = Math.sin(simTime * 0.32) * 0.45;
    camera.position.set(1.45 + orbit, 2.42, -0.35);
    camera.lookAt(-1.35, 1.62, -7.2);
  }

  function setFixedFraming(pos, lookAt) {
    trauma = 0;
    currentPos.set(pos[0], pos[1], pos[2]);
    currentLook.set(lookAt[0], lookAt[1], lookAt[2]);
    camera.position.copy(currentPos);
    camera.lookAt(currentLook);
  }

  return {
    addTrauma,
    resetToPlay,
    updateChase,
    updateTitleDiorama,
    setFixedFraming,
  };
}
