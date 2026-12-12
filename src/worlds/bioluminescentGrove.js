import * as THREE from 'three';
import { createReturnPortal } from '../engine/portal.js';
import { createSkyDome, createGlowTexture } from '../engine/sky.js';

export const bioluminescentGroveWorld = {
  id: 'bioluminescent-grove',
  name: 'Bioluminescent Grove',
  subtitle: 'Midnight Glowing Forest & Mirror Pond',
  accentColor: '#48f5c8',
  secondaryColor: '#5674ff',
  soundscape: 'grove',
  background: 0x040b14,
  fog: { color: 0x071828, density: 0.022 },

  create({ root, audio }) {
    // 1. Sky Dome
    const sky = createSkyDome({
      zenithColor: 0x020814,
      horizonColor: 0x0a2638,
      nadirColor: 0x030c14,
      nebulaColor: 0x1e6678,
      starIntensity: 1.25,
      auroraStrength: 0.28,
      auroraColorA: 0x38f2c2,
      auroraColorB: 0x5d6bff,
    });
    root.add(sky.mesh);

    // 2. Lighting
    root.add(new THREE.HemisphereLight(0x55d6c2, 0x0a1726, 0.65));
    const moon = new THREE.DirectionalLight(0x9cecff, 0.65);
    moon.position.set(-14, 24, -18);
    root.add(moon);

    const pondGlow = new THREE.PointLight(0x3af0c8, 3.0, 22, 1.5);
    pondGlow.position.set(0, 1.8, 0);
    root.add(pondGlow);

    // 3. Soft Mossy Terrain Bowl (flat clearing in center, gentle rise toward outer woods)
    const terrainGeo = new THREE.PlaneGeometry(76, 76, 56, 56);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    const colors = [];
    const cMoss = new THREE.Color(0x0c2126);
    const cShore = new THREE.Color(0x133842);
    const cDeep = new THREE.Color(0x07131a);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      let y = 0;
      if (r < 6.8) {
        // Shallow pond basin
        y = -0.35 * (1 - r / 6.8);
      } else if (r > 13.5) {
        const edge = (r - 13.5) * 0.14;
        y = edge * edge * 0.35 + Math.sin(x * 0.25) * Math.cos(z * 0.25) * 0.55;
      } else {
        y = Math.sin(x * 0.32) * Math.cos(z * 0.32) * 0.12;
      }
      pos.setY(i, y);

      const c = r < 7.6 ? cShore : r < 18 ? cMoss : cDeep;
      colors.push(c.r, c.g, c.b);
    }
    terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrain = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.05,
      })
    );
    root.add(terrain);

    // 4. Custom Shader Mirror Pond
    const pondMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uColorDeep: { value: new THREE.Color(0x051c2c) },
        uColorGlow: { value: new THREE.Color(0x3ef2cf) },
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
        uniform vec3 uColorDeep;
        uniform vec3 uColorGlow;
        varying vec2 vUv;

        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          if (r > 1.0) discard;

          float wave1 = sin(r * 18.0 - uTime * 1.9) * 0.5 + 0.5;
          float wave2 = sin(p.x * 11.0 + p.y * 9.0 + uTime * 1.2) * 0.5 + 0.5;
          float shimmer = pow(wave1 * 0.6 + wave2 * 0.4, 2.2);

          vec3 col = mix(uColorDeep, uColorGlow, shimmer * 0.42 + smoothstep(0.62, 1.0, r) * 0.35);
          float alpha = smoothstep(1.0, 0.82, r) * 0.88;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const pond = new THREE.Mesh(new THREE.CircleGeometry(6.8, 48), pondMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.y = -0.02;
    root.add(pond);

    // Glowing stepping stones & lotus lights on the pond
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1b3340, roughness: 0.7 });
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const angle = THREE.MathUtils.lerp(-0.9, 0.9, t);
      const sx = Math.sin(angle) * 3.8;
      const sz = Math.cos(angle) * 3.8 - 1.4;
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.64, 0.14, 10), stoneMat);
      stone.position.set(sx, 0.03, sz);
      root.add(stone);
    }

    const lotuses = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const dist = 1.6 + (i % 3) * 1.45;
      const lotus = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.2, 1),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x62ffda : 0xb388ff })
      );
      lotus.scale.set(1.2, 0.55, 1.2);
      lotus.position.set(Math.cos(a) * dist, 0.08, Math.sin(a) * dist);
      root.add(lotus);
      lotuses.push({ mesh: lotus, phase: i * 1.1 });
    }

    // 5. Bioluminescent Crystalline Trees Ringing the Clearing
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x151e2c, roughness: 0.88 });
    const canopyColors = [0x2df2c8, 0x4ca6ff, 0x9b6eff, 0x3ef59c];
    const canopyMeshes = [];

    const treeCount = 16;
    for (let i = 0; i < treeCount; i++) {
      const a = (i / treeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
      // Leave clean opening in front of Return Portal (south, angle ~ PI/2 in sin/cos -> z+)
      const dist = 10.8 + (i % 3) * 3.6 + Math.random() * 1.8;
      const tx = Math.cos(a) * dist;
      const tz = Math.sin(a) * dist;
      if (Math.abs(tx) < 3.4 && tz > 7.5) continue;

      const treeGroup = new THREE.Group();
      treeGroup.position.set(tx, 0, tz);

      const height = 5.4 + Math.random() * 4.2;
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3((Math.random() - 0.5) * 0.8, height * 0.45, (Math.random() - 0.5) * 0.8),
        new THREE.Vector3((Math.random() - 0.5) * 1.2, height, (Math.random() - 0.5) * 1.2),
      ]);
      const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.26, 7, false), barkMat);
      treeGroup.add(trunk);

      const topPt = trunkCurve.getPoint(1);
      const colHex = canopyColors[i % canopyColors.length];
      const canopyMat = new THREE.MeshStandardMaterial({
        color: colHex,
        emissive: colHex,
        emissiveIntensity: 0.55,
        roughness: 0.4,
        transparent: true,
        opacity: 0.84,
      });

      // Layered glowing crown clusters
      for (let c = 0; c < 3; c++) {
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.35 + Math.random() * 0.75, 1),
          canopyMat
        );
        crown.scale.set(1.25, 0.75, 1.25);
        crown.position.set(
          topPt.x + (Math.random() - 0.5) * 1.6,
          topPt.y + (c - 1) * 0.55,
          topPt.z + (Math.random() - 0.5) * 1.6
        );
        treeGroup.add(crown);
        canopyMeshes.push({ mesh: crown, mat: canopyMat, phase: i * 0.7 + c });
      }

      // Hanging glowing willow tendrils
      const tendrilMat = new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: 0.55,
      });
      for (let v = 0; v < 4; v++) {
        const va = (v / 4) * Math.PI * 2 + Math.random();
        const len = 1.6 + Math.random() * 2.2;
        const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.008, len, 5), tendrilMat);
        vine.position.set(
          topPt.x + Math.cos(va) * 1.25,
          topPt.y - len * 0.5 - 0.3,
          topPt.z + Math.sin(va) * 1.25
        );
        treeGroup.add(vine);
      }

      root.add(treeGroup);
    }

    // 6. Instanced Glowing Mushrooms (Quest-friendly single draw call per part)
    const mushCount = 85;
    const stemGeo = new THREE.CylinderGeometry(0.05, 0.08, 0.42, 7);
    const capGeo = new THREE.SphereGeometry(0.24, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xb9f5ea, emissive: 0x1b665d, emissiveIntensity: 0.35 });
    const capMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const stems = new THREE.InstancedMesh(stemGeo, stemMat, mushCount);
    const caps = new THREE.InstancedMesh(capGeo, capMat, mushCount);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    const mushPalette = [0x3df7c8, 0x5eb8ff, 0xc17aff, 0x6bffa8];

    for (let i = 0; i < mushCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 7.2 + Math.random() * 11.5;
      const x = Math.cos(a) * dist;
      const z = Math.sin(a) * dist;
      const s = 0.65 + Math.random() * 1.45;

      dummy.position.set(x, 0.2 * s, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set((Math.random() - 0.5) * 0.2, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.2);
      dummy.updateMatrix();
      stems.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 0.38 * s, z);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(mushPalette[i % mushPalette.length]);
      caps.setColorAt(i, tmpCol);
    }
    stems.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    caps.instanceColor.needsUpdate = true;
    root.add(stems, caps);

    // 7. Drifting Fireflies / Luminous Spores
    const fireflyCount = 260;
    const ffPositions = new Float32Array(fireflyCount * 3);
    const ffSeeds = new Float32Array(fireflyCount);
    for (let i = 0; i < fireflyCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 19;
      ffPositions[i * 3] = Math.cos(a) * r;
      ffPositions[i * 3 + 1] = 0.5 + Math.random() * 6.5;
      ffPositions[i * 3 + 2] = Math.sin(a) * r;
      ffSeeds[i] = Math.random() * Math.PI * 2;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
    const ffMat = new THREE.PointsMaterial({
      size: 0.26,
      map: createGlowTexture('#ffffff', '#4affd4'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0x7affea,
    });
    const fireflies = new THREE.Points(ffGeo, ffMat);
    root.add(fireflies);

    // 8. Interactive Expanding Ripple Rings (spawned on trigger/click)
    const ripples = [];
    const spawnRipple = (point) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.28, 32),
        new THREE.MeshBasicMaterial({
          color: 0x6effe0,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(point.x, 0.05, point.z);
      root.add(ring);
      ripples.push({ mesh: ring, age: 0 });
      const notes = [523.25, 587.33, 659.25, 783.99, 987.77];
      audio.playChime(notes[Math.floor(Math.random() * notes.length)], 0.075, 2.0);
    };

    // 9. Return Portal back to Sanctuary Hub
    const returnPortal = createReturnPortal(new THREE.Vector3(0, 0, 12.2), Math.PI);
    root.add(returnPortal.group);

    return {
      portals: [returnPortal],
      boundsRadius: 19.5,
      spawn: { position: new THREE.Vector3(0, 0, 8.2), rotationY: 0 },
      onInteract(hitPoint) {
        spawnRipple(hitPoint);
      },
      update(dt, elapsed) {
        sky.update(elapsed);
        pondMat.uniforms.uTime.value = elapsed;

        // Gentle lotus bobbing
        lotuses.forEach((l) => {
          l.mesh.position.y = 0.08 + Math.sin(elapsed * 1.4 + l.phase) * 0.04;
          l.mesh.rotation.y = elapsed * 0.25 + l.phase;
        });

        // Subtle breathing luminescence in trees
        canopyMeshes.forEach((c) => {
          c.mat.emissiveIntensity = 0.48 + Math.sin(elapsed * 1.2 + c.phase) * 0.14;
        });

        // Drift fireflies upward & sideways
        const arr = ffGeo.attributes.position.array;
        for (let i = 0; i < fireflyCount; i++) {
          const idx = i * 3;
          const seed = ffSeeds[i];
          arr[idx] += Math.sin(elapsed * 0.6 + seed) * dt * 0.22;
          arr[idx + 1] += dt * (0.14 + (i % 5) * 0.03);
          arr[idx + 2] += Math.cos(elapsed * 0.5 + seed) * dt * 0.22;
          if (arr[idx + 1] > 7.5) arr[idx + 1] = 0.45;
        }
        ffGeo.attributes.position.needsUpdate = true;

        // Update interactive ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.age += dt;
          const s = 1 + r.age * 7.5;
          r.mesh.scale.set(s, s, 1);
          r.mesh.material.opacity = Math.max(0, 0.9 * (1 - r.age / 1.5));
          if (r.age >= 1.5) {
            root.remove(r.mesh);
            r.mesh.geometry.dispose();
            r.mesh.material.dispose();
            ripples.splice(i, 1);
          }
        }
      },
    };
  },
};
