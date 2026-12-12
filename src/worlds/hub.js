import * as THREE from 'three';
import { createPortal } from '../engine/portal.js';
import { createSkyDome, createGlowTexture, createStoneFloorTexture } from '../engine/sky.js';

export const hubWorld = {
  id: 'hub',
  name: 'The Sanctuary',
  subtitle: 'Starlit Portal Observatory',
  accentColor: '#f6c478',
  soundscape: 'hub',
  background: 0x050712,
  fog: { color: 0x0b1024, density: 0.014 },

  create({ root, worldsMap, audio }) {
    // 1. Sky Dome
    const sky = createSkyDome({
      zenithColor: 0x040715,
      horizonColor: 0x1a2346,
      nadirColor: 0x090d1f,
      nebulaColor: 0x5c3788,
      starIntensity: 1.35,
      auroraStrength: 0.16,
      auroraColorA: 0x62b8ff,
      auroraColorB: 0xf6c478,
    });
    root.add(sky.mesh);

    // 2. Lighting
    const hemi = new THREE.HemisphereLight(0x8aa8ff, 0x1b172c, 0.72);
    root.add(hemi);

    const moonLight = new THREE.DirectionalLight(0xcde0ff, 0.85);
    moonLight.position.set(16, 28, -14);
    root.add(moonLight);

    const warmCoreLight = new THREE.PointLight(0xffcb7d, 3.2, 20, 1.5);
    warmCoreLight.position.set(0, 2.8, 0);
    root.add(warmCoreLight);

    // 3. Main Floating Observatory Terrace
    const stoneTex = createStoneFloorTexture({
      base: '#161c2e',
      accent: '#242e4d',
      ringColor: '#d9b171',
    });

    const floorMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.65,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 16.2, 1.2, 48), floorMat);
    floor.position.y = -0.6;
    root.add(floor);

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xcfa567,
      roughness: 0.3,
      metalness: 0.82,
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: 0x1b2236,
      roughness: 0.6,
      metalness: 0.3,
    });

    // Rim gold trim ring
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(17.4, 0.11, 10, 64), brassMat);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.04;
    root.add(rimRing);

    // Central raised dais
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.6, 0.28, 36), darkStoneMat);
    dais.position.y = 0.14;
    root.add(dais);

    const daisTrim = new THREE.Mesh(new THREE.TorusGeometry(3.12, 0.045, 8, 48), brassMat);
    daisTrim.rotation.x = Math.PI / 2;
    daisTrim.position.y = 0.29;
    root.add(daisTrim);

    // 4. Open Celestial Colonnade & Sweeping Observatory Dome Ribs
    const ribCount = 8;
    const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.16, 12, 48), brassMat);
    oculusRing.rotation.x = Math.PI / 2;
    oculusRing.position.y = 14.2;
    root.add(oculusRing);

    for (let i = 0; i < ribCount; i++) {
      const a = (i / ribCount) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * 16.6;
      const pz = Math.sin(a) * 16.6;

      // Perimeter stone column
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 6.4, 12), darkStoneMat);
      col.position.set(px, 3.2, pz);
      root.add(col);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.34, 0.3, 12), brassMat);
      cap.position.set(px, 6.45, pz);
      root.add(cap);

      // Curved overhead dome rib connecting column top to central oculus
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(px, 6.5, pz),
        new THREE.Vector3(Math.cos(a) * 13.5, 13.2, Math.sin(a) * 13.5),
        new THREE.Vector3(Math.cos(a) * 4.2, 14.2, Math.sin(a) * 4.2)
      );
      const ribGeo = new THREE.TubeGeometry(curve, 20, 0.11, 8, false);
      const rib = new THREE.Mesh(ribGeo, brassMat);
      root.add(rib);
    }

    // Perimeter low balustrade posts
    const postCount = 32;
    for (let i = 0; i < postCount; i++) {
      const a = (i / postCount) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.16), darkStoneMat);
      post.position.set(Math.cos(a) * 17.1, 0.42, Math.sin(a) * 17.1);
      post.rotation.y = -a;
      root.add(post);
    }
    const rail = new THREE.Mesh(new THREE.TorusGeometry(17.1, 0.06, 8, 64), brassMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 0.86;
    root.add(rail);

    // 5. Central Rotating Celestial Orrery
    const orrery = new THREE.Group();
    orrery.position.set(0, 2.75, 0);
    root.add(orrery);

    const sunCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 2),
      new THREE.MeshBasicMaterial({ color: 0xffe4a8 })
    );
    orrery.add(sunCore);

    const glowTex = createGlowTexture('#fff6d6', '#f6b868');
    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffcc77,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunHalo.scale.set(3.2, 3.2, 1);
    orrery.add(sunHalo);

    const ringSpecs = [
      { radius: 0.95, tiltX: 0.45, tiltZ: 0.2, speed: 0.42, planetColor: 0x6ce5ff },
      { radius: 1.48, tiltX: -0.65, tiltZ: 0.35, speed: -0.28, planetColor: 0x7effb2 },
      { radius: 2.02, tiltX: 0.25, tiltZ: -0.55, speed: 0.18, planetColor: 0xc58aff },
    ];
    const orreryRings = ringSpecs.map((spec) => {
      const pivot = new THREE.Group();
      pivot.rotation.set(spec.tiltX, 0, spec.tiltZ);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, 0.024, 8, 48), brassMat);
      ring.rotation.x = Math.PI / 2;
      pivot.add(ring);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 14),
        new THREE.MeshBasicMaterial({ color: spec.planetColor })
      );
      orb.position.set(spec.radius, 0, 0);
      pivot.add(orb);
      orrery.add(pivot);
      return { pivot, speed: spec.speed };
    });

    // 6. Automatically Arrange Destination Portals + 2 Dormant Expansion Slots
    const destinationWorlds = Array.from(worldsMap.values()).filter((w) => w.id !== 'hub');
    const totalSlots = Math.max(destinationWorlds.length + 2, 5);
    const portals = [];
    const portalRadius = 12.6;

    // Fan slots neatly across the forward hemisphere (-135° to +135° around -Z)
    for (let i = 0; i < totalSlots; i++) {
      const t = totalSlots === 1 ? 0.5 : i / (totalSlots - 1);
      // Place active portals centered in front (-Z), dormant slots on outer flanks
      const angle = THREE.MathUtils.lerp(-Math.PI * 0.68, Math.PI * 0.68, t);
      const px = Math.sin(angle) * portalRadius;
      const pz = -Math.cos(angle) * portalRadius;
      const rotY = Math.atan2(-px, -pz);

      // Map middle slots to active worlds, outer edges to dormant slots
      const activeOffset = Math.floor((totalSlots - destinationWorlds.length) / 2);
      const worldIdx = i - activeOffset;
      const worldDef = worldIdx >= 0 && worldIdx < destinationWorlds.length ? destinationWorlds[worldIdx] : null;

      const portal = worldDef
        ? createPortal({
            targetWorldId: worldDef.id,
            title: worldDef.name,
            subtitle: worldDef.subtitle,
            colorA: worldDef.accentColor || '#6ce5ff',
            colorB: worldDef.secondaryColor || '#6a5cff',
            position: new THREE.Vector3(px, 0, pz),
            rotationY: rotY,
            dormant: false,
          })
        : createPortal({
            targetWorldId: null,
            title: 'Uncharted Realm',
            subtitle: 'Add a new world to open',
            colorA: '#7a8db8',
            colorB: '#3b4766',
            position: new THREE.Vector3(px, 0, pz),
            rotationY: rotY,
            dormant: true,
          });

      root.add(portal.group);
      portals.push(portal);

      // Subtle glowing pathway strip from central dais toward each active portal
      if (worldDef) {
        const pathLen = portalRadius - 4.6;
        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(0.18, pathLen),
          new THREE.MeshBasicMaterial({
            color: worldDef.accentColor || '#f6c478',
            transparent: true,
            opacity: 0.32,
          })
        );
        strip.rotation.x = -Math.PI / 2;
        strip.rotation.z = -angle;
        const midR = 3.7 + pathLen * 0.5;
        strip.position.set(Math.sin(angle) * midR, 0.02, -Math.cos(angle) * midR);
        root.add(strip);
      }
    }

    // 7. Drifting Sea of Clouds Below the Terrace
    const cloudTex = createGlowTexture('rgba(165, 195, 255, 0.32)', 'rgba(84, 112, 180, 0.14)');
    const clouds = [];
    for (let i = 0; i < 32; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 48;
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cloudTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.35 + Math.random() * 0.3,
        })
      );
      const scale = 14 + Math.random() * 20;
      sprite.scale.set(scale * 1.6, scale * 0.75, 1);
      sprite.position.set(Math.cos(a) * dist, -5.5 - Math.random() * 6, Math.sin(a) * dist);
      root.add(sprite);
      clouds.push({ sprite, angle: a, dist, speed: 0.015 + Math.random() * 0.02 });
    }

    // 8. Floating Warm Sky Lanterns around Perimeter
    const lanternTex = createGlowTexture('#fff5d4', '#ffaa44');
    const lanterns = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + Math.random() * 0.2;
      const dist = 19 + Math.random() * 14;
      const baseY = 1.5 + Math.random() * 10;
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: lanternTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const s = 0.7 + Math.random() * 0.7;
      sprite.scale.set(s, s, 1);
      sprite.position.set(Math.cos(a) * dist, baseY, Math.sin(a) * dist);
      root.add(sprite);
      lanterns.push({ sprite, baseY, phase: Math.random() * Math.PI * 2, speed: 0.5 + Math.random() * 0.6 });
    }

    // Interactive orrery pulse state
    let orreryPulse = 0;

    return {
      portals,
      boundsRadius: 16.4,
      spawn: { position: new THREE.Vector3(0, 0, 7.6), rotationY: 0 },
      onInteract() {
        orreryPulse = 1.0;
        const notes = [440, 554.37, 659.25, 880];
        audio.playChime(notes[Math.floor(Math.random() * notes.length)], 0.075, 2.2);
      },
      update(dt, elapsed) {
        sky.update(elapsed);

        orreryPulse = Math.max(0, orreryPulse - dt * 1.4);
        const boost = 1 + orreryPulse * 3.0;
        orrery.position.y = 2.75 + Math.sin(elapsed * 0.9) * 0.12;
        sunCore.rotation.y = elapsed * 0.4;
        sunCore.scale.setScalar(1 + orreryPulse * 0.25);
        sunHalo.scale.setScalar(3.2 + Math.sin(elapsed * 2.1) * 0.2 + orreryPulse * 1.3);

        orreryRings.forEach((r) => {
          r.pivot.rotation.y += dt * r.speed * boost;
        });

        clouds.forEach((c) => {
          c.angle += dt * c.speed;
          c.sprite.position.x = Math.cos(c.angle) * c.dist;
          c.sprite.position.z = Math.sin(c.angle) * c.dist;
        });

        lanterns.forEach((l) => {
          l.sprite.position.y = l.baseY + Math.sin(elapsed * l.speed + l.phase) * 0.55;
        });
      },
    };
  },
};
