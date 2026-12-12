import * as THREE from 'three';

/**
 * Procedural CanvasTextures, animated shaders (lava lamps, CRT screens, portal vortices),
 * and bespoke Meow Wolf domestic portal fixtures for The Interdimensional Living Room.
 */

export function createHardwoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#332018';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  for (let row = 0; row < 16; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128 + ((row * 53) % 64);
    for (let x = -256; x < 512; x += 256) {
      const px = x + offset;
      const shade = ((row * 17 + x * 3) % 24) - 12;
      ctx.fillStyle = `rgb(${64 + shade}, ${38 + Math.floor(shade * 0.6)}, ${27 + Math.floor(shade * 0.4)})`;
      ctx.fillRect(px + 1, y + 1, 254, plankH - 2);

      // Subtle wood grain lines
      ctx.strokeStyle = 'rgba(20, 10, 6, 0.25)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 4; g++) {
        ctx.beginPath();
        ctx.moveTo(px + 2, y + 5 + g * 7);
        ctx.bezierCurveTo(px + 85, y + 3 + g * 7, px + 170, y + 8 + g * 7, px + 252, y + 5 + g * 7);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createRetroWallpaperTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep retro teal-indigo base
  ctx.fillStyle = '#182b3a';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical textured stripes
  for (let x = 0; x < 512; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? 'rgba(255, 214, 153, 0.045)' : 'rgba(14, 10, 32, 0.16)';
    ctx.fillRect(x, 0, 8, 512);
  }

  // Mid-century geometric diamond + starburst medallions
  const step = 128;
  for (let y = 0; y <= 512; y += step) {
    for (let x = 0; x <= 512; x += step) {
      const cx = x + ((y / step) % 2) * (step / 2);
      ctx.save();
      ctx.translate(cx, y);

      ctx.strokeStyle = 'rgba(229, 179, 98, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -42);
      ctx.lineTo(36, 0);
      ctx.lineTo(0, 42);
      ctx.lineTo(-36, 0);
      ctx.closePath();
      ctx.stroke();

      // Inner magenta-plum retro flower motif
      ctx.fillStyle = 'rgba(186, 78, 152, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(92, 224, 216, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 1.25);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createPsychedelicRugTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich plum base
  ctx.fillStyle = '#361538';
  ctx.fillRect(0, 0, 512, 512);

  // Nested ornate borders
  const borders = [
    { inset: 14, color: '#e69b4e', width: 10 },
    { inset: 32, color: '#2dc8c8', width: 6 },
    { inset: 48, color: '#d9488f', width: 12 },
    { inset: 70, color: '#f2cb72', width: 4 },
  ];
  borders.forEach((b) => {
    ctx.strokeStyle = b.color;
    ctx.lineWidth = b.width;
    ctx.strokeRect(b.inset, b.inset, 512 - b.inset * 2, 512 - b.inset * 2);
  });

  // Concentric psychedelic center medallion
  const cx = 256;
  const cy = 256;
  const rings = [
    { r: 155, col: '#4a1b4f' },
    { r: 122, col: '#d45184' },
    { r: 92, col: '#1f6f78' },
    { r: 62, col: '#e89d4c' },
    { r: 30, col: '#5af2e0' },
  ];
  rings.forEach((ring) => {
    ctx.fillStyle = ring.col;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Radiating retro star petals
  ctx.strokeStyle = '#ffe29c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
    ctx.lineTo(cx + Math.cos(a) * 148, cy + Math.sin(a) * 148);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createSurrealPaintingTexture(variant = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  if (variant === 0) {
    // Cosmic Eye Moon over Neon Mountains
    const g = ctx.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, '#140b30');
    g.addColorStop(0.6, '#5c1f6b');
    g.addColorStop(1, '#ff7766');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 320);

    // Floating eye moon
    ctx.fillStyle = '#fff0cc';
    ctx.beginPath();
    ctx.ellipse(128, 106, 62, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3ef2e0';
    ctx.beginPath();
    ctx.arc(128, 106, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#120826';
    ctx.beginPath();
    ctx.arc(128, 106, 10, 0, Math.PI * 2);
    ctx.fill();

    // Neon mountain peaks
    ctx.fillStyle = '#1c1038';
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(68, 185);
    ctx.lineTo(138, 255);
    ctx.lineTo(200, 175);
    ctx.lineTo(256, 320);
    ctx.closePath();
    ctx.fill();
  } else if (variant === 1) {
    // Floating Neon Doorway in Starry Void
    ctx.fillStyle = '#0d0c24';
    ctx.fillRect(0, 0, 256, 320);
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 === 0 ? '#ff5ed2' : '#4ef5ff';
      ctx.lineWidth = 4;
      ctx.strokeRect(36 + i * 14, 38 + i * 16, 184 - i * 28, 244 - i * 32);
    }
    ctx.fillStyle = '#ffe599';
    ctx.fillRect(104, 120, 48, 86);
  } else {
    // Psychedelic Concentric Sunburst
    ctx.fillStyle = '#1d1035';
    ctx.fillRect(0, 0, 256, 320);
    const cols = ['#ff55a3', '#ffb347', '#4cf5d8', '#8c66ff'];
    for (let r = 140; r > 15; r -= 18) {
      ctx.fillStyle = cols[(r / 18) % cols.length | 0];
      ctx.beginPath();
      ctx.arc(128, 160, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortalSignTexture(title, subtitle, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(14, 10, 26, 0.88)';
  ctx.beginPath();
  ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 24);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#fff9f0';
  ctx.font = '700 40px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, canvas.width / 2, 68);

  ctx.fillStyle = accentHex;
  ctx.font = '500 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 122);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Swirling custom shader material shared by domestic portals (Fridge, Fireplace, Wardrobe, TV).
 */
export function createVortexMaterial(colorA, colorB, dormant = false) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uDormant: { value: dormant ? 1.0 : 0.0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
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
        float r = length(p);
        float a = atan(p.y, p.x);

        if (uDormant > 0.5) {
          // Retro CRT dream static + subtle scanlines
          float scan = sin(vUv.y * 140.0 + uTime * 8.0) * 0.5 + 0.5;
          float wave = sin(vUv.x * 12.0 + uTime * 2.0) * sin(vUv.y * 9.0 - uTime * 1.5);
          vec3 col = mix(vec3(0.08, 0.1, 0.2), uColorA, 0.22 + 0.18 * scan + 0.12 * wave);
          gl_FragColor = vec4(col, 0.85);
          return;
        }

        float spd = mix(1.0, 2.2, uHover);
        float w1 = sin(r * 10.0 - uTime * 2.6 * spd + a * 3.0) * 0.5 + 0.5;
        float w2 = sin(r * 16.0 - uTime * 3.4 * spd - a * 5.0) * 0.5 + 0.5;
        float mixVal = w1 * 0.6 + w2 * 0.4;

        vec3 col = mix(uColorB, uColorA, mixVal);
        float core = exp(-r * 2.1) * (0.65 + uHover * 0.55);
        float edge = smoothstep(0.58, 1.05, r);
        col += vec3(1.0, 0.97, 0.94) * core * 0.7;
        col += uColorA * edge * (0.6 + uHover * 0.5);

        gl_FragColor = vec4(col, 0.92);
      }
    `,
  });
}

/**
 * Animated GLSL Lava Lamp (glowing rising psychedelic metaballs inside glass cone).
 */
export function createLavaLamp({ colorA = '#ff44aa', colorB = '#ffcf48', baseColor = 0xc9a35f } = {}) {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.28, metalness: 0.82 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.22, 16), metalMat);
  base.position.y = 0.11;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.12, 16), metalMat);
  cap.position.y = 0.82;
  group.add(base, cap);

  const glassMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uColA: { value: new THREE.Color(colorA) },
      uColB: { value: new THREE.Color(colorB) },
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
      uniform float uPulse;
      uniform vec3 uColA;
      uniform vec3 uColB;
      varying vec2 vUv;

      void main() {
        vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y);
        float b1 = 0.12 / (length(p - vec2(sin(uTime * 0.7) * 0.22, 0.28 + sin(uTime * 0.55) * 0.22)) + 0.08);
        float b2 = 0.11 / (length(p - vec2(cos(uTime * 0.9) * 0.2, 0.62 + cos(uTime * 0.48) * 0.22)) + 0.08);
        float b3 = 0.09 / (length(p - vec2(sin(uTime * 1.1 + 2.0) * 0.18, 0.45 + sin(uTime * 0.8 + 1.0) * 0.28)) + 0.08);
        float field = b1 + b2 + b3;

        vec3 bg = mix(uColA * 0.22, uColB * 0.18, vUv.y);
        float blob = smoothstep(1.35, 1.85, field);
        vec3 blobCol = mix(uColA, uColB, vUv.y * 0.8 + 0.2);
        vec3 col = mix(bg, blobCol * (1.25 + uPulse * 0.6), blob);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.56, 18), glassMat);
  bottle.position.y = 0.48;
  group.add(bottle);

  const glow = new THREE.PointLight(colorA, 1.3, 4.5, 1.8);
  glow.position.y = 0.5;
  group.add(glow);

  return {
    group,
    update(elapsed, pulse = 0) {
      glassMat.uniforms.uTime.value = elapsed;
      glassMat.uniforms.uPulse.value = pulse;
      glow.intensity = 1.2 + pulse * 1.2 + Math.sin(elapsed * 2.0) * 0.15;
    },
  };
}

/**
 * Animated retro CRT TV screen shader (oscilloscope + scanlines + psychedelic wave).
 */
export function createCRTScreenMaterial(accentHex = '#48f5ff', seed = 0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSeed: { value: seed },
      uAccent: { value: new THREE.Color(accentHex) },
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
      uniform float uSeed;
      uniform vec3 uAccent;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec2 uv = vUv;
        float scan = 0.82 + 0.18 * sin(uv.y * 120.0 + uTime * 10.0);
        float waveY = 0.5 + 0.24 * sin(uv.x * 10.0 + uTime * (2.6 + uSeed) + uSeed * 4.0)
                          * cos(uv.x * 3.0 - uTime * 1.4);
        float line = exp(-abs(uv.y - waveY) * 26.0);
        float noise = hash(floor(uv * vec2(80.0, 60.0)) + floor(uTime * 14.0)) * 0.18;

        vec3 col = vec3(0.05, 0.06, 0.14) + uAccent * (line * 1.3 + noise * 0.9);
        // Subtle CRT corner vignette
        float vig = smoothstep(0.95, 0.35, length(uv - 0.5));
        gl_FragColor = vec4(col * scan * vig, 1.0);
      }
    `,
  });
}

/**
 * Builds a complete walk-through & laser-clickable domestic Meow Wolf portal.
 * style: 'fridge' | 'fireplace' | 'wardrobe' | 'tv' | 'bookcase'
 */
export function createDomesticPortal({
  style = 'fridge',
  targetWorldId = null,
  title = 'Uncharted Realm',
  subtitle = 'Future World Slot',
  colorA = '#48f5c8',
  colorB = '#5674ff',
  position = new THREE.Vector3(),
  rotationY = 0,
  dormant = false,
} = {}) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const colA = new THREE.Color(colorA);
  const vortexMat = createVortexMaterial(colorA, colorB, dormant);
  let portalMesh = null;
  let extraAnim = null;
  let signY = 3.55;
  let walkHalfW = 0.95;

  if (style === 'fridge') {
    // Oversized 1950s mint-cream retro refrigerator with swung-open door + glowing jars
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xb7ded4, roughness: 0.32, metalness: 0.28 });
    const innerMat = new THREE.MeshStandardMaterial({ color: 0xe9f8f5, roughness: 0.4 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.18, metalness: 0.92 });

    // Outer thick shell around open walk-in cavity
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.05, 1.15), bodyMat);
    leftWall.position.set(-1.12, 1.525, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.05, 1.15), bodyMat);
    rightWall.position.set(1.12, 1.525, 0);
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.32, 1.2), bodyMat);
    topCap.position.set(0, 3.12, 0);
    const bottomPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.22, 1.15), bodyMat);
    bottomPlinth.position.set(0, 0.11, 0);
    group.add(leftWall, rightWall, topCap, bottomPlinth);

    // Chrome badge on fridge brow
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.06), chromeMat);
    badge.position.set(0, 3.12, 0.62);
    group.add(badge);

    // Swung-open heavy fridge door on the right hinge!
    const doorPivot = new THREE.Group();
    doorPivot.position.set(1.22, 1.58, 0.56);
    doorPivot.rotation.y = 1.95; // Wide open invitingly!

    const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.95, 0.18), bodyMat);
    doorSlab.position.set(-1.1, 0, 0.09);
    const doorLiner = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.7, 0.06), innerMat);
    doorLiner.position.set(-1.1, 0, -0.02);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), chromeMat);
    handle.position.set(-1.95, 0.25, 0.22);
    doorPivot.add(doorSlab, doorLiner, handle);

    // Door shelves with glowing surreal neon jars & milk carton!
    const jarColors = [0x48f5c8, 0xff62c8, 0xffd25a, 0x7b8cff];
    [0.72, -0.05, -0.78].forEach((sy, rIdx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.24), chromeMat);
      shelf.position.set(-1.1, sy, -0.14);
      doorPivot.add(shelf);
      for (let j = 0; j < 3; j++) {
        const jar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.09, 0.26 + (j % 2) * 0.09, 10),
          new THREE.MeshBasicMaterial({ color: jarColors[(rIdx + j) % jarColors.length] })
        );
        jar.position.set(-0.55 - j * 0.52, sy + 0.17, -0.14);
        doorPivot.add(jar);
      }
    });

    // Colorful fridge magnets on outside of door
    [0xff548e, 0xffd54f, 0x4de6ff, 0x8eff7a].forEach((mc, idx) => {
      const mag = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.03),
        new THREE.MeshBasicMaterial({ color: mc })
      );
      mag.position.set(-0.45 - idx * 0.26, 0.85 - (idx % 2) * 0.35, 0.2);
      doorPivot.add(mag);
    });
    group.add(doorPivot);

    portalMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 2.82), vortexMat);
    portalMesh.position.set(0, 1.62, 0.22);
    group.add(portalMesh);
    signY = 3.75;
  } else if (style === 'fireplace') {
    // Oversized Meow Wolf cobblestone hearth with floating fractured chimney bricks
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b3545, roughness: 0.86, metalness: 0.12 });
    const mantelMat = new THREE.MeshStandardMaterial({ color: 0x4d2b1c, roughness: 0.55, metalness: 0.15 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9ae62, roughness: 0.3, metalness: 0.82 });

    // Hearth floor slab
    const hearth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 1.45), stoneMat);
    hearth.position.set(0, 0.1, 0.15);
    group.add(hearth);

    // Thick stone piers
    const leftPier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.75, 1.05), stoneMat);
    leftPier.position.set(-1.52, 1.48, 0);
    const rightPier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.75, 1.05), stoneMat);
    rightPier.position.set(1.52, 1.48, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.55, 1.05), stoneMat);
    lintel.position.set(0, 2.95, 0);
    group.add(leftPier, rightPier, lintel);

    // Rich carved mahogany mantelpiece
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.2, 1.25), mantelMat);
    mantel.position.set(0, 3.28, 0.08);
    group.add(mantel);

    // Fractured floating chimney bricks levitating up toward the cosmic ceiling!
    const floatBricks = [];
    for (let i = 0; i < 12; i++) {
      const bx = ((i % 4) - 1.5) * 0.68 + (Math.random() - 0.5) * 0.25;
      const by = 3.85 + Math.floor(i / 4) * 0.65 + Math.random() * 0.25;
      const bz = (Math.random() - 0.5) * 0.4;
      const brick = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.38), stoneMat);
      brick.position.set(bx, by, bz);
      brick.rotation.set((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.35);
      group.add(brick);
      floatBricks.push({ mesh: brick, baseY: by, phase: i * 0.9 });
    }

    // Mantelpiece curios: golden surreal clock, glowing geodes, and warm candles
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 16), brassMat);
    clock.rotation.x = Math.PI / 2;
    clock.position.set(0, 3.62, 0.35);
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.19, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff3d1 })
    );
    clockFace.position.set(0, 3.62, 0.42);
    group.add(clock, clockFace);

    [-1.45, -1.1, 1.25, 1.55].forEach((cx, idx) => {
      const h = 0.28 + (idx % 2) * 0.14;
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.05, h, 8),
        new THREE.MeshStandardMaterial({ color: 0xf7e7ce, roughness: 0.6 })
      );
      candle.position.set(cx, 3.38 + h * 0.5, 0.34);
      const flame = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        new THREE.MeshBasicMaterial({ color: 0xffc864 })
      );
      flame.position.set(cx, 3.42 + h, 0.34);
      group.add(candle, flame);
    });

    // Glowing crystal cluster erupting from the side of the stone hearth
    const geodeMat = new THREE.MeshBasicMaterial({ color: 0xff8a4c });
    [-1.8, 1.8].forEach((gx) => {
      for (let k = 0; k < 3; k++) {
        const shard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55 + k * 0.14, 5), geodeMat);
        shard.position.set(gx, 0.35 + k * 0.18, 0.55);
        shard.rotation.z = gx < 0 ? 0.4 : -0.4;
        group.add(shard);
      }
    });

    // Arched firebox vortex opening
    const shape = new THREE.Shape();
    shape.moveTo(-1.04, 0);
    shape.lineTo(-1.04, 1.78);
    shape.absarc(0, 1.78, 1.04, Math.PI, 0, true);
    shape.lineTo(1.04, 0);
    shape.closePath();
    const portalGeo = new THREE.ShapeGeometry(shape, 24);
    const pAttr = portalGeo.attributes.position;
    const uvs = [];
    for (let i = 0; i < pAttr.count; i++) {
      uvs.push((pAttr.getX(i) + 1.04) / 2.08, pAttr.getY(i) / 2.82);
    }
    portalGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

    portalMesh = new THREE.Mesh(portalGeo, vortexMat);
    portalMesh.position.set(0, 0.2, 0.18);
    group.add(portalMesh);
    signY = 4.25;
    walkHalfW = 1.05;

    extraAnim = (elapsed) => {
      floatBricks.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.1 + b.phase) * 0.08;
      });
    };
  } else if (style === 'wardrobe') {
    // Slightly whimsical, crooked Victorian mahogany wardrobe with doors flung open
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b1f18, roughness: 0.58, metalness: 0.18 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c3123, roughness: 0.48, metalness: 0.25 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xdfb462, roughness: 0.26, metalness: 0.85 });

    const leftSide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 1.05), woodMat);
    leftSide.position.set(-1.12, 1.55, 0);
    const rightSide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 1.05), woodMat);
    rightSide.position.set(1.12, 1.55, 0);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.36, 1.24), trimMat);
    crown.position.set(0, 3.22, 0.04);
    crown.rotation.z = -0.025; // Playful crooked surreal tilt!
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.22, 1.15), trimMat);
    base.position.set(0, 0.11, 0);
    group.add(leftSide, rightSide, crown, base);

    // Ornate carved pediment orb on top
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), brassMat);
    finial.position.set(0, 3.55, 0.1);
    group.add(finial);

    // Left and right swung-open paneled wardrobe doors
    const makeDoor = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 1.12, 1.6, 0.52);
      pivot.rotation.y = side * 2.05;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.9, 0.1), woodMat);
      slab.position.set(-side * 0.53, 0, 0);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.35, 0.13), trimMat);
      panel.position.set(-side * 0.53, 0, 0);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), brassMat);
      knob.position.set(-side * 0.92, -0.05, 0.1);
      pivot.add(slab, panel, knob);
      return pivot;
    };
    group.add(makeDoor(-1), makeDoor(1));

    // Hanging coat sleeves peeking inside the top corners
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x513478, roughness: 0.85 });
    [-0.78, 0.78].forEach((cx) => {
      const coat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.4, 7), coatMat);
      coat.position.set(cx, 2.15, -0.1);
      group.add(coat);
    });

    portalMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 2.86), vortexMat);
    portalMesh.position.set(0, 1.62, 0.16);
    group.add(portalMesh);
    signY = 3.98;
  } else if (style === 'tv') {
    // Giant 1970s Console CRT Television (walk-in future world slot!)
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.52, metalness: 0.15 });
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x1c1c24, roughness: 0.4, metalness: 0.5 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd9e1ec, roughness: 0.2, metalness: 0.9 });

    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.55, 1.1), cabinetMat);
    cabinet.position.set(0, 1.45, -0.35);
    group.add(cabinet);

    // Tapered retro wooden legs
    [[-1.4, -0.1], [1.4, -0.1], [-1.4, -0.7], [1.4, -0.7]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.35, 8), cabinetMat);
      leg.position.set(lx, 0.17, lz);
      group.add(leg);
    });

    // Rotary tuning dials on right bezel
    [1.95, 1.55, 1.15].forEach((dy) => {
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 14), chromeMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.set(1.36, dy, 0.24);
      group.add(dial);
    });

    // Classic rabbit-ear antennas on top!
    [-1, 1].forEach((side) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 1.45, 6), chromeMat);
      ant.position.set(side * 0.42, 3.25, -0.2);
      ant.rotation.z = -side * 0.46;
      group.add(ant);
    });

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.08, 0.12), bezelMat);
    bezel.position.set(-0.26, 1.46, 0.18);
    group.add(bezel);

    portalMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.84), vortexMat);
    portalMesh.position.set(-0.26, 1.46, 0.26);
    group.add(portalMesh);
    signY = 3.25;
  } else {
    // Secret Hinged Bookshelf cracked slightly ajar with glowing mystery light!
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x452418, roughness: 0.62 });
    const bookColors = [0xff548e, 0x4de6ff, 0xffc65c, 0x9b6eff, 0x52e89d, 0xf26444];

    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.15, 0.55), woodMat);
    frame.position.set(0, 1.575, -0.25);
    group.add(frame);

    // Colorful book rows on the cracked-open door (swings outward into the room)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.15, 0, 0.06);
    doorPivot.rotation.y = dormant ? -0.28 : -1.75; // Slightly ajar if dormant, wide open if active!

    const backing = new THREE.Mesh(new THREE.BoxGeometry(2.25, 3.0, 0.34), woodMat);
    backing.position.set(1.12, 1.5, 0);
    doorPivot.add(backing);

    for (let s = 0; s < 5; s++) {
      const sy = 0.48 + s * 0.54;
      for (let b = 0; b < 9; b++) {
        const bh = 0.34 + ((s * 7 + b * 3) % 4) * 0.04;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.17, bh, 0.24),
          new THREE.MeshStandardMaterial({ color: bookColors[(s + b) % bookColors.length], roughness: 0.7 })
        );
        book.position.set(0.24 + b * 0.22, sy + bh * 0.5 - 0.18, 0.1);
        doorPivot.add(book);
      }
    }
    group.add(doorPivot);

    portalMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 2.86), vortexMat);
    portalMesh.position.set(0, 1.56, 0.04);
    group.add(portalMesh);
    signY = 3.55;
  }

  portalMesh.userData = {
    isPortal: !dormant,
    portalTarget: targetWorldId,
    portalTitle: title,
    portalObj: null,
  };

  // Diegetic neon-framed nameplate hovering neatly above the fixture
  const signTex = createPortalSignTexture(title, subtitle, colorA);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 0.67),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  );
  sign.position.set(0, signY, 0.35);
  group.add(sign);

  // Colored light spilling into the living room from the portal fixture
  const spillLight = new THREE.PointLight(colA, dormant ? 0.65 : 2.6, 8.5, 1.7);
  spillLight.position.set(0, 1.8, 1.1);
  group.add(spillLight);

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
    checkWalkThrough(playerWorldPos) {
      if (dormant || !targetWorldId) return false;
      localPos.copy(playerWorldPos);
      group.worldToLocal(localPos);
      return (
        Math.abs(localPos.x) < walkHalfW &&
        Math.abs(localPos.z) < 0.85 &&
        localPos.y >= -0.4 &&
        localPos.y < 3.2
      );
    },
    update(dt, elapsed) {
      hoverCurrent += (hoverTarget - hoverCurrent) * Math.min(1, dt * 8);
      vortexMat.uniforms.uTime.value = elapsed;
      vortexMat.uniforms.uHover.value = hoverCurrent;
      spillLight.intensity = (dormant ? 0.65 : 2.5) + hoverCurrent * 1.6 + Math.sin(elapsed * 2.5) * 0.2;
      extraAnim?.(elapsed);
    },
  };

  portalMesh.userData.portalObj = portalApi;
  return portalApi;
}
