// Stage 2 (300m to 600m): Lush autumn Cornfield corridor with multi-blade curved cornstalks, pumpkins, scarecrows, and haystacks.

import * as THREE from 'three';
import { CORRIDOR_HALF_WIDTH } from '../core/gameConstants.js';

export function buildCornfieldStage(scene, textures, rng, obstacles, stealthSystem) {
  const group = new THREE.Group();
  group.name = 'Stage2_TwilightCornfield';
  scene.add(group);

  const groundMat = new THREE.MeshStandardMaterial({
    map: textures.cornSoilMap,
    roughness: 0.95,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(58, 304), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0.005, -450);
  ground.receiveShadow = true;
  group.add(ground);

  // Subtle dirt runner track down the center of the cornfield corridor
  const trail = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 304),
    new THREE.MeshStandardMaterial({ color: 0x4b3523, roughness: 0.96 }),
  );
  trail.rotation.x = -Math.PI / 2;
  trail.position.set(0, 0.014, -450);
  trail.receiveShadow = true;
  group.add(trail);

  const stalkMat = new THREE.MeshStandardMaterial({ color: 0xb88b36, roughness: 0.85 });
  const oliveLeafMat = new THREE.MeshStandardMaterial({ color: 0x5c7c2c, roughness: 0.80, side: THREE.DoubleSide });
  const sageLeafMat = new THREE.MeshStandardMaterial({ color: 0x7b9436, roughness: 0.82, side: THREE.DoubleSide });
  const amberHuskMat = new THREE.MeshStandardMaterial({ color: 0xc99638, roughness: 0.85, side: THREE.DoubleSide });
  const cobMat = new THREE.MeshStandardMaterial({
    color: 0xffd23f,
    emissive: 0x6b4700,
    emissiveIntensity: 0.32,
    roughness: 0.42,
  });
  const pumpkinMat = new THREE.MeshStandardMaterial({
    color: 0xf2781d,
    emissive: 0x993406,
    emissiveIntensity: 0.62,
    roughness: 0.48,
  });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f5e24, roughness: 0.85 });
  const hayMat = new THREE.MeshStandardMaterial({ map: textures.hayStrawMap, roughness: 0.92 });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf7cf5c,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });

  // Curved arching leaf blade geometry shared across lush cornstalk clusters
  const curvedBladeGeo = new THREE.PlaneGeometry(0.96, 0.24, 4, 1);
  const posAttr = curvedBladeGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i += 1) {
    const lx = posAttr.getX(i) + 0.48; // 0 at stalk base -> 0.96 at leaf tip
    const bendY = Math.sin((lx / 0.96) * Math.PI * 0.78) * 0.22 - (lx / 0.96) * (lx / 0.96) * 0.34;
    posAttr.setX(i, lx);
    posAttr.setY(i, posAttr.getY(i) * (1 - (lx / 0.96) * 0.68));
    posAttr.setZ(i, bendY);
  }
  curvedBladeGeo.computeVertexNormals();
  curvedBladeGeo.rotateX(Math.PI * 0.5);

  function createLushCornCluster(x, z, width = 3.2, dense = true) {
    const cluster = new THREE.Group();
    cluster.position.set(x, 0, z);
    const count = Math.max(4, Math.floor(width * (dense ? 2.4 : 1.8)));

    for (let i = 0; i < count; i += 1) {
      const frac = i / Math.max(1, count - 1);
      const sx = (frac - 0.5) * width + Math.sin(i * 2.3) * 0.22;
      const sz = (i % 3 - 1) * 0.42;
      const h = 2.45 + (i % 4) * 0.32;

      const stalkGroup = new THREE.Group();
      stalkGroup.position.set(sx, 0, sz);
      stalkGroup.rotation.z = Math.sin(i * 1.7 + z) * 0.08;

      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, h, 6), stalkMat);
      stalk.position.y = h * 0.5;
      stalk.castShadow = true;
      stalkGroup.add(stalk);

      // 6 lush curved arching blades radiating around the stalk at layered heights
      const leafMats = [oliveLeafMat, sageLeafMat, amberHuskMat];
      for (let b = 0; b < 6; b += 1) {
        const blade = new THREE.Mesh(curvedBladeGeo, leafMats[(b + i) % leafMats.length]);
        blade.position.y = 0.65 + (b / 5) * (h - 0.95);
        blade.rotation.y = b * 1.18 + i * 0.7;
        blade.scale.setScalar(0.85 + (b % 2) * 0.25);
        stalkGroup.add(blade);
      }

      // 2 plump bright golden ears of corn tucked in parted husks
      for (let c = 0; c < 2; c += 1) {
        if ((i + c) % 2 !== 0) continue;
        const ear = new THREE.Group();
        ear.position.set(c === 0 ? 0.14 : -0.14, h * (0.46 + c * 0.16), 0.08);
        ear.rotation.z = c === 0 ? -0.45 : 0.45;
        ear.rotation.y = i * 0.8;
        const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.26, 5, 8), cobMat);
        ear.add(cob);
        const husk = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 5), amberHuskMat);
        husk.position.y = -0.16;
        ear.add(husk);
        stalkGroup.add(ear);
      }

      // Feathery splayed golden corn tassel sprigs on top (no spear cone!)
      for (let t = 0; t < 3; t += 1) {
        const sprig = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.44, 4), amberHuskMat);
        sprig.position.set(Math.cos(t * 2.1) * 0.07, h + 0.18, Math.sin(t * 2.1) * 0.07);
        sprig.rotation.z = (t - 1) * 0.32;
        stalkGroup.add(sprig);
      }

      cluster.add(stalkGroup);
    }
    group.add(cluster);
    return cluster;
  }

  function createHarvestPumpkin(x, z, scale = 1) {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.scale.setScalar(scale);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 8), pumpkinMat);
    body.scale.set(1.25, 0.84, 1.25);
    body.position.y = 0.45;
    body.castShadow = true;
    p.add(body);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.26, 6), stemMat);
    stem.position.y = 0.92;
    stem.rotation.z = 0.18;
    p.add(stem);
    group.add(p);
  }

  function createRusticScarecrow(x, z, yaw = 0) {
    const sc = new THREE.Group();
    sc.position.set(x, 0, z);
    sc.rotation.y = yaw;
    const postMat = new THREE.MeshStandardMaterial({ color: 0x5c3a20, roughness: 0.9 });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x8f341b, roughness: 0.85 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xdca84a, roughness: 0.88 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 3.3, 6), postMat);
    pole.position.y = 1.65;
    pole.castShadow = true;
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 6), postMat);
    cross.rotation.z = Math.PI * 0.5;
    cross.position.y = 2.32;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.05, 0.44), coatMat);
    torso.position.y = 2.02;
    torso.castShadow = true;
    const sleeves = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.34, 0.34), coatMat);
    sleeves.position.y = 2.32;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8), pumpkinMat);
    head.position.y = 2.92;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 16), hatMat);
    brim.position.y = 3.24;
    brim.rotation.z = 0.12;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.55, 10), hatMat);
    crown.position.set(-0.04, 3.52, 0);
    crown.rotation.z = 0.12;

    sc.add(pole, cross, torso, sleeves, head, brim, crown);
    group.add(sc);
  }

  function createLayeredHaystack(x, z, id) {
    const hayGroup = new THREE.Group();
    hayGroup.position.set(x, 0, z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.78, 1.0, 14), hayMat);
    base.position.y = 0.50;
    base.castShadow = true;
    base.receiveShadow = true;
    hayGroup.add(base);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.46, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hayMat);
    dome.position.y = 0.94;
    dome.scale.set(1.0, 1.08, 1.0);
    dome.castShadow = true;
    hayGroup.add(dome);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(1.49, 0.055, 6, 20),
      new THREE.MeshStandardMaterial({ color: 0x7c4f20, roughness: 0.9 }),
    );
    band.rotation.x = Math.PI * 0.5;
    band.position.y = 0.90;
    hayGroup.add(band);

    const halo = new THREE.Mesh(new THREE.RingGeometry(1.82, 2.22, 28).rotateX(-Math.PI / 2), ringMat);
    halo.position.y = 0.04;
    hayGroup.add(halo);
    group.add(hayGroup);

    stealthSystem.registerSpot({ id, x, z, radius: 2.4, kind: 'haystack', mesh: hayGroup });
  }

  // Dense lush multi-row flanking corn walls forming an atmospheric corridor on both sides
  for (let dist = 304; dist <= 596; dist += 7) {
    const z = -dist;
    for (const side of [-1, 1]) {
      createLushCornCluster(side * (CORRIDOR_HALF_WIDTH - 1.15), z, 2.8, true);
      createLushCornCluster(side * (CORRIDOR_HALF_WIDTH + 1.65), z - 3.5, 3.2, false);
      if (dist % 14 === 0) {
        createHarvestPumpkin(side * (CORRIDOR_HALF_WIDTH - 2.65), z - 1.5, 0.85 + (dist % 3) * 0.14);
      }
    }
  }

  // Interior narrow cornrow turns, golden stealth haystacks, glowing pumpkins, and rustic scarecrows
  for (let dist = 318; dist <= 586; dist += 24) {
    const z = -dist;
    const isLeftRow = ((dist - 318) / 24) % 2 === 0;
    const rowX = isLeftRow ? -5.1 : 5.1;
    const rowW = 4.0;
    createLushCornCluster(rowX, z, rowW, true);

    obstacles.push({
      minX: rowX - rowW * 0.5,
      maxX: rowX + rowW * 0.5,
      minZ: z - 0.72,
      maxZ: z + 0.72,
      centerX: rowX,
      centerZ: z,
      halfW: rowW * 0.5,
      halfD: 0.72,
      height: 2.8,
      isPlatform: false,
    });

    const hayX = isLeftRow ? 3.8 : -3.8;
    const hayZ = z - 8;
    createLayeredHaystack(hayX, hayZ, `corn-hay-${dist}`);

    obstacles.push({
      minX: hayX - 0.85,
      maxX: hayX + 0.85,
      minZ: hayZ - 0.85,
      maxZ: hayZ + 0.85,
      centerX: hayX,
      centerZ: hayZ,
      halfW: 0.85,
      halfD: 0.85,
      height: 2.0,
      isPlatform: false,
    });

    if (dist % 48 === 30 || dist === 438) {
      createRusticScarecrow(isLeftRow ? -4.2 : 4.2, z - 4, isLeftRow ? 0.35 : -0.35);
      createHarvestPumpkin(isLeftRow ? -2.9 : 2.9, z - 2.6, 0.95);
    }
  }

  // Hero Stage 2 scarecrow and warm pumpkin pair right ahead of 420m showcase landmark
  createRusticScarecrow(-4.6, -432, 0.42);
  createHarvestPumpkin(-3.4, -430.5, 1.05);
  createHarvestPumpkin(5.2, -422.5, 0.96);

  return group;
}
