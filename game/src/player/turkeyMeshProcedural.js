// Articulated 3D procedural Turkey rig with 11-feather tail fan, bobbing wattle, and flapping wings.

import * as THREE from 'three';

export function buildProceduralTurkeyMesh() {
  const root = new THREE.Group();
  root.name = 'TurkeyHero';

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.62;
  root.add(bodyPivot);

  const matChestnut = new THREE.MeshStandardMaterial({
    color: 0x6f3518,
    roughness: 0.72,
    metalness: 0.04,
  });
  const matBreast = new THREE.MeshStandardMaterial({
    color: 0x9c5529,
    roughness: 0.68,
    metalness: 0.05,
  });
  const matHeadSkin = new THREE.MeshStandardMaterial({
    color: 0x4c799b,
    roughness: 0.52,
    metalness: 0.06,
  });
  const matWattle = new THREE.MeshStandardMaterial({
    color: 0xe62626,
    emissive: 0x4a0808,
    emissiveIntensity: 0.45,
    roughness: 0.38,
  });
  const matBeak = new THREE.MeshStandardMaterial({
    color: 0xf4a828,
    roughness: 0.42,
    metalness: 0.08,
  });
  const matFoot = new THREE.MeshStandardMaterial({
    color: 0xd98a1e,
    roughness: 0.55,
  });
  const matEyeWhite = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.25 });
  const matPupil = new THREE.MeshStandardMaterial({ color: 0x10131a, roughness: 0.2 });

  // Plump feathered torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 14), matChestnut);
  torso.scale.set(0.95, 0.86, 1.18);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), matBreast);
  breast.position.set(0, -0.05, -0.26);
  breast.scale.set(0.92, 0.82, 0.86);
  breast.castShadow = true;
  bodyPivot.add(breast);

  // Articulated neck and head assembly (local forward = -Z)
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.24, -0.44);
  bodyPivot.add(neckGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.44, 12), matHeadSkin);
  neck.position.set(0, 0.16, -0.06);
  neck.rotation.x = 0.22;
  neck.castShadow = true;
  neckGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), matHeadSkin);
  head.position.set(0, 0.40, -0.14);
  head.scale.set(0.92, 0.96, 1.05);
  head.castShadow = true;
  neckGroup.add(head);

  // Expressive eyes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), matEyeWhite);
    eye.position.set(side * 0.135, 0.45, -0.26);
    neckGroup.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), matPupil);
    pupil.position.set(side * 0.155, 0.455, -0.31);
    neckGroup.add(pupil);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.04), matChestnut);
    brow.position.set(side * 0.13, 0.525, -0.27);
    brow.rotation.z = side * -0.22;
    neckGroup.add(brow);
  }

  // Curved golden beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), matBeak);
  beak.position.set(0, 0.37, -0.39);
  beak.rotation.x = -Math.PI * 0.56;
  beak.castShadow = true;
  neckGroup.add(beak);

  // Vivid bobbing scarlet wattle and snood
  const wattleGroup = new THREE.Group();
  wattleGroup.position.set(0, 0.31, -0.30);
  neckGroup.add(wattleGroup);

  const wattleMain = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), matWattle);
  wattleMain.position.set(0, -0.12, -0.04);
  wattleMain.scale.set(0.75, 1.45, 0.72);
  wattleGroup.add(wattleMain);

  const wattleBump = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), matWattle);
  wattleBump.position.set(0, -0.22, -0.02);
  wattleGroup.add(wattleBump);

  const snood = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 8), matWattle);
  snood.position.set(0.03, 0.42, -0.38);
  snood.rotation.x = -Math.PI * 0.72;
  snood.rotation.z = -0.28;
  neckGroup.add(snood);

  // Signature 11-feather multi-color Thanksgiving tail fan
  const tailFanGroup = new THREE.Group();
  tailFanGroup.position.set(0, 0.14, 0.42);
  tailFanGroup.rotation.x = -0.34;
  bodyPivot.add(tailFanGroup);

  const featherPalette = [0x582112, 0xb84619, 0xe07a22, 0x7c2d12, 0xd4621d];
  const featherTipMat = new THREE.MeshStandardMaterial({
    color: 0xf7e1b5,
    roughness: 0.62,
  });
  const featherBandMat = new THREE.MeshStandardMaterial({
    color: 0x2c140e,
    roughness: 0.7,
  });

  const featherCount = 11;
  for (let i = 0; i < featherCount; i += 1) {
    const t = i / (featherCount - 1);
    const angle = (t - 0.5) * 2.15;
    const length = 0.88 + Math.cos((t - 0.5) * Math.PI) * 0.26;
    const holder = new THREE.Group();
    holder.rotation.z = -angle;
    holder.position.z = Math.abs(t - 0.5) * 0.08;

    const fMat = new THREE.MeshStandardMaterial({
      color: featherPalette[i % featherPalette.length],
      roughness: 0.66,
      metalness: 0.04,
    });
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, length, 0.038), fMat);
    blade.position.y = length * 0.5;
    blade.castShadow = true;
    holder.add(blade);

    const band = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.09, 0.044), featherBandMat);
    band.position.y = length * 0.78;
    holder.add(band);

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.13, 0.046), featherTipMat);
    tip.position.y = length * 0.93;
    holder.add(tip);

    tailFanGroup.add(holder);
  }

  // Flapping left and right wings
  function createWing(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.46, 0.06, -0.04);
    const mainWing = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), matChestnut);
    mainWing.scale.set(0.35, 0.72, 1.25);
    mainWing.position.set(side * 0.08, -0.05, 0.08);
    mainWing.castShadow = true;
    pivot.add(mainWing);

    const accentFeather = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.56), matBreast);
    accentFeather.position.set(side * 0.14, -0.09, 0.18);
    accentFeather.rotation.z = side * 0.2;
    pivot.add(accentFeather);
    return pivot;
  }

  const leftWing = createWing(-1);
  const rightWing = createWing(1);
  bodyPivot.add(leftWing);
  bodyPivot.add(rightWing);

  // Articulated legs and 3-toed feet
  function createLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.21, 0.42, 0.02);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.42, 8), matFoot);
    shin.position.y = -0.21;
    shin.castShadow = true;
    legPivot.add(shin);

    for (const toeAngle of [-0.36, 0, 0.36]) {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.22), matFoot);
      toe.position.set(Math.sin(toeAngle) * 0.05, -0.40, -0.09);
      toe.rotation.y = toeAngle;
      legPivot.add(toe);
    }
    return legPivot;
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);
  root.add(leftLeg);
  root.add(rightLeg);

  return {
    root,
    bodyPivot,
    neckGroup,
    wattleGroup,
    tailFanGroup,
    leftWing,
    rightWing,
    leftLeg,
    rightLeg,
    materials: [matChestnut, matBreast, matHeadSkin],
  };
}
