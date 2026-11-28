// 1200m climax Farmhouse Kitchen Window Breakout: 3/4 exterior corner, louvered shutters, contoured snow, and pines.

import * as THREE from 'three';
import { TOTAL_ESCAPE_DISTANCE } from '../core/gameConstants.js';

function createWarmWindowBeamMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xffc966) },
      uOpacity: { value: 0.44 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        float edge = pow(abs(dot(n, v)), 1.55);
        float axial = smoothstep(0.0, 0.80, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
        gl_FragColor = vec4(uColor, edge * axial * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

function buildLouveredShutter(shutterMat, trimMat, innerOffsetX) {
  const pivot = new THREE.Group();
  const panel = new THREE.Group();
  panel.position.x = innerOffsetX;
  pivot.add(panel);

  // Outer shutter stile & rail frame
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.7, 0.12), shutterMat);
  panel.add(base);

  const frameBorderTop = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.22, 0.17), trimMat);
  frameBorderTop.position.y = 1.74;
  const frameBorderBot = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.22, 0.17), trimMat);
  frameBorderBot.position.y = -1.74;
  const frameCenterRail = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.18, 0.16), trimMat);
  const frameSideL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.7, 0.17), trimMat);
  frameSideL.position.x = -1.08;
  const frameSideR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.7, 0.17), trimMat);
  frameSideR.position.x = 1.08;
  panel.add(frameBorderTop, frameBorderBot, frameCenterRail, frameSideL, frameSideR);

  // Angled wooden louver slats in upper and lower shutter bays
  const slatGeo = new THREE.BoxGeometry(1.94, 0.11, 0.18);
  for (let i = 0; i < 6; i += 1) {
    const slatTop = new THREE.Mesh(slatGeo, shutterMat);
    slatTop.position.set(0, 0.34 + i * 0.24, -0.02);
    slatTop.rotation.x = 0.42;
    panel.add(slatTop);

    const slatBot = new THREE.Mesh(slatGeo, shutterMat);
    slatBot.position.set(0, -1.52 + i * 0.24, -0.02);
    slatBot.rotation.x = 0.42;
    panel.add(slatBot);
  }

  return pivot;
}

function buildSoftSnowEvergreen(x, z, heightScale, widthScale, pineDarkMat, pineMidMat, snowMat, trunkMat) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * widthScale, 0.32 * widthScale, 1.5 * heightScale, 7), trunkMat);
  trunk.position.y = 0.75 * heightScale;
  tree.add(trunk);

  // Soft 5-tier organically varied evergreen boughs with draped snow puffs
  const tiers = [
    { y: 1.9, r: 2.35, h: 2.3, mat: pineDarkMat, snow: 0.78 },
    { y: 3.1, r: 1.98, h: 2.1, mat: pineMidMat, snow: 0.84 },
    { y: 4.2, r: 1.58, h: 1.9, mat: pineDarkMat, snow: 0.88 },
    { y: 5.2, r: 1.15, h: 1.65, mat: pineMidMat, snow: 0.92 },
    { y: 6.05, r: 0.72, h: 1.35, mat: pineDarkMat, snow: 0.96 },
  ];
  for (let i = 0; i < tiers.length; i += 1) {
    const t = tiers[i];
    const bough = new THREE.Mesh(
      new THREE.ConeGeometry(t.r * widthScale, t.h * heightScale, 11),
      t.mat,
    );
    bough.position.y = t.y * heightScale;
    bough.rotation.y = i * 0.72;
    tree.add(bough);

    const snowCap = new THREE.Mesh(
      new THREE.SphereGeometry(t.r * 0.62 * widthScale, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.48),
      snowMat,
    );
    snowCap.position.y = (t.y + t.h * 0.16) * heightScale;
    snowCap.scale.set(1.18, 0.48, 1.18);
    tree.add(snowCap);
  }
  return tree;
}

