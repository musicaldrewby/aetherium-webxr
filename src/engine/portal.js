import * as THREE from 'three';

/**
 * Creates a crisp floating canvas sign plate for portal arches.
 */
function createNameplateTexture(title, subtitle, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  // Frosted dark rounded pill backdrop
  const r = 34;
  ctx.fillStyle = 'rgba(10, 14, 28, 0.82)';
  ctx.beginPath();
  ctx.roundRect(14, 14, canvas.width - 28, canvas.height - 28, r);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  // Title
  ctx.fillStyle = '#f4f7ff';
  ctx.font = '600 46px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, canvas.width / 2, 88);

  // Subtle glowing accent bar
  const grad = ctx.createLinearGradient(190, 0, canvas.width - 190, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, accentHex);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(190, 124, canvas.width - 380, 3);

  // Subtitle
  ctx.fillStyle = '#a8badb';
  ctx.font = '400 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 162);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds an ornate, glowing, walk-through & laser-clickable Portal Arch.
 */
export function createPortal({
  targetWorldId = null,
  title = 'Uncharted Realm',
  subtitle = 'Future World Slot',
  colorA = '#6ce5ff',
  colorB = '#9366ff',
  position = new THREE.Vector3(),
  rotationY = 0,
  dormant = false,
} = {}) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const colA = new THREE.Color(colorA);
  const colB = new THREE.Color(colorB);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1d2336,
    roughness: 0.62,
    metalness: 0.35,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: dormant ? 0x4c5675 : 0xc8a46b,
    roughness: 0.32,
    metalness: 0.78,
    emissive: colA,
    emissiveIntensity: dormant ? 0.08 : 0.25,
  });

  // Base step plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 1.3), stoneMat);
  base.position.y = 0.12;
  group.add(base);

  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.06, 1.4), trimMat);
  baseTrim.position.y = 0.25;
  group.add(baseTrim);

  // Left and right sculpted pillars
  const pillarGeo = new THREE.BoxGeometry(0.42, 2.9, 0.56);
  const leftPillar = new THREE.Mesh(pillarGeo, stoneMat);
  leftPillar.position.set(-1.35, 1.65, 0);
  const rightPillar = new THREE.Mesh(pillarGeo, stoneMat);
  rightPillar.position.set(1.35, 1.65, 0);
  group.add(leftPillar, rightPillar);

  // Glowing vertical rune strips on inner faces
  const runeMat = new THREE.MeshBasicMaterial({
    color: colA,
    transparent: true,
    opacity: dormant ? 0.22 : 0.85,
  });
  const runeGeo = new THREE.BoxGeometry(0.05, 2.55, 0.08);
  const leftRune = new THREE.Mesh(runeGeo, runeMat);
  leftRune.position.set(-1.13, 1.65, 0.22);
  const rightRune = new THREE.Mesh(runeGeo, runeMat);
  rightRune.position.set(1.13, 1.65, 0.22);
  group.add(leftRune, rightRune);

  // Arch crown (half torus)
  const archGeo = new THREE.TorusGeometry(1.35, 0.22, 12, 28, Math.PI);
  const archMesh = new THREE.Mesh(archGeo, stoneMat);
  archMesh.position.set(0, 3.0, 0);
  group.add(archMesh);

  const innerRingGeo = new THREE.TorusGeometry(1.18, 0.045, 8, 32, Math.PI);
  const innerRing = new THREE.Mesh(innerRingGeo, trimMat);
  innerRing.position.set(0, 3.0, 0);
  group.add(innerRing);

  // Floating keystone crystal above arch
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: colA,
      emissive: colA,
      emissiveIntensity: dormant ? 0.35 : 1.15,
      roughness: 0.15,
      metalness: 0.2,
    })
  );
  crystal.position.set(0, 4.65, 0);
  group.add(crystal);

  // Swirling portal membrane shader
  const portalShape = new THREE.Shape();
  portalShape.moveTo(-1.14, 0);
  portalShape.lineTo(-1.14, 2.75);
  portalShape.absarc(0, 2.75, 1.14, Math.PI, 0, true);
  portalShape.lineTo(1.14, 0);
  portalShape.closePath();

  const portalGeo = new THREE.ShapeGeometry(portalShape, 24);
  // Normalize UVs cleanly to [0,1]
  const posAttr = portalGeo.attributes.position;
  const uvs = [];
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    uvs.push((x + 1.14) / 2.28, y / 3.89);
  }
  portalGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  const portalMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uDormant: { value: dormant ? 1.0 : 0.0 },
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
      uniform float uDormant;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        p.y *= 1.35;
        float r = length(p);
        float a = atan(p.y, p.x);

        float speed = mix(1.0, 2.1, uHover);
        float swirl = sin(r * 9.5 - uTime * 2.4 * speed + a * 3.0) * 0.5 + 0.5;
        float swirl2 = sin(r * 15.0 - uTime * 3.1 * speed - a * 5.0) * 0.5 + 0.5;
        float ripple = sin(a * 6.0 + r * 6.0 - uTime * 1.8) * 0.5 + 0.5;

        float pattern = swirl * 0.55 + swirl2 * 0.3 + ripple * 0.15;
        vec3 col = mix(uColorB, uColorA, pattern);

        // Luminous core + bright energy rim
        float core = exp(-r * 2.2) * (0.65 + uHover * 0.6);
        float rim = smoothstep(0.62, 1.08, r);
        col += vec3(0.95, 0.98, 1.0) * core * 0.65;
        col += uColorA * rim * (0.7 + uHover * 0.6);

        float alpha = mix(0.68, 0.94, clamp(pattern * 0.6 + rim * 0.5 + uHover * 0.25, 0.0, 1.0));
        if (uDormant > 0.5) {
          col = mix(vec3(0.18, 0.23, 0.36), uColorA, pattern * 0.35);
          alpha = 0.22 + rim * 0.2;
        }

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const portalMesh = new THREE.Mesh(portalGeo, portalMat);
  portalMesh.position.set(0, 0.26, 0);
  portalMesh.userData = {
    isPortal: !dormant,
    portalTarget: targetWorldId,
    portalTitle: title,
    portalObj: null,
  };
  group.add(portalMesh);

  // Floating nameplate sign above the arch
  const signTex = createNameplateTexture(title, subtitle, colorA);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.74),
    new THREE.MeshBasicMaterial({
      map: signTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  signMesh.position.set(0, 5.28, 0.05);
  group.add(signMesh);

  // Local point light to cast soft portal color onto nearby floor/pillars
  const light = new THREE.PointLight(colA, dormant ? 0.45 : 2.2, 9.5, 1.8);
  light.position.set(0, 2.0, 0.75);
  group.add(light);

  let hoverTarget = 0;
  let hoverCurrent = 0;
  const localPos = new THREE.Vector3();

  const portalApi = {
    group,
    hitMesh: portalMesh,
    targetWorldId,
    title,
    dormant,
    setHovered(flag) {
      hoverTarget = flag ? 1 : 0;
    },
    /**
     * Returns true if player walked straight into the portal plane.
     */
    checkWalkThrough(playerWorldPos) {
      if (dormant || !targetWorldId) return false;
      localPos.copy(playerWorldPos);
      group.worldToLocal(localPos);
      return (
        Math.abs(localPos.x) < 1.05 &&
        Math.abs(localPos.z) < 0.72 &&
        localPos.y >= -0.5 &&
        localPos.y < 3.4
      );
    },
    update(dt, elapsed) {
      hoverCurrent += (hoverTarget - hoverCurrent) * Math.min(1, dt * 8);
      portalMat.uniforms.uTime.value = elapsed;
      portalMat.uniforms.uHover.value = hoverCurrent;

      crystal.rotation.y = elapsed * (dormant ? 0.35 : 0.9 + hoverCurrent * 1.4);
      crystal.position.y = 4.65 + Math.sin(elapsed * 2.0) * 0.08;
      light.intensity = (dormant ? 0.45 : 2.2) + hoverCurrent * 1.5 + Math.sin(elapsed * 2.8) * 0.18;
    },
  };

  portalMesh.userData.portalObj = portalApi;
  return portalApi;
}

export function createReturnPortal(position, rotationY = 0) {
  return createPortal({
    targetWorldId: 'hub',
    title: 'Return to Living Room',
    subtitle: 'Interdimensional Portal Hub',
    colorA: '#ff70c6',
    colorB: '#48f5c8',
    position,
    rotationY,
  });
}
