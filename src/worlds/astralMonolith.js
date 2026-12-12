import * as THREE from 'three';
import { createReturnPortal } from '../engine/portal.js';
import { createSkyDome, createGlowTexture } from '../engine/sky.js';

export const astralMonolithWorld = {
  id: 'astral-monolith',
  name: 'Astral Monolith',
  subtitle: 'Ringed Gas Giant, Aurora & Floating Obelisks',
  accentColor: '#9b7bff',
  secondaryColor: '#3ef2d6',
  soundscape: 'monolith',
  background: 0x050512,
  fog: { color: 0x0e0c26, density: 0.012 },

  create({ root, audio }) {
    // 1. Deep Cosmic Sky with Vivid Animated Aurora Curtains
    const sky = createSkyDome({
      zenithColor: 0x03030d,
      horizonColor: 0x1d143d,
      nadirColor: 0x080716,
      nebulaColor: 0x5c2b96,
      starIntensity: 1.5,
      auroraStrength: 0.65,
      auroraColorA: 0x3ef2d6,
      auroraColorB: 0xa266ff,
    });
    root.add(sky.mesh);

    // 2. Lighting
    root.add(new THREE.HemisphereLight(0xa38cff, 0x19122b, 0.72));
    const planetLight = new THREE.DirectionalLight(0xd9bfff, 0.95);
    planetLight.position.set(14, 24, -36);
    root.add(planetLight);

    const obeliskGlow = new THREE.PointLight(0x52f2e0, 4.0, 26, 1.4);
    obeliskGlow.position.set(0, 4.5, 0);
    root.add(obeliskGlow);

    // 3. Monumental Ringed Gas Giant Hovering on the Horizon
    const planetGroup = new THREE.Group();
    planetGroup.position.set(16, 26, -78);
    planetGroup.rotation.z = 0.28;
    root.add(planetGroup);

    const planetMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec2 vUv;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec2 vUv;
        void main() {
          float bands = sin(vUv.y * 28.0 + sin(vUv.x * 8.0 + uTime * 0.05) * 1.4) * 0.5 + 0.5;
          float fine = sin(vUv.y * 62.0) * 0.5 + 0.5;
          vec3 colA = vec3(0.28, 0.16, 0.52);
          vec3 colB = vec3(0.74, 0.48, 0.76);
          vec3 colC = vec3(0.32, 0.76, 0.85);
          vec3 base = mix(colA, colB, bands);
          base = mix(base, colC, fine * 0.28);

          vec3 lightDir = normalize(vec3(0.45, 0.6, 0.65));
          float diff = max(0.08, dot(vNormal, lightDir));
          float rim = pow(1.0 - max(0.0, vNormal.z), 2.8);
          vec3 finalCol = base * diff + vec3(0.55, 0.85, 1.0) * rim * 0.45;
          gl_FragColor = vec4(finalCol, 1.0);
        }
      `,
    });
    const planet = new THREE.Mesh(new THREE.SphereGeometry(18, 36, 28), planetMat);
    planetGroup.add(planet);

    // Tilted luminous planetary rings
    const ringMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          if (r < 0.52 || r > 1.0) discard;
          float stripes = sin(r * 75.0) * 0.5 + 0.5;
          float gap = smoothstep(0.02, 0.05, abs(r - 0.76));
          vec3 col = mix(vec3(0.62, 0.48, 0.92), vec3(0.42, 0.92, 0.9), stripes);
          float alpha = smoothstep(0.52, 0.58, r) * smoothstep(1.0, 0.9, r) * (0.28 + stripes * 0.35) * gap;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const planetRings = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), ringMat);
    planetRings.rotation.x = Math.PI * 0.42;
    planetGroup.add(planetRings);

    // 4. Twilight Crystalline Sand Dunes Terrain
    const terrainGeo = new THREE.PlaneGeometry(110, 110, 64, 64);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    const cols = [];
    const cInner = new THREE.Color(0x16122c);
    const cDune = new THREE.Color(0x231942);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const flatBlend = THREE.MathUtils.smoothstep(r, 11, 24);
      const y = flatBlend * (Math.sin(x * 0.12) * Math.cos(z * 0.14) * 1.8 + Math.sin(r * 0.2) * 0.7);
      pos.setY(i, y);
      const c = cInner.clone().lerp(cDune, flatBlend);
      cols.push(c.r, c.g, c.b);
    }
    terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    terrainGeo.computeVertexNormals();
    root.add(
      new THREE.Mesh(
        terrainGeo,
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.78,
          metalness: 0.22,
        })
      )
    );

    // 5. Central Hovering Fractured Obsidian Obelisk & Energy Rings
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x0f101c,
      roughness: 0.22,
      metalness: 0.85,
    });
    const seamMat = new THREE.MeshBasicMaterial({ color: 0x4ef7e2 });

    const centralGroup = new THREE.Group();
    centralGroup.position.set(0, 4.6, 0);
    root.add(centralGroup);

    const obeliskLower = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.6, 4), obsidianMat);
    obeliskLower.rotation.x = Math.PI;
    obeliskLower.position.y = -1.9;
    const obeliskUpper = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.8, 4), obsidianMat);
    obeliskUpper.position.y = 2.6;
    const coreShard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshBasicMaterial({ color: 0x7afff0 })
    );
    centralGroup.add(obeliskLower, obeliskUpper, coreShard);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.055, 8, 56),
      new THREE.MeshBasicMaterial({ color: 0x56f5e3 })
    );
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.045, 8, 56),
      new THREE.MeshBasicMaterial({ color: 0xb17aff })
    );
    ringA.rotation.x = 0.7;
    ringB.rotation.y = 0.9;
    centralGroup.add(ringA, ringB);

    // 6. Outer Circle of Levitating Monoliths with Glowing Runes
    const monoliths = [];
    const monoCount = 10;
    for (let i = 0; i < monoCount; i++) {
      const a = (i / monoCount) * Math.PI * 2;
      // Leave clear path in front of Return Portal at z+
      if (Math.abs(Math.sin(a)) < 0.25 && Math.cos(a) > 0.7) continue;

      const dist = 13.5;
      const mGroup = new THREE.Group();
      const baseY = 3.2 + (i % 3) * 0.7;
      mGroup.position.set(Math.sin(a) * dist, baseY, Math.cos(a) * dist);
      mGroup.rotation.y = a;

      const h = 4.6 + (i % 4) * 1.1;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, h, 0.52), obsidianMat);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.76, 0.56), seamMat);
      mGroup.add(body, seam);
      root.add(mGroup);
      monoliths.push({ group: mGroup, baseY, phase: i * 0.85 });
    }

    // Glowing crystal clusters jutting from dunes
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x9b72ff,
      emissive: 0x5d35cc,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.3,
    });
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 8.5 + Math.random() * 18;
      const cx = Math.cos(a) * dist;
      const cz = Math.sin(a) * dist;
      if (Math.abs(cx) < 3.2 && cz > 9) continue;
      const ch = 0.9 + Math.random() * 2.2;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.28 + Math.random() * 0.22, ch, 5), crystalMat);
      shard.position.set(cx, ch * 0.4, cz);
      shard.rotation.set((Math.random() - 0.5) * 0.35, Math.random() * Math.PI, (Math.random() - 0.5) * 0.35);
      root.add(shard);
    }

    // 7. Rising Low-Gravity Stardust Motes
    const dustCount = 240;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 24;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = Math.random() * 14;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        size: 0.24,
        map: createGlowTexture('#ffffff', '#9c7dff'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    root.add(dust);

    // 8. Interactive Harmonic Pulse Waves
    const pulses = [];
    const triggerPulse = () => {
      const wave = new THREE.Mesh(
        new THREE.RingGeometry(0.6, 0.95, 48),
        new THREE.MeshBasicMaterial({
          color: 0x62fff0,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      wave.rotation.x = -Math.PI / 2;
      wave.position.set(0, 0.15, 0);
      root.add(wave);
      pulses.push({ mesh: wave, age: 0 });
      audio.playChime(220, 0.08, 2.8);
      audio.playChime(329.63, 0.06, 2.5);
    };

    // 9. Return Portal back to Sanctuary Hub
    const returnPortal = createReturnPortal(new THREE.Vector3(0, 0, 15.2), Math.PI);
    root.add(returnPortal.group);

    return {
      portals: [returnPortal],
      boundsRadius: 24,
      spawn: { position: new THREE.Vector3(0, 0, 10.6), rotationY: 0 },
      onInteract() {
        triggerPulse();
      },
      update(dt, elapsed) {
        sky.update(elapsed);
        planetMat.uniforms.uTime.value = elapsed;

        centralGroup.position.y = 4.6 + Math.sin(elapsed * 0.85) * 0.28;
        obeliskUpper.rotation.y = elapsed * 0.22;
        obeliskLower.rotation.y = -elapsed * 0.22;
        coreShard.rotation.y = elapsed * 1.1;
        ringA.rotation.z = elapsed * 0.5;
        ringA.rotation.x = 0.7 + Math.sin(elapsed * 0.4) * 0.25;
        ringB.rotation.x = -elapsed * 0.38;
        ringB.rotation.z = elapsed * 0.25;

        monoliths.forEach((m) => {
          m.group.position.y = m.baseY + Math.sin(elapsed * 0.7 + m.phase) * 0.42;
        });

        const arr = dustGeo.attributes.position.array;
        for (let i = 0; i < dustCount; i++) {
          arr[i * 3 + 1] += dt * 0.35;
          if (arr[i * 3 + 1] > 14) arr[i * 3 + 1] = 0.2;
        }
        dustGeo.attributes.position.needsUpdate = true;

        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          p.age += dt;
          const s = 1 + p.age * 16;
          p.mesh.scale.set(s, s, 1);
          p.mesh.material.opacity = Math.max(0, 0.9 * (1 - p.age / 1.8));
          if (p.age >= 1.8) {
            root.remove(p.mesh);
            p.mesh.geometry.dispose();
            p.mesh.material.dispose();
            pulses.splice(i, 1);
          }
        }
      },
    };
  },
};
