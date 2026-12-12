import * as THREE from 'three';
import { createReturnPortal } from '../engine/portal.js';
import { createSkyDome, createGlowTexture } from '../engine/sky.js';

export const rainObservatoryWorld = {
  id: 'rain-observatory',
  name: 'Cloudspire Rain Loft',
  subtitle: 'Cozy Rooftop Pavilion Above Neon Mist',
  accentColor: '#ff9d5c',
  secondaryColor: '#5c7cff',
  soundscape: 'rain',
  background: 0x090b18,
  fog: { color: 0x11152c, density: 0.017 },

  create({ root, audio }) {
    // 1. Stormy Twilight Neon Sky
    const sky = createSkyDome({
      zenithColor: 0x080b1c,
      horizonColor: 0x261c42,
      nadirColor: 0x0d1226,
      nebulaColor: 0x5c2368,
      starIntensity: 0.35,
      auroraStrength: 0.0,
    });
    root.add(sky.mesh);

    // 2. Cozy Warm Interior vs Cool Rainy Exterior Lighting
    root.add(new THREE.HemisphereLight(0x7c8dff, 0x2a1829, 0.55));

    const neonRimLight = new THREE.DirectionalLight(0x6eb8ff, 0.65);
    neonRimLight.position.set(-18, 16, -24);
    root.add(neonRimLight);

    const warmLoungeLight = new THREE.PointLight(0xffa95a, 3.6, 16, 1.5);
    warmLoungeLight.position.set(0, 2.6, 0);
    root.add(warmLoungeLight);

    const magentaFill = new THREE.PointLight(0xff52b8, 1.8, 22, 1.6);
    magentaFill.position.set(-9, 3.5, -8);
    root.add(magentaFill);

    // 3. Elevated Architectural Rooftop Deck
    const slateMat = new THREE.MeshStandardMaterial({
      color: 0x151926,
      roughness: 0.28,
      metalness: 0.45,
    });
    const cedarMat = new THREE.MeshStandardMaterial({
      color: 0x4b2f21,
      roughness: 0.72,
      metalness: 0.08,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x1f2638,
      roughness: 0.38,
      metalness: 0.8,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x8cc8ff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.12,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    // Outer wet slate terrace
    const outerDeck = new THREE.Mesh(new THREE.BoxGeometry(18, 0.8, 18), slateMat);
    outerDeck.position.y = -0.4;
    root.add(outerDeck);

    // Glowing cyan architectural edge trim under terrace
    const edgeGlowMat = new THREE.MeshBasicMaterial({ color: 0x5ad8ff });
    const edgeRing = new THREE.Mesh(new THREE.BoxGeometry(18.12, 0.08, 18.12), edgeGlowMat);
    edgeRing.position.y = -0.08;
    root.add(edgeRing);

    // Raised warm cedar lounge platform in center
    const woodDeck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 8.6), cedarMat);
    woodDeck.position.set(0, 0.08, -0.4);
    root.add(woodDeck);

    // Four slim steel columns supporting an angled glass rain canopy
    const colOffsets = [
      [-4.6, -4.5],
      [4.6, -4.5],
      [-4.6, 3.7],
      [4.6, 3.7],
    ];
    colOffsets.forEach(([x, z]) => {
      const h = z < 0 ? 4.3 : 3.85;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, h, 10), steelMat);
      col.position.set(x, h / 2, z);
      root.add(col);
    });

    // Sloped glass skylight roof (warm & sheltered!)
    const canopyGroup = new THREE.Group();
    canopyGroup.position.set(0, 4.1, -0.4);
    canopyGroup.rotation.x = 0.055;
    const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.14, 9.2), steelMat);
    const canopyGlass = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.6), glassMat);
    canopyGlass.rotation.x = Math.PI / 2;
    canopyGlass.position.y = -0.02;
    canopyGroup.add(canopyFrame, canopyGlass);
    root.add(canopyGroup);

    // Panoramic glass balcony railings around terrace perimeter
    const railSides = [
      { w: 17.6, pos: [0, 0.55, -8.85], rotY: 0 },
      { w: 17.6, pos: [0, 0.55, 8.85], rotY: 0 },
      { w: 17.6, pos: [-8.85, 0.55, 0], rotY: Math.PI / 2 },
      { w: 17.6, pos: [8.85, 0.55, 0], rotY: Math.PI / 2 },
    ];
    railSides.forEach((s) => {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(s.w, 1.05), glassMat);
      panel.position.set(...s.pos);
      panel.rotation.y = s.rotY;
      root.add(panel);

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(s.w, 0.06, 0.07), steelMat);
      topBar.position.set(s.pos[0], 1.1, s.pos[2]);
      topBar.rotation.y = s.rotY;
      root.add(topBar);
    });

    // 4. Cozy Minimalist Lounge Furniture & Warm Paper Lanterns
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x262d42, roughness: 0.9 });
    const lowTable = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.34, 1.3), cedarMat);
    lowTable.position.set(0, 0.33, -0.8);
    root.add(lowTable);

    // Sofas flanking table
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 0.95), cushionMat);
    sofaBack.position.set(0, 0.42, 1.1);
    root.add(sofaBack);
    const sofaLeft = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 2.4), cushionMat);
    sofaLeft.position.set(-2.3, 0.4, -0.8);
    root.add(sofaLeft);

    // Glowing holographic centerpiece orb on the tea table
    const orbCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.24, 1),
      new THREE.MeshBasicMaterial({ color: 0xffc685, wireframe: true })
    );
    orbCore.position.set(0, 0.95, -0.8);
    root.add(orbCore);

    // 4 warm corner floor lanterns
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffc57a });
    const lanternGlowTex = createGlowTexture('#fff0cc', '#ff8c3a');
    [
      [-4.1, -4.0],
      [4.1, -4.0],
      [-4.1, 3.2],
      [4.1, 3.2],
    ].forEach(([lx, lz]) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 10), lanternMat);
      lamp.position.set(lx, 0.48, lz);
      root.add(lamp);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: lanternGlowTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.65,
        })
      );
      halo.scale.set(2.1, 2.1, 1);
      halo.position.set(lx, 0.55, lz);
      root.add(halo);
    });

    // 5. Distant Cyberpunk Skyline & Drifting Cloud Sea Below
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x0d1224,
      roughness: 0.75,
      metalness: 0.35,
    });
    const neonPalette = [0x46e8ff, 0xff5eb8, 0xffa652, 0x8b6eff];

    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + (Math.random() - 0.5) * 0.1;
      const dist = 34 + Math.random() * 44;
      const w = 3.5 + Math.random() * 6.5;
      const h = 22 + Math.random() * 48;
      const tx = Math.cos(a) * dist;
      const tz = Math.sin(a) * dist;

      const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), towerMat);
      tower.position.set(tx, h * 0.5 - 30, tz);
      root.add(tower);

      // Glowing vertical neon accent strip on tower face
      const neonCol = neonPalette[i % neonPalette.length];
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, h * 0.68, 0.28),
        new THREE.MeshBasicMaterial({ color: neonCol })
      );
      strip.position.set(
        tx - Math.cos(a) * (w * 0.52),
        h * 0.5 - 26,
        tz - Math.sin(a) * (w * 0.52)
      );
      root.add(strip);
    }

    // Distant gliding light-craft traffic streams
    const flyers = [];
    for (let i = 0; i < 16; i++) {
      const col = i % 2 === 0 ? 0xff7096 : 0x5eeaff;
      const flyer = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.14, 1.8),
        new THREE.MeshBasicMaterial({ color: col })
      );
      const laneZ = -18 - Math.random() * 34;
      const laneY = -10 + Math.random() * 14;
      const dir = i % 2 === 0 ? 1 : -1;
      flyer.rotation.y = Math.PI / 2;
      flyer.position.set((Math.random() - 0.5) * 90, laneY, laneZ);
      root.add(flyer);
      flyers.push({ mesh: flyer, speed: (7 + Math.random() * 9) * dir });
    }

    // 6. Falling Rain Streaks (single efficient LineSegments draw call)
    const rainCount = 750;
    const rainPositions = new Float32Array(rainCount * 2 * 3);
    const rainSpeeds = new Float32Array(rainCount);
    const resetDrop = (i, randomY = false) => {
      // Keep rain outside the glass canopy footprint (|x| < 5, z in [-5, 4.2])
      let x = (Math.random() - 0.5) * 32;
      let z = (Math.random() - 0.5) * 32;
      if (Math.abs(x) < 5.3 && z > -5.2 && z < 4.5) {
        x = x < 0 ? -5.6 - Math.random() * 9 : 5.6 + Math.random() * 9;
      }
      const y = randomY ? Math.random() * 16 : 13 + Math.random() * 5;
      const idx = i * 6;
      rainPositions[idx] = x;
      rainPositions[idx + 1] = y;
      rainPositions[idx + 2] = z;
      rainPositions[idx + 3] = x + 0.08;
      rainPositions[idx + 4] = y - 0.58;
      rainPositions[idx + 5] = z + 0.04;
      rainSpeeds[i] = 11 + Math.random() * 6;
    };
    for (let i = 0; i < rainCount; i++) resetDrop(i, true);

    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0x9bd6ff,
      transparent: true,
      opacity: 0.42,
    });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    root.add(rainLines);

    // 7. Return Portal on the Rear Balcony
    const returnPortal = createReturnPortal(new THREE.Vector3(0, 0, 6.9), Math.PI);
    root.add(returnPortal.group);

    let orbBoost = 0;

    return {
      portals: [returnPortal],
      boundsRadius: 8.3,
      spawn: { position: new THREE.Vector3(0, 0, 4.2), rotationY: 0 },
      onInteract() {
        orbBoost = 1.0;
        const notes = [293.66, 369.99, 440.0, 587.33];
        audio.playChime(notes[Math.floor(Math.random() * notes.length)], 0.07, 2.4);
      },
      update(dt, elapsed) {
        sky.update(elapsed);

        orbBoost = Math.max(0, orbBoost - dt * 1.3);
        orbCore.rotation.y += dt * (0.65 + orbBoost * 3.5);
        orbCore.rotation.x += dt * 0.4;
        orbCore.position.y = 0.95 + Math.sin(elapsed * 2.0) * 0.06;
        warmLoungeLight.intensity = 3.5 + Math.sin(elapsed * 3.1) * 0.22 + orbBoost * 1.4;

        // Animate rain streaks
        const arr = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          const idx = i * 6;
          const dy = rainSpeeds[i] * dt;
          arr[idx + 1] -= dy;
          arr[idx + 4] -= dy;
          if (arr[idx + 1] < -1.0) {
            resetDrop(i, false);
          }
        }
        rainGeo.attributes.position.needsUpdate = true;

        // Glide distant neon traffic
        flyers.forEach((f) => {
          f.mesh.position.x += f.speed * dt;
          if (f.mesh.position.x > 52) f.mesh.position.x = -52;
          if (f.mesh.position.x < -52) f.mesh.position.x = 52;
        });
      },
    };
  },
};
