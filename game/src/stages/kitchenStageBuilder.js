// Stage 4 (900m to 1200m): Hearth Kitchen with aged terracotta tiles, dark timber wainscoting, spice shelves, and pendant lamps.

import * as THREE from 'three';
import { CORRIDOR_HALF_WIDTH } from '../core/gameConstants.js';

function createPendantPoolTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0.0, 'rgba(255, 224, 152, 0.34)');
  grad.addColorStop(0.55, 'rgba(255, 178, 92, 0.14)');
  grad.addColorStop(1.0, 'rgba(255, 140, 56, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildKitchenStage(scene, textures, rng, obstacles, stealthSystem) {
  const group = new THREE.Group();
  group.name = 'Stage4_HearthKitchen';
  scene.add(group);

  // Warm muted terracotta & parchment aged kitchen tile floor terminating cleanly at z=-1201
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.kitchenTileMap,
    roughness: 0.36,
    metalness: 0.14,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20.6, 302), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.01, -1050);
  floor.receiveShadow = true;
  group.add(floor);

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickHearthMap,
    roughness: 0.88,
  });
  const wainscotMat = new THREE.MeshStandardMaterial({
    map: textures.barnWoodMap,
    color: 0x45291a,
    roughness: 0.82,
  });
  const trimWoodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3621,
    roughness: 0.72,
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    map: textures.barnWoodMap,
    color: 0x4a2c1c,
    roughness: 0.9,
  });
  const butcherTopMat = new THREE.MeshStandardMaterial({
    map: textures.butcherBlockMap,
    roughness: 0.56,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xe38444,
    roughness: 0.24,
    metalness: 0.84,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x26282e,
    roughness: 0.45,
    metalness: 0.72,
  });
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xffebb8 });
  const jarCreamMat = new THREE.MeshStandardMaterial({ color: 0xead8bc, roughness: 0.45 });
  const jarSageMat = new THREE.MeshStandardMaterial({ color: 0x627c5e, roughness: 0.52 });
  const poolMat = new THREE.MeshBasicMaterial({
    map: createPendantPoolTexture(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // Earthy hearth-brick walls + dark walnut timber wainscoting and chair-rail molding
  for (const side of [-1, 1]) {
    const wallX = side * (CORRIDOR_HALF_WIDTH + 0.75);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.6, 302), brickMat);
    wall.position.set(wallX, 4.3, -1050);
    wall.receiveShadow = true;
    group.add(wall);

    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 302), wainscotMat);
    wainscot.position.set(wallX - side * 0.46, 0.775, -1050);
    group.add(wainscot);

    const chairRail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 302), trimWoodMat);
    chairRail.position.set(wallX - side * 0.48, 1.58, -1050);
    group.add(chairRail);
  }

  // Warm timber kitchen ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(21.2, 302), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 8.4, -1050);
  group.add(ceiling);

  // Overhead beams, copper pendant lamps casting warm floor pools, hanging pot racks, and wooden spice/pot shelves
  for (let dist = 910; dist <= 1188; dist += 22) {
    const z = -dist;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(CORRIDOR_HALF_WIDTH * 2 + 1.2, 0.45, 0.42), trimWoodMat);
    beam.position.set(0, 7.9, z);
    group.add(beam);

    // Overhead copper pot rack + hanging pots
    const rack = new THREE.Mesh(new THREE.BoxGeometry(CORRIDOR_HALF_WIDTH * 1.5, 0.16, 0.24), ironMat);
    rack.position.set(0, 6.75, z);
    group.add(rack);
    for (let px = -4.2; px <= 4.2; px += 2.8) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.36, 12), copperMat);
      pot.position.set(px, 6.22, z);
      group.add(pot);
    }

    // Warm overhead pendant lamp + soft floor light pool
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), ironMat);
    cord.position.set(0, 7.0, z - 10);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.42, 12, 1, true), copperMat);
    shade.position.set(0, 6.05, z - 10);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lampBulbMat);
    bulb.position.set(0, 5.88, z - 10);
    const floorPool = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 9.2).rotateX(-Math.PI / 2), poolMat);
    floorPool.position.set(0, 0.03, z - 10);
    group.add(cord, shade, bulb, floorPool);

    // Wooden spice & copper kettle wall shelf mounted on the right kitchen wall
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(CORRIDOR_HALF_WIDTH - 0.12, 3.15, z - 6);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 5.4), trimWoodMat);
    shelfGroup.add(plank);
    for (let j = -2; j <= 2; j += 1) {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.20, 0.46 + (Math.abs(j) % 2) * 0.12, 10),
        j === 0 ? copperMat : j % 2 === 0 ? jarCreamMat : jarSageMat,
      );
      jar.position.set(-0.08, 0.30, j * 0.95);
      shelfGroup.add(jar);
    }
    group.add(shelfGroup);

    if (dist % 44 === 30) {
      const kitchenGlow = new THREE.PointLight(0xffca84, 28, 34, 1.25);
      kitchenGlow.position.set(0, 5.5, z - 8);
      group.add(kitchenGlow);
    }
  }

  // Jumpable Butcher-Block tables spaced cleanly between ovens and carving knives
  const blockSpots = [
    { x: 3.1, z: -914, w: 3.1, d: 2.2 },
    { x: -3.2, z: -944, w: 3.2, d: 2.2 },
    { x: 3.1, z: -978, w: 3.0, d: 2.2 },
    { x: -3.0, z: -1016, w: 3.2, d: 2.2 },
    { x: 3.1, z: -1048, w: 3.1, d: 2.2 },
    { x: -3.0, z: -1084, w: 3.2, d: 2.2 },
    { x: 2.8, z: -1118, w: 3.1, d: 2.2 },
    { x: -2.6, z: -1152, w: 3.2, d: 2.2 },
    { x: 0.0, z: -1188, w: 4.4, d: 2.4 },
  ];

  for (let i = 0; i < blockSpots.length; i += 1) {
    const b = blockSpots[i];
    const tableGroup = new THREE.Group();
    tableGroup.position.set(b.x, 0, b.z);

    const top = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.34, b.d), butcherTopMat);
    top.position.y = 1.18;
    top.castShadow = true;
    top.receiveShadow = true;
    tableGroup.add(top);

    for (const lx of [-b.w * 0.42, b.w * 0.42]) {
      for (const lz of [-b.d * 0.38, b.d * 0.38]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.08, 0.22), trimWoodMat);
        leg.position.set(lx, 0.54, lz);
        leg.castShadow = true;
        tableGroup.add(leg);
      }
    }
    group.add(tableGroup);

    obstacles.push({
      minX: b.x - b.w * 0.5,
      maxX: b.x + b.w * 0.5,
      minZ: b.z - b.d * 0.5,
      maxZ: b.z + b.d * 0.5,
      centerX: b.x,
      centerZ: b.z,
      halfW: b.w * 0.5,
      halfD: b.d * 0.5,
      height: 1.35,
      isPlatform: true,
    });

    if (i % 2 === 1) {
      stealthSystem.registerSpot({
        id: `kitchen-block-${i}`,
        x: b.x,
        z: b.z + 1.55,
        radius: 1.45,
        kind: 'crate',
        mesh: tableGroup,
      });
    }
  }

  return group;
}
