import * as THREE from 'three';

function createGlassSignTexture(title, subtitle, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(8, 11, 22, 0.82)';
  ctx.beginPath();
  ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 28);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  ctx.fillStyle = '#f8faff';
  ctx.font = '600 40px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, canvas.width / 2, 68);

  ctx.fillStyle = accentHex;
  ctx.font = '500 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 120);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Ultra-sleek floating luminous energy-ring portal designed to blend cleanly
 * inside photorealistic 3D Gaussian Splat environments without blocky geometry.
 */
export function createSplatPortal({
  targetWorldId = null,
  title = 'Unknown Realm',
  subtitle = '3D Gaussian Splat',
  colorA = '#6ce5ff',
  colorB = '#a26bff',
  position = new THREE.Vector3(),
  rotationY = 0,
  radius = 0.86,
} = {}) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const colA = new THREE.Color(colorA);
  const colB = new THREE.Color(colorB);

  // Outer sleek glowing energy rim (thin torus)
  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.022, 12, 64),
    new THREE.MeshBasicMaterial({ color: colA })
  );
  outerRim.position.y = radius + 0.42;
  group.add(outerRim);

  // Delicate counter-rotating secondary orbital ring
  const orbitRim = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.085, 0.009, 8, 64),
    new THREE.MeshBasicMaterial({
      color: colB,
      transparent: true,
      opacity: 0.65,
    })
  );
  orbitRim.position.y = radius + 0.42;
  group.add(orbitRim);

  // Translucent iridescent liquid-light portal lens shader
  const discMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uColorA: { value: colA },
      uColorB: { value: colB },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uHover;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float a = atan(p.y, p.x);

        float spd = mix(1.0, 2.2, uHover);
        float swirl = sin(r * 11.0 - uTime * 2.4 * spd + a * 3.0) * 0.5 + 0.5;
        float ripple = sin(r * 18.0 - uTime * 3.1 * spd - a * 4.0) * 0.5 + 0.5;
        float pattern = swirl * 0.62 + ripple * 0.38;

        vec3 col = mix(uColorB, uColorA, pattern);
        float rim = smoothstep(0.68, 1.0, r);
        float core = exp(-r * 2.6) * (0.45 + uHover * 0.55);

        col += vec3(1.0, 0.98, 0.95) * (rim * 0.65 + core * 0.55);

        // Translucent center so the photorealistic splat shimmers right through it
        float alpha = mix(0.28, 0.72, pattern * 0.4 + rim * 0.75 + uHover * 0.25);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
  });

  const portalMesh = new THREE.Mesh(new THREE.CircleGeometry(radius - 0.01, 48), discMat);
  portalMesh.position.y = radius + 0.42;
  portalMesh.userData = {
    isPortal: true,
    portalTarget: targetWorldId,
    portalTitle: title,
    portalObj: null,
  };
  group.add(portalMesh);

  // Subtle floating ground ring cue underneath
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.58, radius * 0.64, 48),
    new THREE.MeshBasicMaterial({
      color: colA,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.03;
  group.add(floorRing);

  // Crisp floating glass nameplate above the ring
  const signTex = createGlassSignTexture(title, subtitle, colorA);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.48),
    new THREE.MeshBasicMaterial({
      map: signTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  signMesh.position.set(0, radius * 2 + 0.85, 0);
  group.add(signMesh);

  let hoverTarget = 0;
  let hoverCurrent = 0;
  const localPos = new THREE.Vector3();

  const api = {
    group,
    hitMesh: portalMesh,
    targetWorldId,
    title,
    dormant: false,
    setHovered(flag) {
      hoverTarget = flag ? 1 : 0;
    },
    checkWalkThrough(playerWorldPos) {
      if (!targetWorldId) return false;
      localPos.copy(playerWorldPos);
      group.worldToLocal(localPos);
      const dy = localPos.y - (radius + 0.42);
      return (
        Math.hypot(localPos.x, dy * 0.65) < radius * 0.92 &&
        Math.abs(localPos.z) < 0.62
      );
    },
    update(dt, elapsed) {
      hoverCurrent += (hoverTarget - hoverCurrent) * Math.min(1, dt * 8);
      discMat.uniforms.uTime.value = elapsed;
      discMat.uniforms.uHover.value = hoverCurrent;

      const bob = Math.sin(elapsed * 1.6 + position.x) * 0.04;
      outerRim.position.y = radius + 0.42 + bob;
      portalMesh.position.y = radius + 0.42 + bob;
      orbitRim.position.y = radius + 0.42 + bob;
      orbitRim.rotation.x = Math.sin(elapsed * 0.7) * 0.28;
      orbitRim.rotation.y = elapsed * (0.55 + hoverCurrent * 1.4);

      const scale = 1 + hoverCurrent * 0.06;
      outerRim.scale.setScalar(scale);
      portalMesh.scale.setScalar(scale);
    },
  };

  portalMesh.userData.portalObj = api;
  return api;
}
