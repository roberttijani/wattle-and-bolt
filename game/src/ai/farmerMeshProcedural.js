// Articulated 3D procedural Farmer with textured straw hat, rich plaid flannel, warm rim glow, and roasting pan.

import * as THREE from 'three';

function createFlannelPlaidTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b52e20';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(22, 34, 24, 0.52)';
  for (let i = 0; i < 128; i += 32) {
    ctx.fillRect(i, 0, 11, 128);
    ctx.fillRect(0, i, 128, 11);
  }
  ctx.fillStyle = 'rgba(248, 194, 86, 0.56)';
  for (let i = 16; i < 128; i += 32) {
    ctx.fillRect(i, 0, 4, 128);
    ctx.fillRect(0, i, 128, 4);
  }
  ctx.fillStyle = 'rgba(255, 232, 178, 0.25)';
  for (let i = 18; i < 128; i += 32) {
    ctx.fillRect(i, 0, 1.5, 128);
    ctx.fillRect(0, i, 128, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWovenStrawTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#dfb054';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? '#f0ca72' : '#c48f34';
    ctx.fillRect(0, y, 128, 3);
    for (let x = (y % 12 === 0 ? 0 : 6); x < 128; x += 12) {
      ctx.fillStyle = 'rgba(130, 82, 22, 0.34)';
      ctx.fillRect(x, y, 5, 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildProceduralFarmerMesh() {
  const root = new THREE.Group();
  root.name = 'FarmerPursuer';

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 1.02;
  root.add(torsoPivot);

  const matFlannel = new THREE.MeshStandardMaterial({
    map: createFlannelPlaidTexture(),
    roughness: 0.78,
  });
  const matDenim = new THREE.MeshStandardMaterial({
    color: 0x2b456e,
    roughness: 0.82,
  });
  const matApron = new THREE.MeshStandardMaterial({
    color: 0xf4ecdc,
    roughness: 0.74,
  });
  const matSkin = new THREE.MeshStandardMaterial({
    color: 0xe3a87d,
    roughness: 0.60,
  });
  const matStraw = new THREE.MeshStandardMaterial({
    map: createWovenStrawTexture(),
    color: 0xf2c872,
    roughness: 0.84,
  });
  const matHatBand = new THREE.MeshStandardMaterial({
    color: 0xa6261a,
    roughness: 0.68,
  });
  const matBoot = new THREE.MeshStandardMaterial({
    color: 0x3b2418,
    roughness: 0.72,
  });
  const matIron = new THREE.MeshStandardMaterial({
    color: 0x2f3238,
    roughness: 0.38,
    metalness: 0.80,
  });
  const matCopper = new THREE.MeshStandardMaterial({
    color: 0xd9763b,
    roughness: 0.30,
    metalness: 0.76,
  });
  const matBrass = new THREE.MeshStandardMaterial({
    color: 0xf2bc4c,
    roughness: 0.32,
    metalness: 0.82,
  });
  const matLanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe89c,
    emissive: 0xffaa28,
    emissiveIntensity: 2.8,
    roughness: 0.18,
  });
  const matHair = new THREE.MeshStandardMaterial({
    color: 0x5c331c,
    roughness: 0.8,
  });

  // Broad farmer chest, denim overalls, brass buttons, and chef apron
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 0.56), matFlannel);
  chest.position.y = 0.38;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torsoPivot.add(chest);

  const overallsBib = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.60), matDenim);
  overallsBib.position.set(0, 0.22, -0.01);
  overallsBib.castShadow = true;
  torsoPivot.add(overallsBib);

  for (const bx of [-0.21, 0.21]) {
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), matBrass);
    button.rotation.x = Math.PI * 0.5;
    button.position.set(bx, 0.48, -0.32);
    torsoPivot.add(button);
  }

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.82, 0.08), matApron);
  apron.position.set(0, 0.02, -0.32);
  apron.castShadow = true;
  torsoPivot.add(apron);

  // Head with mustache, scowl, and sculpted woven wide-brimmed straw hat
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.94, 0);
  torsoPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12), matSkin);
  head.position.y = 0.16;
  head.castShadow = true;
  headGroup.add(head);

  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.075, 0.10), matHair);
  mustache.position.set(0, 0.08, -0.27);
  headGroup.add(mustache);

  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.06), matHair);
    brow.position.set(side * 0.10, 0.23, -0.26);
    brow.rotation.z = side * 0.26;
    headGroup.add(brow);
  }

  // Sculpted straw hat with rolled upturned rim and crimson ribbon band
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.065, 24), matStraw);
  hatBrim.position.y = 0.35;
  hatBrim.rotation.x = 0.07;
  hatBrim.castShadow = true;
  headGroup.add(hatBrim);

  const hatEdge = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.036, 8, 24), matStraw);
  hatEdge.rotation.x = Math.PI * 0.5 + 0.07;
  hatEdge.position.y = 0.36;
  headGroup.add(hatEdge);

  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.30, 18), matStraw);
  hatCrown.position.y = 0.50;
  hatCrown.castShadow = true;
  headGroup.add(hatCrown);

  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.36, 0.075, 18), matHatBand);
  hatBand.position.y = 0.40;
  headGroup.add(hatBand);

  // Left arm holding glowing brass farm lantern + local warm rim light illuminating Farmer in twilight
  const lanternArm = new THREE.Group();
  lanternArm.position.set(-0.56, 0.70, -0.05);
  torsoPivot.add(lanternArm);

  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.68, 10), matFlannel);
  leftSleeve.position.set(0, -0.28, -0.14);
  leftSleeve.rotation.x = 0.45;
  leftSleeve.castShadow = true;
  lanternArm.add(leftSleeve);

  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-0.04, -0.56, -0.44);
  lanternArm.add(lanternGroup);

  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 8), matIron);
  lanternCap.position.y = 0.18;
  lanternGroup.add(lanternCap);

  const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.26, 10), matLanternGlow);
  lanternGroup.add(lanternGlass);

  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.09, 8), matIron);
  lanternBase.position.y = -0.17;
  lanternGroup.add(lanternBase);

  const warmCarryGlow = new THREE.PointLight(0xffb856, 7.5, 6.5, 1.5);
  warmCarryGlow.position.set(0.15, 0.35, -0.18);
  lanternGroup.add(warmCarryGlow);

  // Right arm swinging copper Thanksgiving roasting pan
  const panArm = new THREE.Group();
  panArm.position.set(0.56, 0.70, -0.05);
  torsoPivot.add(panArm);

  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.68, 10), matFlannel);
  rightSleeve.position.set(0, -0.28, -0.12);
  rightSleeve.rotation.x = 0.42;
  rightSleeve.castShadow = true;
  panArm.add(rightSleeve);

  const panGroup = new THREE.Group();
  panGroup.position.set(0.06, -0.54, -0.46);
  panArm.add(panGroup);

  const panHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.44, 8), matIron);
  panHandle.rotation.x = Math.PI * 0.5;
  panHandle.position.z = -0.12;
  panGroup.add(panHandle);

  const roastingPan = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.68), matCopper);
  roastingPan.position.set(0, 0.02, -0.54);
  roastingPan.castShadow = true;
  panGroup.add(roastingPan);

  const panInterior = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.58), matIron);
  panInterior.position.set(0, 0.07, -0.54);
  panGroup.add(panInterior);

  // Legs and heavy work boots
  function createLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.24, 0.96, 0);

    const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.68, 10), matDenim);
    pant.position.y = -0.34;
    pant.castShadow = true;
    legPivot.add(pant);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.40), matBoot);
    boot.position.set(0, -0.82, -0.06);
    boot.castShadow = true;
    legPivot.add(boot);
    return legPivot;
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);
  root.add(leftLeg);
  root.add(rightLeg);

  return {
    root,
    torsoPivot,
    headGroup,
    lanternArm,
    lanternGroup,
    panArm,
    leftLeg,
    rightLeg,
  };
}
