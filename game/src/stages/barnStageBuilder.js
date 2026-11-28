// Stage 3 (600m to 900m): Lantern Barn with rafters, hanging amber lanterns, hay bales, and choke points.

import * as THREE from 'three';
import { CORRIDOR_HALF_WIDTH } from '../core/gameConstants.js';

export function buildBarnStage(scene, textures, rng, obstacles, stealthSystem) {
  const group = new THREE.Group();
  group.name = 'Stage3_LanternBarn';
  scene.add(group);

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.barnWoodMap,
    roughness: 0.84,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 304), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.008, -750);
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.fenceWoodMap,
    color: 0x5d2c1b,
    roughness: 0.9,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x3b2214,
    roughness: 0.88,
  });
  const hayMat = new THREE.MeshStandardMaterial({
    map: textures.hayStrawMap,
    roughness: 0.92,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffe084,
    emissive: 0xff9822,
    emissiveIntensity: 2.6,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf7cf5c,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  // Barn outer walls
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 8.2, 304), wallMat);
    wall.position.set(side * (CORRIDOR_HALF_WIDTH + 0.85), 4.1, -750);
    wall.receiveShadow = true;
    group.add(wall);
  }

  // Heavy timber rafters and hanging warm brass lanterns every 18m
  for (let dist = 604; dist <= 896; dist += 18) {
    const z = -dist;
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 8.0, 0.55), timberMat);
      pillar.position.set(side * (CORRIDOR_HALF_WIDTH + 0.2), 4.0, z);
      pillar.castShadow = true;
      group.add(pillar);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(CORRIDOR_HALF_WIDTH * 2 + 1.2, 0.55, 0.52), timberMat);
    beam.position.set(0, 7.6, z);
    group.add(beam);

    // Hanging lantern centerpiece
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), timberMat);
    chain.position.set(0, 6.65, z);
    group.add(chain);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.48, 8), lanternMat);
    lantern.position.set(0, 5.75, z);
    group.add(lantern);

    if (dist % 36 === 28) {
      const barnLight = new THREE.PointLight(0xffa43b, 14, 24, 1.4);
      barnLight.position.set(0, 5.4, z);
      group.add(barnLight);
    }
  }

  // Stacked hay bales (jumpable platforms + stealth hide alcoves) and timber stall choke walls
  for (let dist = 618; dist <= 886; dist += 26) {
    const z = -dist;
    const leftSide = ((dist - 618) / 26) % 2 === 0;
    const stallX = leftSide ? -5.8 : 5.8;

    // Barn stall divider creating tightening choke point
    const divider = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.9, 0.55), timberMat);
    divider.position.set(stallX, 0.95, z);
    divider.castShadow = true;
    divider.receiveShadow = true;
    group.add(divider);

    obstacles.push({
      minX: stallX - 2.4,
      maxX: stallX + 2.4,
      minZ: z - 0.32,
      maxZ: z + 0.32,
      centerX: stallX,
      centerZ: z,
      halfW: 2.4,
      halfD: 0.32,
      height: 1.95,
      isPlatform: false,
    });

    // Jumpable golden hay bale on opposite flank with stealth cove behind it
    const baleX = leftSide ? 5.2 : -5.2;
    const baleZ = z - 9;
    const bale = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.32, 1.85), hayMat);
    bale.position.set(baleX, 0.66, baleZ);
    bale.castShadow = true;
    bale.receiveShadow = true;
    group.add(bale);

    const halo = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.95, 20).rotateX(-Math.PI / 2), ringMat);
    halo.position.set(baleX, 0.04, baleZ + 1.35);
    group.add(halo);

    obstacles.push({
      minX: baleX - 1.32,
      maxX: baleX + 1.32,
      minZ: baleZ - 0.95,
      maxZ: baleZ + 0.95,
      centerX: baleX,
      centerZ: baleZ,
      halfW: 1.32,
      halfD: 0.95,
      height: 1.34,
      isPlatform: true,
    });

    stealthSystem.registerSpot({
      id: `barn-bale-${dist}`,
      x: baleX,
      z: baleZ + 1.35,
      radius: 1.85,
      kind: 'haystack',
      mesh: bale,
    });
  }

  return group;
}
