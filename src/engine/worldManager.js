import * as THREE from 'three';

/**
 * Safely disposes standard Three.js geometries, materials, and textures
 * while skipping SparkJS SplatMesh internals (disposed via splatMesh.dispose()).
 */
function disposeObject3D(root) {
  root.traverse((obj) => {
    if (obj.isSplatMesh) return;
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      try { obj.geometry.dispose(); } catch {}
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && val.isTexture && typeof val.dispose === 'function') {
            try { val.dispose(); } catch {}
          }
        }
        try { m.dispose?.(); } catch {}
      });
    }
  });
}

export class WorldManager {
  constructor({ scene, locomotion, transition, audio, worldsMap, onWorldChanged, onLoadingChange }) {
    this.scene = scene;
    this.locomotion = locomotion;
    this.transition = transition;
    this.audio = audio;
    this.worldsMap = worldsMap;
    this.onWorldChanged = onWorldChanged;
    this.onLoadingChange = onLoadingChange;

    this.currentWorldId = null;
    this.currentWorld = null;
    this.portalCooldown = 0;
    this.playerPos = new THREE.Vector3();
  }

  registerWorld(worldDef) {
    this.worldsMap.set(worldDef.id, worldDef);
  }

  loadImmediate(worldId) {
    const def = this.worldsMap.get(worldId);
    if (!def) return;

    if (this.currentWorld) {
      try { this.currentWorld.dispose?.(); } catch {}
      this.scene.remove(this.currentWorld.root);
      disposeObject3D(this.currentWorld.root);
      this.currentWorld = null;
    }

    const root = new THREE.Group();
    root.name = `World_${def.id}`;
    this.scene.add(root);

    this.scene.fog = def.fog ? new THREE.FogExp2(def.fog.color, def.fog.density) : null;
    this.scene.background = new THREE.Color(def.background ?? 0x06070c);

    const instance = def.create({
      root,
      scene: this.scene,
      audio: this.audio,
      worldsMap: this.worldsMap,
      onLoadingChange: this.onLoadingChange,
    });

    this.currentWorldId = def.id;
    this.currentWorld = {
      id: def.id,
      def,
      root,
      portals: instance.portals || [],
      boundsRadius: instance.boundsRadius ?? 14,
      spawn: instance.spawn || { position: new THREE.Vector3(0, 0, 1.5), rotationY: 0 },
      calibrate: instance.calibrate || null,
      update: instance.update,
      onInteract: instance.onInteract,
      dispose: instance.dispose,
    };

    this.locomotion.setSpawn(this.currentWorld.spawn.position, this.currentWorld.spawn.rotationY);
    this.audio.setSoundscape(def.soundscape || 'hub');
    this.portalCooldown = 1.6;
    this.onWorldChanged?.(def);
  }

  warpTo(worldId) {
    if (!worldId || worldId === this.currentWorldId) return;
    const def = this.worldsMap.get(worldId);
    if (!def) return;

    const started = this.transition.trigger(def.accentColor || '#6ce5ff', () => {
      this.loadImmediate(worldId);
    });
    if (started) {
      this.audio.playPortalWarp();
    }
  }

  handleInteract(hitPoint) {
    this.currentWorld?.onInteract?.(hitPoint);
  }

  update(dt, elapsed) {
    if (this.portalCooldown > 0) {
      this.portalCooldown = Math.max(0, this.portalCooldown - dt);
    }

    if (this.currentWorld) {
      this.currentWorld.update?.(dt, elapsed);

      this.locomotion.getPlayerWorldPosition(this.playerPos);
      for (const portal of this.currentWorld.portals) {
        portal.update(dt, elapsed);
        if (this.portalCooldown <= 0 && !this.transition.active) {
          if (portal.checkWalkThrough(this.playerPos)) {
            this.warpTo(portal.targetWorldId);
            break;
          }
        }
      }
    }
  }
}
