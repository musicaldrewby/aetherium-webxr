import * as THREE from 'three';

/**
 * Single-draw-call procedural sky dome with smooth gradient, twinkling stars,
 * subtle nebula haze, and optional animated aurora ribbons. Quest 90Hz friendly.
 */
export function createSkyDome({
  radius = 180,
  zenithColor = 0x050817,
  horizonColor = 0x1b2448,
  nadirColor = 0x070a14,
  nebulaColor = 0x4b2a78,
  auroraColorA = 0x2df2c8,
  auroraColorB = 0x7b52ff,
  starIntensity = 1.0,
  auroraStrength = 0.0,
} = {}) {
  const geo = new THREE.SphereGeometry(radius, 40, 28);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uZenith: { value: new THREE.Color(zenithColor) },
      uHorizon: { value: new THREE.Color(horizonColor) },
      uNadir: { value: new THREE.Color(nadirColor) },
      uNebula: { value: new THREE.Color(nebulaColor) },
      uAuroraA: { value: new THREE.Color(auroraColorA) },
      uAuroraB: { value: new THREE.Color(auroraColorB) },
      uStarIntensity: { value: starIntensity },
      uAuroraStrength: { value: auroraStrength },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uNadir;
      uniform vec3 uNebula;
      uniform vec3 uAuroraA;
      uniform vec3 uAuroraB;
      uniform float uStarIntensity;
      uniform float uAuroraStrength;
      varying vec3 vDir;

      float hash31(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i + vec3(0,0,0));
        float n100 = hash31(i + vec3(1,0,0));
        float n010 = hash31(i + vec3(0,1,0));
        float n110 = hash31(i + vec3(1,1,0));
        float n001 = hash31(i + vec3(0,0,1));
        float n101 = hash31(i + vec3(1,0,1));
        float n011 = hash31(i + vec3(0,1,1));
        float n111 = hash31(i + vec3(1,1,1));
        return mix(
          mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
          mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
          f.z
        );
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;

        vec3 col = h >= 0.0
          ? mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.58))
          : mix(uHorizon, uNadir, pow(clamp(-h, 0.0, 1.0), 0.45));

        // Soft nebula band
        float neb = noise3(d * 3.6 + vec3(0.0, uTime * 0.008, 0.0));
        float neb2 = noise3(d * 7.2 - vec3(uTime * 0.005, 0.0, 0.0));
        float nebulaMask = smoothstep(-0.05, 0.55, h) * pow(neb * 0.65 + neb2 * 0.35, 2.2);
        col += uNebula * nebulaMask * 0.48;

        // Crisp procedural starfield on upper hemisphere
        if (uStarIntensity > 0.01 && h > -0.05) {
          vec3 grid = floor(d * 190.0);
          float rnd = hash31(grid);
          if (rnd > 0.992) {
            vec3 cellCenter = (grid + 0.5) / 190.0;
            float dist = length(d - normalize(cellCenter));
            float star = smoothstep(0.0036, 0.0005, dist);
            float twinkle = 0.65 + 0.35 * sin(uTime * (1.8 + fract(rnd * 73.1) * 3.0) + rnd * 90.0);
            vec3 starCol = mix(vec3(0.82, 0.9, 1.0), vec3(1.0, 0.91, 0.74), fract(rnd * 17.3));
            col += starCol * star * twinkle * uStarIntensity * smoothstep(-0.04, 0.14, h);
          }
        }

        // Optional animated aurora curtains
        if (uAuroraStrength > 0.01 && h > 0.04) {
          float angle = atan(d.z, d.x);
          float wave = sin(angle * 3.0 + uTime * 0.22) * 0.12 + sin(angle * 7.0 - uTime * 0.35) * 0.05;
          float band = exp(-pow((h - (0.34 + wave)) * 6.5, 2.0));
          float shimmer = 0.55 + 0.45 * sin(angle * 18.0 + uTime * 0.8 + d.y * 12.0);
          float streak = noise3(vec3(angle * 4.5, h * 3.0, uTime * 0.12));
          vec3 aurCol = mix(uAuroraA, uAuroraB, clamp((h - 0.18) * 2.5, 0.0, 1.0));
          col += aurCol * band * shimmer * streak * uAuroraStrength;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return {
    mesh,
    update(elapsed) {
      mat.uniforms.uTime.value = elapsed;
    },
  };
}

/**
 * Generates a soft radial glow texture for fireflies, lantern halos, and mist puffs.
 */
export function createGlowTexture(innerHex = '#ffffff', midHex = '#88ddff') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, innerHex);
  g.addColorStop(0.28, midHex);
  g.addColorStop(0.65, 'rgba(0,0,0,0.08)');
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a subtle procedural stone/tile texture for architectural floors.
 */
export function createStoneFloorTexture({
  base = '#1a2033',
  accent = '#27314f',
  ringColor = '#c9a36a',
  size = 512,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Subtle speckled stone grain
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 2.2;
    ctx.fillStyle = Math.random() > 0.5 ? accent : 'rgba(255,255,255,0.04)';
    ctx.globalAlpha = 0.12 + Math.random() * 0.16;
    ctx.fillRect(x, y, r, r);
  }
  ctx.globalAlpha = 1.0;

  // Radial observatory rings & compass lines
  const cx = size / 2;
  const cy = size / 2;
  ctx.strokeStyle = ringColor;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  [0.16, 0.34, 0.56, 0.78, 0.93].forEach((frac) => {
    ctx.beginPath();
    ctx.arc(cx, cy, (size / 2) * frac, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * size * 0.08, cy + Math.sin(a) * size * 0.08);
    ctx.lineTo(cx + Math.cos(a) * size * 0.47, cy + Math.sin(a) * size * 0.47);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
