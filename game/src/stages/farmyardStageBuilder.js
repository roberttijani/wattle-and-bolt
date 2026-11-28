// Stage 1 (0m to 300m): Frosty Farmyard with seamless meadow, rustic clapboard farmhouse, haystacks, and maples.

import * as THREE from 'three';
import { CORRIDOR_HALF_WIDTH } from '../core/gameConstants.js';

function createSoftSpillTexture(innerRgba, midRgba) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0.0, innerRgba);
  grad.addColorStop(0.55, midRgba);
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildFarmyardStage(scene, textures, rng, obstacles, stealthSystem) {
  const group = new THREE.Group();
  group.name = 'Stage1_FrostyFarmyard';
  scene.add(group);

  // Seamless frost-dusted meadow with zero tiling seams
  const groundMat = new THREE.MeshStandardMaterial({
    map: textures.frostGrassMap,
    roughness: 0.94,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 336), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -140);
  ground.receiveShadow = true;
  group.add(ground);

  // Warm frost-packed dirt path down center with subtle shaded verge
  const vergeMat = new THREE.MeshStandardMaterial({ color: 0x3b3024, roughness: 0.96 });
  const verge = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 326), vergeMat);
  verge.rotation.x = -Math.PI / 2;
  verge.position.set(0, 0.012, -142);
  verge.receiveShadow = true;
  group.add(verge);

  const pathMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.95 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 326), pathMat);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.022, -142);
  path.receiveShadow = true;
  group.add(path);

  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.fenceWoodMap,
    color: 0x9b6b46,
    roughness: 0.86,
  });
  const hayMat = new THREE.MeshStandardMaterial({
    map: textures.hayStrawMap,
    roughness: 0.92,
  });
  const leafColors = [0xd4521e, 0xe88a28, 0xb5381c, 0xf0b23c];
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452b1b, roughness: 0.92 });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe48c,
    emissive: 0xffa028,
    emissiveIntensity: 2.4,
  });
  const aoDiscMat = new THREE.MeshBasicMaterial({
    map: createSoftSpillTexture('rgba(10, 12, 18, 0.56)', 'rgba(10, 12, 18, 0.22)'),
    transparent: true,
    depthWrite: false,
  });

  function buildAutumnMaple(x, z, scale = 1) {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const ao = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8).rotateX(-Math.PI / 2), aoDiscMat);
    ao.position.y = 0.03;
    tree.add(ao);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.40, 3.0, 8), trunkMat);
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    tree.add(trunk);

    const baseColor = rng.pick(leafColors);
    const puffOffsets = [
      [0, 3.9, 0, 1.75],
      [-1.05, 3.35, 0.45, 1.25],
      [1.0, 3.45, -0.35, 1.3],
      [0.2, 4.75, -0.15, 1.18],
    ];
    for (const [px, py, pz, r] of puffOffsets) {
      const mat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.82 });
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
      puff.position.set(px, py, pz);
      puff.scale.set(1.12, 0.86, 1.12);
      puff.castShadow = true;
      tree.add(puff);
    }
    group.add(tree);
  }

  function buildOrganicHaystack(x, z, registerId) {
    const hayGroup = new THREE.Group();
    hayGroup.position.set(x, 0, z);

    const ao = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), aoDiscMat);
    ao.position.y = 0.026;
    hayGroup.add(ao);

    const lowerMound = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.82, 1.05, 14), hayMat);
    lowerMound.position.y = 0.52;
    lowerMound.castShadow = true;
    lowerMound.receiveShadow = true;
    hayGroup.add(lowerMound);

    const upperDome = new THREE.Mesh(new THREE.SphereGeometry(1.48, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hayMat);
    upperDome.position.y = 0.96;
    upperDome.scale.set(1.0, 1.1, 1.0);
    upperDome.castShadow = true;
    hayGroup.add(upperDome);

    const ropeBand = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.06, 6, 20),
      new THREE.MeshStandardMaterial({ color: 0x7c4f20, roughness: 0.9 }),
    );
    ropeBand.rotation.x = Math.PI * 0.5;
    ropeBand.position.y = 0.92;
    hayGroup.add(ropeBand);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(1.86, 2.24, 28).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xf7cf5c, transparent: true, opacity: 0.34, depthWrite: false }),
    );
    halo.position.y = 0.04;
    hayGroup.add(halo);
    group.add(hayGroup);

    if (registerId) {
      stealthSystem.registerSpot({ id: registerId, x, z, radius: 2.35, kind: 'haystack', mesh: hayGroup });
    }
  }

  // Perimeter split-rail fences, post lanterns, and autumn maples
  const postGeo = new THREE.BoxGeometry(0.24, 1.35, 0.24);
  const railGeo = new THREE.BoxGeometry(0.14, 0.14, 7.6);
  for (let z = 14; z >= -296; z -= 7.5) {
    for (const side of [-1, 1]) {
      const fx = side * (CORRIDOR_HALF_WIDTH + 0.55);
      const post = new THREE.Mesh(postGeo, woodMat);
      post.position.set(fx, 0.67, z);
      post.castShadow = true;
      group.add(post);

      const railTop = new THREE.Mesh(railGeo, woodMat);
      railTop.position.set(fx, 1.04, z - 3.75);
      group.add(railTop);
      const railLow = new THREE.Mesh(railGeo, woodMat);
      railLow.position.set(fx, 0.55, z - 3.75);
      group.add(railLow);

      if (Math.abs(z) % 30 < 7.5) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), lanternGlowMat);
        lamp.position.set(fx, 1.54, z);
        group.add(lamp);
      }

      if (Math.abs(z) % 15 < 7.5) {
        const tx = side * (CORRIDOR_HALF_WIDTH + 3.6 + rng.range(0, 3.8));
        buildAutumnMaple(tx, z - rng.range(0, 2.5), rng.range(0.88, 1.15));
      }
    }
  }

  // Hero split-rail perch fence for title screen diorama
  const heroFence = new THREE.Group();
  heroFence.position.set(-1.05, 0, -5.2);
  const hfAo = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.5).rotateX(-Math.PI / 2), aoDiscMat);
  hfAo.position.y = 0.03;
  const hfLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.24), woodMat);
  hfLeft.position.set(-1.7, 0.62, 0);
  const hfRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 0.24), woodMat);
  hfRight.position.set(1.7, 0.62, 0);
  const hfTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 0.18), woodMat);
  hfTop.position.set(0, 1.05, 0);
  hfTop.castShadow = true;
  const hfBot = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.16), woodMat);
  hfBot.position.set(0, 0.56, 0);
  heroFence.add(hfAo, hfLeft, hfRight, hfTop, hfBot);
  group.add(heroFence);

  // Charming rustic Thanksgiving Farmhouse (clapboard siding, white trim, pitched porch, glowing doorway, chimney, porch pumpkins)
  const farmhouse = new THREE.Group();
  farmhouse.position.set(-2.4, 0, -30.5);
  farmhouse.rotation.y = 0.14;

  const clapboardMat = new THREE.MeshStandardMaterial({
    map: textures.farmhouseClapboardMap,
    roughness: 0.84,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.68 });
  const roofSlateMat = new THREE.MeshStandardMaterial({ color: 0x262936, roughness: 0.88 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: 0x244a3c, roughness: 0.78 });
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickHearthMap, roughness: 0.86 });
  const porchFloorMat = new THREE.MeshStandardMaterial({ color: 0x6b472d, roughness: 0.86 });
  const pumpkinGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf57c1f,
    emissive: 0xd9540a,
    emissiveIntensity: 0.85,
    roughness: 0.45,
  });

  // Main clapboard house body
  const fhBody = new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.2, 8.2), clapboardMat);
  fhBody.position.y = 3.1;
  fhBody.castShadow = true;
  fhBody.receiveShadow = true;
  farmhouse.add(fhBody);

  // Crisp ivory-white corner trim boards and eave fascia
  for (const cx of [-5.72, 5.72]) {
    for (const cz of [-4.12, 4.12]) {
      const cornerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 6.3, 0.26), trimMat);
      cornerTrim.position.set(cx, 3.15, cz);
      farmhouse.add(cornerTrim);
    }
  }
  const frontFascia = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.28, 0.34), trimMat);
  frontFascia.position.set(0, 6.18, 4.24);
  farmhouse.add(frontFascia);

  // Authentic pitched gable roof (front/back gable triangles + twin dark slate slopes)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-5.7, 0);
  gableShape.lineTo(5.7, 0);
  gableShape.lineTo(0, 3.4);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 8.2, bevelEnabled: false });
  gableGeo.translate(0, 6.2, -4.1);
  const gableMesh = new THREE.Mesh(gableGeo, clapboardMat);
  farmhouse.add(gableMesh);

  for (const side of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 9.2), roofSlateMat);
    slope.position.set(side * 3.1, 7.95, 0);
    slope.rotation.z = side * -0.535;
    slope.castShadow = true;
    farmhouse.add(slope);
  }
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 9.2), roofSlateMat);
  ridgeCap.position.set(0, 9.65, 0);
  farmhouse.add(ridgeCap);

  // Rustic brick chimney rising from right roof slope
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.35, 3.8, 1.35), brickMat);
  chimney.position.set(3.2, 8.75, -0.8);
  farmhouse.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.24, 1.58), trimMat);
  chimneyCap.position.set(3.2, 10.72, -0.8);
  farmhouse.add(chimneyCap);

  // Pitched front porch overhang, turned white porch columns, wooden deck, and steps
  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.42, 2.6), porchFloorMat);
  porchDeck.position.set(0, 0.21, 5.4);
  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 0.9), porchFloorMat);
  porchStep.position.set(0, 0.11, 7.1);
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.20, 3.1), roofSlateMat);
  porchRoof.position.set(0, 3.62, 5.55);
  porchRoof.rotation.x = 0.22;
  const porchRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.22, 0.18), trimMat);
  porchRoofTrim.position.set(0, 3.28, 7.04);
  farmhouse.add(porchDeck, porchStep, porchRoof, porchRoofTrim);

  for (const px of [-3.1, -1.35, 1.35, 3.1]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.05, 10), trimMat);
    col.position.set(px, 1.85, 6.52);
    farmhouse.add(col);
  }

  // Glowing 6-pane front doorway + warm paned windows with forest-green shutters
  const warmGlassMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 3.05, 0.18), trimMat);
  doorFrame.position.set(0, 1.85, 4.14);
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.65), warmGlassMat);
  doorGlass.position.set(0, 1.85, 4.24);
  const doorMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.7, 0.10), trimMat);
  doorMullionV.position.set(0, 1.85, 4.26);
  const doorMullionH1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.10, 0.10), trimMat);
  doorMullionH1.position.set(0, 2.25, 4.26);
  const doorMullionH2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.10, 0.10), trimMat);
  doorMullionH2.position.set(0, 1.35, 4.26);
  farmhouse.add(doorFrame, doorGlass, doorMullionV, doorMullionH1, doorMullionH2);

  function addFarmWindow(wx, wy, w = 1.85, h = 1.85) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.16), trimMat);
    frame.position.set(wx, wy, 4.13);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), warmGlassMat);
    glass.position.set(wx, wy, 4.22);
    const mv = new THREE.Mesh(new THREE.BoxGeometry(0.10, h + 0.05, 0.10), trimMat);
    mv.position.set(wx, wy, 4.24);
    const mh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.10, 0.10), trimMat);
    mh.position.set(wx, wy, 4.24);
    farmhouse.add(frame, glass, mv, mh);

    for (const s of [-1, 1]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.55, h + 0.1, 0.12), shutterMat);
      sh.position.set(wx + s * (w * 0.5 + 0.42), wy, 4.16);
      farmhouse.add(sh);
    }
  }
  addFarmWindow(-3.45, 4.25, 1.8, 1.85);
  addFarmWindow(3.45, 4.25, 1.8, 1.85);
  addFarmWindow(0, 7.55, 1.25, 1.25);

  // 2 glowing carved pumpkins perched on the wooden front porch steps!
  for (const [px, pz, sc] of [[-1.55, 6.85, 0.92], [1.62, 6.95, 1.05]]) {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0.22, pz);
    pGroup.scale.setScalar(sc);
    const pBody = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), pumpkinGlowMat);
    pBody.scale.set(1.22, 0.84, 1.22);
    pBody.position.y = 0.34;
    const pStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.08, 0.20, 6),
      new THREE.MeshStandardMaterial({ color: 0x385822, roughness: 0.85 }),
    );
    pStem.position.y = 0.72;
    pGroup.add(pBody, pStem);
    farmhouse.add(pGroup);
  }

  // Warm golden porch doorway light spill across the steps and dirt lane
  const porchSpill = new THREE.Mesh(
    new THREE.PlaneGeometry(9.5, 8.5).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: createSoftSpillTexture('rgba(255, 206, 108, 0.62)', 'rgba(255, 156, 54, 0.22)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  porchSpill.position.set(0, 0.05, 8.6);
  farmhouse.add(porchSpill);

  const porchLight = new THREE.PointLight(0xffb44c, 32, 28, 1.35);
  porchLight.position.set(0, 3.1, 6.4);
  farmhouse.add(porchLight);
  group.add(farmhouse);

  // Warm twilight bounce on the hero perch fence so the Turkey glows cleanly
  const perchFill = new THREE.PointLight(0xffd28e, 8.5, 11, 1.35);
  perchFill.position.set(0.2, 2.5, -2.1);
  group.add(perchFill);

  // Foreground right haystack for title framing (keep porch front unobstructed!)
  buildOrganicHaystack(4.9, -18.5, 'farm-hay-intro');

  // Gameplay haystacks, fence hurdles, and jumpable crates down 0-300m
  for (let dist = 34; dist <= 284; dist += 22) {
    const z = -dist;
    const lane = rng.range(-5.8, 5.8);

    if (dist % 44 === 34 || dist === 56) {
      buildOrganicHaystack(lane, z, `farm-hay-${dist}`);
      obstacles.push({
        minX: lane - 0.95,
        maxX: lane + 0.95,
        minZ: z - 0.95,
        maxZ: z + 0.95,
        centerX: lane,
        centerZ: z,
        halfW: 0.95,
        halfD: 0.95,
        height: 2.1,
        isPlatform: false,
      });
    } else if (dist % 3 === 0) {
      const w = 4.2;
      const cx = lane * 0.7;
      const fenceHurdle = new THREE.Group();
      fenceHurdle.position.set(cx, 0, z);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 0.20), woodMat);
      topBar.position.y = 0.92;
      topBar.castShadow = true;
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.16), woodMat);
      midBar.position.y = 0.48;
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.22), woodMat);
      pL.position.set(-w * 0.46, 0.52, 0);
      const pR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.22), woodMat);
      pR.position.set(w * 0.46, 0.52, 0);
      fenceHurdle.add(topBar, midBar, pL, pR);
      group.add(fenceHurdle);

      obstacles.push({
        minX: cx - w * 0.5,
        maxX: cx + w * 0.5,
        minZ: z - 0.28,
        maxZ: z + 0.28,
        centerX: cx,
        centerZ: z,
        halfW: w * 0.5,
        halfD: 0.28,
        height: 0.98,
        isPlatform: false,
      });
    } else {
      const cx = lane;
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.25, 1.65), woodMat);
      crate.position.set(cx, 0.625, z);
      crate.castShadow = true;
      crate.receiveShadow = true;
      group.add(crate);

      obstacles.push({
        minX: cx - 0.85,
        maxX: cx + 0.85,
        minZ: z - 0.85,
        maxZ: z + 0.85,
        centerX: cx,
        centerZ: z,
        halfW: 0.85,
        halfD: 0.85,
        height: 1.26,
        isPlatform: true,
      });

      stealthSystem.registerSpot({
        id: `farm-crate-${dist}`,
        x: cx,
        z: z + 1.35,
        radius: 1.45,
        kind: 'crate',
        mesh: crate,
      });
    }
  }

  return group;
}
