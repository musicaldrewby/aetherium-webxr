import * as THREE from 'three';
import { SplatMesh } from '@sparkjsdev/spark';
import { createSplatPortal } from './splatPortal.js';

/**
 * Creates a playable photorealistic 3D Gaussian Splat WebXR world powered by SparkJS.
 * Automatically mounts floating luminous portals (for Hub -> all worlds, or Destination -> Return to Hub),
 * shows a sleek 3D loading indicator while streaming, and supports live calibration (flip/height/scale).
 */
export function createSplatWorld(config) {
  return {
    ...config,
    create({ root, worldsMap, onLoadingChange }) {
      const portals = [];
      let disposed = false;

      // Subtle floating 3D loading ring visible both on desktop & inside VR headset while .spz streams
      const loaderGroup = new THREE.Group();
      loaderGroup.position.set(0, 1.5, -2.6);
      const loaderRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.018, 10, 48, Math.PI * 1.45),
        new THREE.MeshBasicMaterial({ color: config.accentColor || '#6ce5ff' })
      );
      loaderGroup.add(loaderRing);
      root.add(loaderGroup);

      // Instantiate SparkJS SplatMesh from URL or local ArrayBuffer/Uint8Array bytes
      const splatOpts = {};
      if (config.fileBytes) {
        splatOpts.fileBytes = config.fileBytes;
        if (config.fileName) splatOpts.fileName = config.fileName;
      } else if (config.splatUrl) {
        splatOpts.url = config.splatUrl;
      }

      const splatMesh = new SplatMesh(splatOpts);
      if (config.flipX !== false) {
        splatMesh.quaternion.set(1, 0, 0, 0);
      }
      const pos = config.splatPosition || [0, 1.5, 0];
      splatMesh.position.set(pos[0], pos[1], pos[2]);
      splatMesh.scale.setScalar(config.splatScale ?? 1.0);
      root.add(splatMesh);

      onLoadingChange?.(true, config.name);

      Promise.resolve(splatMesh.initialized)
        .then(() => {
          if (disposed) return;
          loaderGroup.visible = false;
          onLoadingChange?.(false, config.name);
        })
        .catch((err) => {
          console.error(`Failed to load splat for ${config.name}:`, err);
          if (disposed) return;
          loaderGroup.visible = false;
          onLoadingChange?.(false, config.name, err);
        });

      // Build floating energy-ring portals
      if (config.isHub) {
        const destinations = Array.from(worldsMap.values()).filter((w) => !w.isHub);
        const count = destinations.length;
        const arcRadius = config.portalRadius ?? 3.1;
        const maxSpread = Math.min(Math.PI * 0.72, Math.max(0.75, (count - 1) * 0.56));

        destinations.forEach((dest, idx) => {
          const t = count === 1 ? 0.5 : idx / (count - 1);
          const angle = THREE.MathUtils.lerp(-maxSpread * 0.5, maxSpread * 0.5, t);
          const px = Math.sin(angle) * arcRadius;
          const pz = -Math.cos(angle) * arcRadius - 0.3;
          const rotY = Math.atan2(-px, -pz);

          const portal = createSplatPortal({
            targetWorldId: dest.id,
            title: dest.name,
            subtitle: dest.subtitle || '3D Gaussian Splat',
            colorA: dest.accentColor || '#6ce5ff',
            colorB: dest.secondaryColor || '#9e6bff',
            position: new THREE.Vector3(px, 0, pz),
            rotationY: rotY,
            radius: 0.72,
          });
          root.add(portal.group);
          portals.push(portal);
        });
      } else {
        // Place a clean Return-to-Hub portal gently behind/offset from spawn
        const retPos = config.returnPortalPosition || [0, 0, 3.4];
        const returnPortal = createSplatPortal({
          targetWorldId: 'hub',
          title: 'Return to Hub',
          subtitle: 'Hearthstone Lounge',
          colorA: '#f6c478',
          colorB: '#6ce5ff',
          position: new THREE.Vector3(retPos[0], retPos[1], retPos[2]),
          rotationY: Math.PI,
          radius: 0.74,
        });
        root.add(returnPortal.group);
        portals.push(returnPortal);
      }

      const spawnPos = config.spawn?.position || [0, 0, 1.4];
      const spawnRot = config.spawn?.rotationY || 0;

      return {
        portals,
        boundsRadius: config.boundsRadius ?? 14,
        spawn: {
          position: new THREE.Vector3(spawnPos[0], spawnPos[1], spawnPos[2]),
          rotationY: spawnRot,
        },
        // Live calibration hooks exposed to the "+ Load AI World" modal
        calibrate: {
          flipUpsideDown() {
            splatMesh.rotateX(Math.PI);
          },
          adjustHeight(deltaY) {
            splatMesh.position.y += deltaY;
          },
          adjustScale(factor) {
            splatMesh.scale.multiplyScalar(factor);
          },
        },
        update(dt, elapsed) {
          if (loaderGroup.visible) {
            loaderRing.rotation.z = -elapsed * 2.8;
          }
        },
        dispose() {
          disposed = true;
          try {
            splatMesh.dispose?.();
          } catch {}
        },
      };
    },
  };
}
