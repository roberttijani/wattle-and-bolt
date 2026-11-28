// Soft Fresnel-faded volumetric golden lantern searchlight cone, SpotLight, and line-of-sight cone test.

import * as THREE from 'three';

function createGroundPoolTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0.0, 'rgba(255, 224, 128, 0.56)');
  grad.addColorStop(0.45, 'rgba(255, 174, 60, 0.24)');
  grad.addColorStop(0.8, 'rgba(255, 140, 28, 0.06)');
  grad.addColorStop(1.0, 'rgba(255, 120, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFresnelConeMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xffc052) },
      uOpacity: { value: 0.52 },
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
        float edgeFade = pow(abs(dot(n, v)), 1.65);
        float axialFade = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
        float alpha = edgeFade * axialFade * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function createFarmerLanternVisionCone(scene) {
  const pivot = new THREE.Group();
  pivot.name = 'FarmerLanternCone';

  const coneLength = 10.6;
  const coneRadius = 3.6;
  const coneGeo = new THREE.ConeGeometry(coneRadius, coneLength, 32, 1, true);
  coneGeo.translate(0, -coneLength * 0.5, 0);
  coneGeo.rotateX(Math.PI * 0.5 - 0.14);

  const coneMat = createFresnelConeMaterial();
  const coneMesh = new THREE.Mesh(coneGeo, coneMat);
  pivot.add(coneMesh);

  // Soft elliptical golden ground search pool
  const poolGeo = new THREE.PlaneGeometry(7.2, 9.8);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({
    map: createGroundPoolTexture(),
    color: 0xffbc4d,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const poolMesh = new THREE.Mesh(poolGeo, poolMat);
  poolMesh.position.set(0, -1.24, -5.6);
  pivot.add(poolMesh);

  // Real dynamic SpotLight paired with lantern glow
  const spotLight = new THREE.SpotLight(0xffb84c, 22, 24, 0.54, 0.78, 1.35);
  spotLight.position.set(0, 0.12, 0);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, -1.3, -9.2);
  pivot.add(spotTarget);
  spotLight.target = spotTarget;
  pivot.add(spotLight);

  scene.add(pivot);

  function updateVisual(farmerState, isAlert, simTime) {
    const yaw = farmerState.facingYaw + farmerState.lanternSweepOffset;
    const lanternOffsetX = -Math.cos(farmerState.facingYaw) * 0.62 - Math.sin(farmerState.facingYaw) * 0.55;
    const lanternOffsetZ = Math.sin(farmerState.facingYaw) * 0.62 - Math.cos(farmerState.facingYaw) * 0.55;

    pivot.position.set(
      farmerState.x + lanternOffsetX,
      1.32 + Math.sin(farmerState.stepPhase * 2) * 0.04,
      farmerState.z + lanternOffsetZ,
    );
    pivot.rotation.y = yaw;

    const flicker = 0.92 + Math.sin(simTime * 19) * 0.05 + Math.cos(simTime * 31) * 0.03;
    const colorHex = isAlert ? 0xff7c38 : 0xffc65c;
    coneMat.uniforms.uColor.value.setHex(colorHex);
    coneMat.uniforms.uOpacity.value = (isAlert ? 0.56 : 0.44) * flicker;
    poolMat.color.setHex(isAlert ? 0xff6b2e : 0xffbc4d);
    poolMat.opacity = (isAlert ? 0.66 : 0.52) * flicker;
    spotLight.color.setHex(isAlert ? 0xff8442 : 0xffbe55);
    spotLight.intensity = (isAlert ? 26 : 20) * flicker;
  }

  return {
    pivot,
    coneMesh,
    poolMesh,
    spotLight,
    updateVisual,
  };
}

export function isPlayerInLanternCone(farmerState, lanternYaw, playerState, visionRange, halfAngleRad) {
  if (playerState.hidden) return false;
  const dx = playerState.x - farmerState.x;
  const dz = playerState.z - farmerState.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 3.1 && !playerState.crouching) return true;
  if (dist > visionRange) return false;

  const forwardX = -Math.sin(lanternYaw);
  const forwardZ = -Math.cos(lanternYaw);
  const dot = (dx * forwardX + dz * forwardZ) / Math.max(0.001, dist);
  const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
  return angle <= halfAngleRad;
}
