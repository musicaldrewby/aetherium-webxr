import * as THREE from 'three';
import { createSkyDome, createGlowTexture } from '../engine/sky.js';
import {
  createHardwoodTexture,
  createRetroWallpaperTexture,
  createPsychedelicRugTexture,
  createSurrealPaintingTexture,
  createLavaLamp,
  createCRTScreenMaterial,
  createDomesticPortal,
} from '../engine/livingRoomProps.js';

export const hubWorld = {
  id: 'hub',
  name: 'Interdimensional Living Room',
  subtitle: 'Meow Wolf–Style Portal Sanctuary',
  accentColor: '#ff70c6',
  soundscape: 'hub',
  background: 0x090518,
  fog: { color: 0x130a26, density: 0.016 },

  create({ root, worldsMap, audio }) {
    // 1. Cosmic Nebula & Neon Aurora Sky Dome Overhead (visible where the ceiling dissolved!)
    const sky = createSkyDome({
      zenithColor: 0x09041d,
      horizonColor: 0x2a1045,
      nadirColor: 0x0a0618,
      nebulaColor: 0x9b2c9b,
      starIntensity: 1.55,
      auroraStrength: 0.58,
      auroraColorA: 0x45f5e0,
      auroraColorB: 0xff4fc8,
    });
    root.add(sky.mesh);

    // 2. Warm Domestic + Psychedelic Neon Lighting
    root.add(new THREE.HemisphereLight(0xb992ff, 0x3b1f2c, 0.78));

    const ceilingNebulaLight = new THREE.DirectionalLight(0xd9b3ff, 0.72);
    ceilingNebulaLight.position.set(6, 18, 4);
    root.add(ceilingNebulaLight);

    const cozyCenterLight = new THREE.PointLight(0xffbe7a, 2.4, 15, 1.5);
    cozyCenterLight.position.set(0, 3.2, 1.6);
    root.add(cozyCenterLight);

    const uvAccentLight = new THREE.PointLight(0xff4ac6, 1.6, 16, 1.6);
    uvAccentLight.position.set(-4.5, 4.5, -2.5);
    root.add(uvAccentLight);

    // 3. Hardwood Floor & Lush Psychedelic Patterned Area Rug
    const roomHalf = 7.4;
    const roomSize = roomHalf * 2;
    const wallHeight = 4.35;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(roomSize, roomSize),
      new THREE.MeshStandardMaterial({
        map: createHardwoodTexture(),
        roughness: 0.62,
        metalness: 0.1,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 4.4),
      new THREE.MeshStandardMaterial({
        map: createPsychedelicRugTexture(),
        roughness: 0.94,
        metalness: 0.02,
      })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.015, 0.9);
    root.add(rug);

    // Woven cream fringe edges on the rug
    const fringeMat = new THREE.MeshBasicMaterial({ color: 0xe8d5b5 });
    [-2.95, 2.95].forEach((fx) => {
      const fringe = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.32), fringeMat);
      fringe.rotation.x = -Math.PI / 2;
      fringe.position.set(fx, 0.013, 0.9);
      root.add(fringe);
    });

    // 4. Retro Patterned Wallpaper Walls with Fractured Neon Cosmic Rim
    const wallpaperMat = new THREE.MeshStandardMaterial({
      map: createRetroWallpaperTexture(),
      roughness: 0.8,
      metalness: 0.05,
    });
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2016, roughness: 0.56, metalness: 0.14 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x24182a, roughness: 0.7 });

    const wallSpecs = [
      { pos: [0, wallHeight / 2, -roomHalf], rotY: 0 },
      { pos: [0, wallHeight / 2, roomHalf], rotY: Math.PI },
      { pos: [-roomHalf, wallHeight / 2, 0], rotY: Math.PI / 2 },
      { pos: [roomHalf, wallHeight / 2, 0], rotY: -Math.PI / 2 },
    ];

    wallSpecs.forEach((w) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(...w.pos);
      wGroup.rotation.y = w.rotY;

      const panel = new THREE.Mesh(new THREE.PlaneGeometry(roomSize, wallHeight), wallpaperMat);
      wGroup.add(panel);

      // Lower wainscoting & dark wood baseboard + chair rail
      const wainscot = new THREE.Mesh(new THREE.BoxGeometry(roomSize, 0.88, 0.08), wainscotMat);
      wainscot.position.set(0, -wallHeight / 2 + 0.44, 0.03);
      const baseboard = new THREE.Mesh(new THREE.BoxGeometry(roomSize, 0.18, 0.12), walnutMat);
      baseboard.position.set(0, -wallHeight / 2 + 0.09, 0.05);
      const chairRail = new THREE.Mesh(new THREE.BoxGeometry(roomSize, 0.08, 0.12), walnutMat);
      chairRail.position.set(0, -wallHeight / 2 + 0.9, 0.05);
      wGroup.add(wainscot, baseboard, chairRail);

      // Jagged cracked-reality glowing neon molding shards along top edge where ceiling melted away!
      for (let s = 0; s < 10; s++) {
        const sx = -roomHalf + 0.8 + s * (roomSize / 10);
        const shardH = 0.25 + ((s * 17) % 5) * 0.16;
        const shard = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, shardH, 4),
          new THREE.MeshStandardMaterial({
            color: s % 2 === 0 ? 0xff4fc8 : 0x45f5e0,
            emissive: s % 2 === 0 ? 0xff4fc8 : 0x45f5e0,
            emissiveIntensity: 0.55,
            roughness: 0.3,
          })
        );
        shard.position.set(sx, wallHeight / 2 + shardH * 0.25, 0.04);
        shard.rotation.z = ((s % 3) - 1) * 0.25;
        wGroup.add(shard);
      }

      root.add(wGroup);
    });

    // Corner wooden columns + erupting iridescent crystal clusters & curling neon vines
    const crystalColors = [0xff4fc8, 0x45f5e0, 0x9b6eff, 0xffc857];
    [
      [-roomHalf + 0.25, -roomHalf + 0.25],
      [roomHalf - 0.25, -roomHalf + 0.25],
      [-roomHalf + 0.25, roomHalf - 0.25],
      [roomHalf - 0.25, roomHalf - 0.25],
    ].forEach(([cx, cz], cIdx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallHeight + 0.2, 0.32), walnutMat);
      col.position.set(cx, wallHeight / 2, cz);
      root.add(col);

      // Glowing crystals bursting from wall seams
      const cCol = crystalColors[cIdx % crystalColors.length];
      const cMat = new THREE.MeshStandardMaterial({
        color: cCol,
        emissive: cCol,
        emissiveIntensity: 0.85,
        roughness: 0.18,
      });
      for (let k = 0; k < 5; k++) {
        const h = 0.7 + k * 0.32;
        const shard = new THREE.Mesh(new THREE.ConeGeometry(0.14 + (k % 2) * 0.06, h, 5), cMat);
        shard.position.set(
          cx + (cx < 0 ? 0.32 : -0.32) * (0.4 + k * 0.22),
          0.4 + k * 0.75,
          cz + (cz < 0 ? 0.32 : -0.32) * (0.4 + (k % 3) * 0.2)
        );
        shard.rotation.set((Math.random() - 0.5) * 0.6, Math.random() * Math.PI, (Math.random() - 0.5) * 0.7);
        root.add(shard);
      }

      // Curling luminous neon vine climbing past the broken wall into the cosmos!
      const dirX = cx < 0 ? 1 : -1;
      const dirZ = cz < 0 ? 1 : -1;
      const vineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx + dirX * 0.2, 0.2, cz + dirZ * 0.2),
        new THREE.Vector3(cx + dirX * 0.85, 2.2, cz + dirZ * 0.35),
        new THREE.Vector3(cx + dirX * 0.35, 4.1, cz + dirZ * 0.95),
        new THREE.Vector3(cx + dirX * 1.65, 5.8, cz + dirZ * 1.45),
        new THREE.Vector3(cx + dirX * 2.8, 7.2, cz + dirZ * 2.1),
      ]);
      const vine = new THREE.Mesh(
        new THREE.TubeGeometry(vineCurve, 22, 0.055, 6, false),
        new THREE.MeshBasicMaterial({ color: crystalColors[(cIdx + 1) % crystalColors.length] })
      );
      root.add(vine);
    });

    // 5. Domestic Walk-Through Portals (Fridge, Fireplace, Wardrobe + TV & Bookcase Expansion Slots)
    const destinationWorlds = Array.from(worldsMap.values()).filter((w) => w.id !== 'hub');
    const portalSlots = [
      {
        style: 'fridge',
        pos: new THREE.Vector3(-4.2, 0, -5.6),
        rotY: 0.42,
        fallbackTitle: 'Midnight Fridge',
        fallbackSub: 'Channel Frozen • Add World',
        fallbackA: '#48f5c8',
        fallbackB: '#386dff',
      },
      {
        style: 'fireplace',
        pos: new THREE.Vector3(0, 0, -6.2),
        rotY: 0,
        fallbackTitle: 'Hearth Rift',
        fallbackSub: 'Embers Quiet • Add World',
        fallbackA: '#ff9d5c',
        fallbackB: '#5c7cff',
      },
      {
        style: 'wardrobe',
        pos: new THREE.Vector3(4.2, 0, -5.6),
        rotY: -0.42,
        fallbackTitle: 'Crooked Wardrobe',
        fallbackSub: 'Doors Locked • Add World',
        fallbackA: '#a57bff',
        fallbackB: '#3ef2d6',
      },
      {
        style: 'tv',
        pos: new THREE.Vector3(-6.4, 0, 0.3),
        rotY: Math.PI / 2,
        fallbackTitle: 'Channel 04 — Static',
        fallbackSub: 'Future World Slot',
        fallbackA: '#5ce8ff',
        fallbackB: '#ff52b8',
      },
      {
        style: 'bookcase',
        pos: new THREE.Vector3(6.4, 0, 0.3),
        rotY: -Math.PI / 2,
        fallbackTitle: 'Secret Passage',
        fallbackSub: 'Future World Slot',
        fallbackA: '#ffcf66',
        fallbackB: '#8c5cff',
      },
    ];

    const portals = portalSlots.map((slot, idx) => {
      const worldDef = destinationWorlds[idx] || null;
      const portal = createDomesticPortal({
        style: slot.style,
        targetWorldId: worldDef ? worldDef.id : null,
        title: worldDef ? worldDef.name : slot.fallbackTitle,
        subtitle: worldDef ? worldDef.subtitle : slot.fallbackSub,
        colorA: worldDef?.accentColor || slot.fallbackA,
        colorB: worldDef?.secondaryColor || slot.fallbackB,
        position: slot.pos,
        rotationY: slot.rotY,
        dormant: !worldDef,
      });
      root.add(portal.group);
      return portal;
    });

    // 6. Mid-Century Velvet Sofa, Cozy Armchair & Walnut Coffee Table
    const velvetOrange = new THREE.MeshStandardMaterial({ color: 0xb84a2d, roughness: 0.88 });
    const velvetPlum = new THREE.MeshStandardMaterial({ color: 0x5c265e, roughness: 0.88 });
    const pillowTeal = new THREE.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.85 });
    const pillowGold = new THREE.MeshStandardMaterial({ color: 0xf4b942, roughness: 0.85 });

    // Main sofa behind the rug facing the fireplace
    const sofa = new THREE.Group();
    sofa.position.set(0, 0, 3.25);
    const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.44, 1.05), velvetOrange);
    sofaSeat.position.y = 0.38;
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.68, 0.26), velvetOrange);
    sofaBack.position.set(0, 0.76, 0.4);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 1.05), velvetOrange);
    armL.position.set(-1.46, 0.58, 0);
    const armR = armL.clone();
    armR.position.x = 1.46;
    sofa.add(sofaSeat, sofaBack, armL, armR);
    [[-1.4, -0.35], [1.4, -0.35], [-1.4, 0.35], [1.4, 0.35]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.025, 0.2, 8), walnutMat);
      leg.position.set(lx, 0.1, lz);
      sofa.add(leg);
    });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.18), pillowTeal);
    p1.position.set(-1.05, 0.74, 0.16);
    p1.rotation.set(-0.22, 0.25, 0.12);
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.18), pillowGold);
    p2.position.set(1.02, 0.74, 0.16);
    p2.rotation.set(-0.2, -0.28, -0.1);
    sofa.add(p1, p2);
    root.add(sofa);

    // Cozy plum accent armchair angled on the right-front of the rug
    const chair = new THREE.Group();
    chair.position.set(3.55, 0, 2.35);
    chair.rotation.y = -0.68;
    const chSeat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 1.0), velvetPlum);
    chSeat.position.y = 0.36;
    const chBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.24), velvetPlum);
    chBack.position.set(0, 0.74, 0.38);
    const chArmL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 1.0), velvetPlum);
    chArmL.position.set(-0.5, 0.56, 0);
    const chArmR = chArmL.clone();
    chArmR.position.x = 0.5;
    chair.add(chSeat, chBack, chArmL, chArmR);
    root.add(chair);

    // Low Walnut Coffee Table with tactile Meow Wolf curios (hovering tesseract, field journal, steaming mug, rotary phone)
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0, 0.25);
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.09, 1.1), walnutMat);
    tableTop.position.y = 0.44;
    tableGroup.add(tableTop);
    [[-0.92, -0.42], [0.92, -0.42], [-0.92, 0.42], [0.92, 0.42]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.024, 0.44, 8), walnutMat);
      leg.position.set(lx, 0.22, lz);
      tableGroup.add(leg);
    });

    // Hovering glowing wireframe tesseract centerpiece
    const tesseractOuter = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 0.32),
      new THREE.MeshBasicMaterial({ color: 0x52f7ff, wireframe: true })
    );
    const tesseractInner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.13, 0),
      new THREE.MeshBasicMaterial({ color: 0xff62c8 })
    );
    const tesseractGroup = new THREE.Group();
    tesseractGroup.position.set(0, 0.9, 0);
    tesseractGroup.add(tesseractOuter, tesseractInner);
    tableGroup.add(tesseractGroup);

    // Open weird field journal underneath tesseract
    const journalCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.03, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x421d59, roughness: 0.7 })
    );
    journalCover.position.set(-0.52, 0.5, 0.06);
    journalCover.rotation.y = 0.22;
    const journalPages = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.04, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf7ebd2, roughness: 0.9 })
    );
    journalPages.position.set(-0.52, 0.51, 0.06);
    journalPages.rotation.y = 0.22;
    tableGroup.add(journalCover, journalPages);

    // Retro teal rotary telephone on coffee table!
    const phoneMat = new THREE.MeshStandardMaterial({ color: 0x26b5b0, roughness: 0.28, metalness: 0.2 });
    const phoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.24), phoneMat);
    phoneBase.position.set(0.68, 0.55, -0.05);
    phoneBase.rotation.y = -0.35;
    const handset = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 10), phoneMat);
    handset.rotation.z = Math.PI / 2;
    handset.rotation.y = -0.35;
    handset.position.set(0.68, 0.66, -0.05);
    tableGroup.add(phoneBase, handset);

    // Steaming ceramic mug
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.048, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffd269, roughness: 0.3 })
    );
    mug.position.set(-0.12, 0.54, 0.32);
    tableGroup.add(mug);
    root.add(tableGroup);

    // 7. Two Animated GLSL Lava Lamps on Mid-Century Side Tables Flanking Sofa
    const lavaLamps = [];
    [
      { x: -2.25, z: 3.25, colA: '#ff3fa8', colB: '#ffd24d' },
      { x: 2.25, z: 3.25, colA: '#3ef5e8', colB: '#9e66ff' },
    ].forEach((spec) => {
      const endTable = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.62, 16), walnutMat);
      endTable.position.set(spec.x, 0.31, spec.z);
      root.add(endTable);

      const lamp = createLavaLamp({ colorA: spec.colA, colorB: spec.colB });
      lamp.group.position.set(spec.x, 0.62, spec.z);
      root.add(lamp.group);
      lavaLamps.push(lamp);
    });

    // Warm Vintage Floor Lamp with Glowing Pleated Shade
    const floorLamp = new THREE.Group();
    floorLamp.position.set(-4.8, 0, 4.6);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.95, 10), walnutMat);
    pole.position.y = 0.98;
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 16), walnutMat);
    lampBase.position.y = 0.04;
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.42, 0.44, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xffdf9e,
        emissive: 0xffa84c,
        emissiveIntensity: 0.95,
        side: THREE.DoubleSide,
      })
    );
    shade.position.y = 1.95;
    const lampLight = new THREE.PointLight(0xffb566, 2.0, 9, 1.7);
    lampLight.position.y = 1.85;
    floorLamp.add(pole, lampBase, shade, lampLight);
    root.add(floorLamp);

    // 8. Corner Stack of 3 Flickering Vintage CRT TVs
    const crtMats = [];
    const tvStack = new THREE.Group();
    tvStack.position.set(-4.4, 0, 5.75);
    tvStack.rotation.y = 2.45;
    const tvSpecs = [
      { w: 1.05, h: 0.82, y: 0.41, rot: 0.04, col: '#4cf5ff' },
      { w: 0.86, h: 0.68, y: 1.16, rot: -0.14, col: '#ff52be' },
      { w: 0.68, h: 0.56, y: 1.78, rot: 0.16, col: '#ffd25a' },
    ];
    tvSpecs.forEach((ts, idx) => {
      const box = new THREE.Group();
      box.position.y = ts.y;
      box.rotation.y = ts.rot;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(ts.w, ts.h, 0.62),
        new THREE.MeshStandardMaterial({ color: idx === 1 ? 0x2a2736 : 0x4f3021, roughness: 0.55 })
      );
      const scrMat = createCRTScreenMaterial(ts.col, idx + 1.2);
      crtMats.push(scrMat);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(ts.w * 0.78, ts.h * 0.74), scrMat);
      screen.position.set(0, 0, 0.32);
      box.add(body, screen);
      tvStack.add(box);
    });
    root.add(tvStack);

    // 9. Retro Spinning Neon Vinyl Record Console Against Back Wall
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(0.3, 0, 6.4);
    consoleGroup.rotation.y = Math.PI;
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.78, 0.78), walnutMat);
    credenza.position.y = 0.48;
    const turntableBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.08, 0.58),
      new THREE.MeshStandardMaterial({ color: 0x201c2c, roughness: 0.4 })
    );
    turntableBase.position.set(0, 0.91, 0);
    const vinylRecord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.02, 24),
      new THREE.MeshStandardMaterial({
        color: 0x161224,
        emissive: 0xff4ac6,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      })
    );
    vinylRecord.position.set(0, 0.96, 0);
    const vinylLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.025, 16),
      new THREE.MeshBasicMaterial({ color: 0x4ef5e6 })
    );
    vinylLabel.position.set(0, 0.965, 0);
    // Retro stereo speakers flanking turntable
    [-0.95, 0.95].forEach((sx) => {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.42), walnutMat);
      spk.position.set(sx, 1.2, -0.05);
      const woofer = new THREE.Mesh(
        new THREE.CircleGeometry(0.14, 16),
        new THREE.MeshBasicMaterial({ color: 0x46e6ff })
      );
      woofer.position.set(sx, 1.15, 0.17);
      consoleGroup.add(spk, woofer);
    });
    consoleGroup.add(credenza, turntableBase, vinylRecord, vinylLabel);
    root.add(consoleGroup);

    // 10. Three Slightly Askew Surreal Framed Wall Paintings
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xd4a455, roughness: 0.35, metalness: 0.75 });
    [
      { pos: [-6.95, 2.55, -3.5], rotY: Math.PI / 2, tilt: 0.08, variant: 0 },
      { pos: [6.95, 2.55, -3.5], rotY: -Math.PI / 2, tilt: -0.09, variant: 1 },
      { pos: [4.2, 2.5, 6.95], rotY: Math.PI, tilt: 0.06, variant: 2 },
    ].forEach((p) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(...p.pos);
      pGroup.rotation.y = p.rotY;
      pGroup.rotation.z = p.tilt;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.66, 0.08), frameMat);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 1.48),
        new THREE.MeshBasicMaterial({ map: createSurrealPaintingTexture(p.variant) })
      );
      art.position.z = 0.05;
      pGroup.add(frame, art);
      root.add(pGroup);
    });

    // 11. Zero-Gravity Cosmic Ceiling Sculpture & Floating Household Anomalies!
    const floaters = [];
    const polyColors = [0x4ef5e8, 0xff52c8, 0xffcf56, 0x9b6eff];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = 1.8 + (i % 3) * 2.2;
      const geo =
        i % 3 === 0
          ? new THREE.IcosahedronGeometry(0.45 + (i % 2) * 0.25, 0)
          : i % 3 === 1
          ? new THREE.OctahedronGeometry(0.48, 0)
          : new THREE.TorusGeometry(0.65, 0.04, 8, 24);
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: polyColors[i % polyColors.length],
          wireframe: i % 3 !== 2,
        })
      );
      const baseY = 5.8 + (i % 4) * 1.45;
      mesh.position.set(Math.cos(a) * r, baseY, Math.sin(a) * r);
      root.add(mesh);
      floaters.push({ mesh, baseY, speed: 0.4 + (i % 3) * 0.25, phase: i * 1.1 });
    }

    // Floating upside-down household objects caught in zero-G above the room!
    const floatingLampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.16, 0.36, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffca6e, side: THREE.DoubleSide })
    );
    floatingLampShade.position.set(-2.2, 6.4, -1.4);
    root.add(floatingLampShade);
    floaters.push({ mesh: floatingLampShade, baseY: 6.4, speed: 0.55, phase: 2.3 });

    const floatingRecord = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.16, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x1a142c, emissive: 0x4ef5ff, emissiveIntensity: 0.55 })
    );
    floatingRecord.position.set(2.4, 7.1, -0.8);
    root.add(floatingRecord);
    floaters.push({ mesh: floatingRecord, baseY: 7.1, speed: 0.7, phase: 4.1 });

    // 12. Rising Iridescent Stardust Motes Drifting from Rug into the Nebula
    const moteCount = 220;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 13.0;
      motePos[i * 3 + 1] = 0.4 + Math.random() * 11.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 13.0;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        size: 0.2,
        map: createGlowTexture('#ffffff', '#ff70e0'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    root.add(motes);

    let anomalyPulse = 0;

    return {
      portals,
      boundsRadius: 6.55,
      spawn: { position: new THREE.Vector3(0, 0, 1.95), rotationY: 0 },
      onInteract() {
        anomalyPulse = 1.0;
        const notes = [329.63, 415.3, 493.88, 659.25, 830.61];
        audio.playChime(notes[Math.floor(Math.random() * notes.length)], 0.08, 2.2);
      },
      update(dt, elapsed) {
        sky.update(elapsed);

        anomalyPulse = Math.max(0, anomalyPulse - dt * 1.3);
        const boost = 1 + anomalyPulse * 3.2;

        // Spin coffee-table tesseract & vinyl record
        tesseractGroup.position.y = 0.9 + Math.sin(elapsed * 1.9) * 0.06;
        tesseractOuter.rotation.x = elapsed * 0.55 * boost;
        tesseractOuter.rotation.y = elapsed * 0.78 * boost;
        tesseractInner.rotation.y = -elapsed * 1.3;
        vinylRecord.rotation.y = elapsed * 1.8;

        // Animate lava lamps & CRT screens
        lavaLamps.forEach((l) => l.update(elapsed, anomalyPulse));
        crtMats.forEach((m) => {
          m.uniforms.uTime.value = elapsed;
        });

        // Gently orbit/bob zero-G ceiling sculptures
        floaters.forEach((f) => {
          f.mesh.position.y = f.baseY + Math.sin(elapsed * f.speed + f.phase) * 0.28;
          f.mesh.rotation.y += dt * 0.35 * boost;
          f.mesh.rotation.x += dt * 0.18;
        });

        // Drift stardust motes up into the cosmic breach
        const arr = moteGeo.attributes.position.array;
        for (let i = 0; i < moteCount; i++) {
          arr[i * 3 + 1] += dt * 0.28;
          if (arr[i * 3 + 1] > 12.2) arr[i * 3 + 1] = 0.35;
        }
        moteGeo.attributes.position.needsUpdate = true;
      },
    };
  },
};
