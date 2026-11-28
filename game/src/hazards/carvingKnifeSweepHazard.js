// Gleaming Thanksgiving Carving Knife sweep hazard with glowing red floor telegraph and motion arc.

import * as THREE from 'three';

export function createCarvingKnifeSweepHazard(scene, telegraphSystem, config) {
  const z = config.z;
  const centerX = config.centerX || 0;
  const sweepHalfWidth = config.sweepHalfWidth || 4.8;
  const speed = config.speed || 2.15;
  const phaseOffset = config.phaseOffset || 0;

  const pivotGroup = new THREE.Group();
  pivotGroup.position.set(centerX, 4.9, z);
  scene.add(pivotGroup);

  const matSteel = new THREE.MeshStandardMaterial({
    color: 0xe6eef6,
    emissive: 0x385068,
    emissiveIntensity: 0.32,
    roughness: 0.14,
    metalness: 0.92,
  });
  const matEdge = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x99d0ff,
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.96,
  });
  const matWalnut = new THREE.MeshStandardMaterial({
    color: 0x422214,
    roughness: 0.65,
  });
  const matBrass = new THREE.MeshStandardMaterial({
    color: 0xdca03a,
    roughness: 0.3,
    metalness: 0.85,
  });

  // Pendulum arm holding giant gleaming Thanksgiving carving knife
  const armGroup = new THREE.Group();
  pivotGroup.add(armGroup);

  const mountRod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 8), matBrass);
  mountRod.position.y = -1.18;
  armGroup.add(mountRod);

  const knifeAssembly = new THREE.Group();
  knifeAssembly.position.set(0, -3.55, 0);
  armGroup.add(knifeAssembly);

  // Riveted walnut handle
  const handle = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.22), matWalnut);
  handle.position.set(-1.35, 0.14, 0);
  handle.castShadow = true;
  knifeAssembly.add(handle);

  for (const rx of [-1.68, -1.35, -1.02]) {
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.25, 8), matBrass);
    rivet.rotation.x = Math.PI * 0.5;
    rivet.position.set(rx, 0.14, 0);
    knifeAssembly.add(rivet);
  }

  // Brass bolster
  const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.42, 0.24), matBrass);
  bolster.position.set(-0.70, 0.10, 0);
  knifeAssembly.add(bolster);

  // Gleaming chef carving blade built from custom extruded/shaped geometry
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.62, 0.28);
  bladeShape.lineTo(2.35, 0.26);
  bladeShape.quadraticCurveTo(2.95, 0.22, 3.25, -0.05);
  bladeShape.quadraticCurveTo(2.45, -0.34, 0.65, -0.32);
  bladeShape.lineTo(-0.62, -0.26);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.035);
  const bladeMesh = new THREE.Mesh(bladeGeo, matSteel);
  bladeMesh.castShadow = true;
  knifeAssembly.add(bladeMesh);

  // Luminous razor edge highlight strip
  const edgeHighlight = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.06, 0.12), matEdge);
  edgeHighlight.position.set(1.18, -0.29, 0);
  knifeAssembly.add(edgeHighlight);

  // Sweep slash arc ribbon trailing behind the knife
  const arcGeo = new THREE.RingGeometry(3.15, 4.15, 24, 1, -Math.PI * 0.72, Math.PI * 0.44);
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0xff5a36,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const slashArc = new THREE.Mesh(arcGeo, arcMat);
  slashArc.position.set(0, 0, 0.02);
  pivotGroup.add(slashArc);

  // Red floor danger telegraph stripe right beneath the knife sweep
  const telegraph = telegraphSystem.createFloorTelegraph(sweepHalfWidth * 2 + 1.2, 1.55, 'knife');
  telegraph.position.set(centerX, 0.06, z);
  scene.add(telegraph);

  let forcedAngle = null;
  let lastSwingDir = 1;
  let lastCloseCallCycle = -1;

  function setForcedAngle(rad) {
    forcedAngle = rad;
  }

  function update(dt, simTime, playerState, callbacks) {
    const distZ = Math.abs(z - playerState.z);
    const visible = distZ < 70;
    pivotGroup.visible = visible;
    telegraph.visible = visible;
    if (!visible) return { hit: false, closeCall: false };

    const phase = simTime * speed + phaseOffset;
    const angle = forcedAngle !== null ? forcedAngle : Math.sin(phase) * 0.96;
    const angularVel = forcedAngle !== null ? 1.8 : Math.cos(phase) * speed;

    armGroup.rotation.z = angle;
    knifeAssembly.rotation.z = -angle * 0.35;
    slashArc.rotation.z = angle * 0.55;

    const swingDir = angularVel >= 0 ? 1 : -1;
    if (swingDir !== lastSwingDir && distZ < 24 && forcedAngle === null) {
      lastSwingDir = swingDir;
      if (callbacks && callbacks.onKnifeWhoosh) callbacks.onKnifeWhoosh(z);
    }

    const lowFactor = Math.max(0, 1 - Math.abs(angle) / 0.85);
    arcMat.opacity = 0.22 + lowFactor * 0.45;
    telegraphSystem.pulseTelegraph(telegraph, 0.42 + lowFactor * 0.52, simTime);

    // Compute world position of blade belly at radius ~3.75m down from pivot y=4.9
    const bladeWorldX = centerX + Math.sin(angle) * 3.75;
    const bladeWorldY = 4.9 - Math.cos(angle) * 3.75;

    const cycleId = Math.floor(phase / Math.PI);
    let hit = false;
    let closeCall = false;

    if (distZ < 1.35) {
      const dx = Math.abs(playerState.x - bladeWorldX);
      const bladeClearHeight = bladeWorldY - 0.35;
      const inBladeHeight = playerState.y + 0.92 >= bladeClearHeight && playerState.y <= bladeWorldY + 0.45;
      if (dx < 1.32 && distZ < 0.72 && inBladeHeight) {
        hit = true;
      } else if (dx < 2.55 && distZ < 1.25 && lastCloseCallCycle !== cycleId) {
        lastCloseCallCycle = cycleId;
        closeCall = true;
      }
    }

    return { hit, closeCall, bladeWorldX, bladeWorldY };
  }

  return {
    z,
    pivotGroup,
    telegraph,
    setForcedAngle,
    update,
  };
}