export function buildEscapeWindowBreakout(scene, textures) {
  const z = -TOTAL_ESCAPE_DISTANCE - 1.5;
  const group = new THREE.Group();
  group.name = 'EscapeWindowBreakout';
  group.position.set(0, 0, z);
  scene.add(group);

  const exteriorWallMat = new THREE.MeshStandardMaterial({
    map: textures.farmhouseClapboardMap,
    roughness: 0.84,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xf7efe0,
    roughness: 0.56,
  });
  const shutterMat = new THREE.MeshStandardMaterial({
    color: 0x265445,
    roughness: 0.74,
  });
  const shutterTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1a3d32,
    roughness: 0.78,
  });
  const roofSlateMat = new THREE.MeshStandardMaterial({
    color: 0x242838,
    roughness: 0.86,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xe2effb,
    roughness: 0.70,
  });

  // Farmhouse clapboard exterior back wall around wide open window + crisp corner returns enclosing kitchen walls
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(7.4, 9.0, 0.9), exteriorWallMat);
  leftWall.position.set(-6.8, 4.5, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(7.4, 9.0, 0.9), exteriorWallMat);
  rightWall.position.set(6.8, 4.5, 0);
  const sillWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.9, 0.9), exteriorWallMat);
  sillWall.position.set(0, 0.95, 0);
  const headerWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 0.9), exteriorWallMat);
  headerWall.position.set(0, 7.4, 0);

  // Exterior clapboard side-wall return at the farmhouse corner (x = +10.45) for crisp 3/4 perspective depth
  const cornerReturnWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9.0, 18.0), exteriorWallMat);
  cornerReturnWall.position.set(10.45, 4.5, 8.6);
  const cornerTrimEast = new THREE.Mesh(new THREE.BoxGeometry(0.38, 9.1, 1.08), frameMat);
  cornerTrimEast.position.set(10.55, 4.55, -0.05);
  const cornerTrimWest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 9.1, 1.08), frameMat);
  cornerTrimWest.position.set(-10.55, 4.55, -0.05);
  group.add(leftWall, rightWall, sillWall, headerWall, cornerReturnWall, cornerTrimEast, cornerTrimWest);

  // Pitched farmhouse roof eave + snow-draped overhang
  const roofFascia = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.34, 0.45), frameMat);
  roofFascia.position.set(0, 8.95, -0.58);
  const roofSlope = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.38, 6.8), roofSlateMat);
  roofSlope.position.set(0, 10.15, 2.2);
  roofSlope.rotation.x = 0.36;
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.24, 6.5), snowMat);
  roofSnow.position.set(0, 10.38, 2.05);
  roofSnow.rotation.x = 0.36;
  group.add(roofFascia, roofSlope, roofSnow);

  // Crisp ivory window casing, wooden sill, and sculpted snow drift piled on top of the sill
  const sill = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.30, 1.55), frameMat);
  sill.position.set(0, 1.95, -0.10);
  const sillSnowMain = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.18, 0.62), snowMat);
  sillSnowMain.position.set(0, 2.16, -0.45);
  const sillSnowMoundL = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 7), snowMat);
  sillSnowMoundL.scale.set(2.2, 0.45, 0.9);
  sillSnowMoundL.position.set(-1.85, 2.22, -0.48);
  const sillSnowMoundR = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 7), snowMat);
  sillSnowMoundR.scale.set(2.0, 0.42, 0.85);
  sillSnowMoundR.position.set(1.95, 2.20, -0.48);

  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.32, 1.25), frameMat);
  topFrame.position.set(0, 5.85, -0.02);
  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.30, 4.15, 1.25), frameMat);
  leftJamb.position.set(-3.1, 3.9, -0.02);
  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.30, 4.15, 1.25), frameMat);
  rightJamb.position.set(3.1, 3.9, -0.02);
  group.add(sill, sillSnowMain, sillSnowMoundL, sillSnowMoundR, topFrame, leftJamb, rightJamb);

  // Paneled louvered exterior wooden shutters flung wide open on breakout
  const leftShutterPivot = buildLouveredShutter(shutterMat, shutterTrimMat, 1.18);
  leftShutterPivot.position.set(-3.12, 3.9, -0.46);
  leftShutterPivot.rotation.y = 2.48;
  group.add(leftShutterPivot);

  const rightShutterPivot = buildLouveredShutter(shutterMat, shutterTrimMat, -1.18);
  rightShutterPivot.position.set(3.12, 3.9, -0.46);
  rightShutterPivot.rotation.y = -2.48;
  group.add(rightShutterPivot);

  // Diagonal volumetric warm golden light beam spilling from the open kitchen window across moonlit snow
  const beamGeo = new THREE.ConeGeometry(5.2, 13.5, 28, 1, true);
  beamGeo.translate(0, -6.75, 0);
  beamGeo.rotateX(Math.PI * 0.5 - 0.34);
  const beamMat = createWarmWindowBeamMaterial();
  const windowBeam = new THREE.Mesh(beamGeo, beamMat);
  windowBeam.position.set(0.1, 4.1, 0.15);
  windowBeam.rotation.y = 0.24;
  group.add(windowBeam);

  // Warm interior kitchen glow lighting up the Farmer + window frame + Turkey rim
  const interiorWarmLight = new THREE.PointLight(0xffa43c, 52, 26, 1.25);
  interiorWarmLight.position.set(0.2, 4.1, 2.5);
  group.add(interiorWarmLight);

  const windowRimSpillLight = new THREE.PointLight(0xffc25c, 28, 18, 1.3);
  windowRimSpillLight.position.set(1.4, 3.9, -1.6);
  group.add(windowRimSpillLight);

  const exteriorMoonLight = new THREE.PointLight(0xa2d6ff, 26, 42, 1.15);
  exteriorMoonLight.position.set(12.0, 8.2, -12.0);
  group.add(exteriorMoonLight);

  // Diagonal warm golden spill pool across contoured moonlit snow below the window
  const spillCanvas = document.createElement('canvas');
  spillCanvas.width = 128;
  spillCanvas.height = 128;
  const sctx = spillCanvas.getContext('2d');
  const sgrad = sctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  sgrad.addColorStop(0.0, 'rgba(255, 206, 102, 0.78)');
  sgrad.addColorStop(0.48, 'rgba(255, 152, 54, 0.34)');
  sgrad.addColorStop(1.0, 'rgba(255, 120, 32, 0.0)');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 128, 128);
  const spillTex = new THREE.CanvasTexture(spillCanvas);
  spillTex.colorSpace = THREE.SRGBColorSpace;
  const windowSpill = new THREE.Mesh(
    new THREE.PlaneGeometry(13.5, 13.0).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: spillTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  windowSpill.position.set(1.8, 0.14, -5.6);
  group.add(windowSpill);

  // Contoured moonlit snowfield outside the farmhouse (gentle rolling drifts!)
  const snowGeo = new THREE.PlaneGeometry(110, 76, 32, 24);
  snowGeo.rotateX(-Math.PI / 2);
  const pos = snowGeo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    const drift = Math.sin(px * 0.14) * 0.34 + Math.cos(pz * 0.16 + px * 0.06) * 0.24;
    const edgeLift = Math.max(0, (Math.abs(px) - 14) * 0.08 + (-pz - 12) * 0.05);
    pos.setY(i, 0.04 + drift * Math.min(1, Math.abs(pz) / 6) + edgeLift);
  }
  snowGeo.computeVertexNormals();
  const snowField = new THREE.Mesh(
    snowGeo,
    new THREE.MeshStandardMaterial({ map: textures.moonSnowMap, roughness: 0.74 }),
  );
  snowField.position.set(4, 0, -37.5);
  snowField.receiveShadow = true;
  group.add(snowField);

  // Rustic snow-dusted split-rail wooden fence sweeping across the moonlit exterior yard
  const fenceWoodMat = new THREE.MeshStandardMaterial({ map: textures.fenceWoodMap, color: 0x6b472f, roughness: 0.9 });
  for (let fx = -12; fx <= 24; fx += 3.8) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.38, 0.22), fenceWoodMat);
    post.position.set(fx, 0.68, -7.8 + fx * 0.12);
    const postCap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), snowMat);
    postCap.position.set(fx, 1.40, -7.8 + fx * 0.12);
    group.add(post, postCap);
  }
  const railLength = 38;
  const fenceAngle = -Math.atan(0.12);
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(railLength, 0.14, 0.14), fenceWoodMat);
  railTop.position.set(6, 1.08, -7.08);
  railTop.rotation.y = fenceAngle;
  const railSnow = new THREE.Mesh(new THREE.BoxGeometry(railLength, 0.06, 0.15), snowMat);
  railSnow.position.set(6, 1.18, -7.08);
  railSnow.rotation.y = fenceAngle;
  const railLow = new THREE.Mesh(new THREE.BoxGeometry(railLength, 0.13, 0.13), fenceWoodMat);
  railLow.position.set(6, 0.58, -7.08);
  railLow.rotation.y = fenceAngle;
  group.add(railTop, railSnow, railLow);

  // Soft varied-height cluster of snow-dusted evergreen pines framing the open left sky & snowy hills
  const pineDarkMat = new THREE.MeshStandardMaterial({ color: 0x153536, roughness: 0.88 });
  const pineMidMat = new THREE.MeshStandardMaterial({ color: 0x204a44, roughness: 0.85 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x422a1b, roughness: 0.9 });

  const evergreenCluster = [
    // Open left-sky snow pine grove framing the farmhouse east corner (+X is screen left when looking +Z)
    [14.4, 4.5, 1.28, 1.06],
    [18.2, 1.2, 1.44, 1.12],
    [13.8, -2.6, 0.94, 0.94],
    [22.0, 5.4, 1.18, 1.04],
    [24.4, -2.2, 1.32, 1.08],
    [19.2, -6.2, 1.02, 0.96],
    [27.8, 2.2, 1.26, 1.06],
    [-14.2, -3.5, 1.10, 1.02],
  ];
  for (const [px, pz, hs, ws] of evergreenCluster) {
    group.add(buildSoftSnowEvergreen(px, pz, hs, ws, pineDarkMat, pineMidMat, snowMat, trunkMat));
  }

  function animateBreakout(openAmount, simTime) {
    const swing = 2.28 + openAmount * 0.38;
    leftShutterPivot.rotation.y = swing;
    rightShutterPivot.rotation.y = -swing;
    interiorWarmLight.intensity = 52 + Math.sin(simTime * 5) * 4;
    beamMat.uniforms.uOpacity.value = 0.46 + openAmount * 0.14;
  }

  return {
    group,
    z,
    animateBreakout,
  };
}
