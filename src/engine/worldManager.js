import * as THREE from 'three';

/**
 * Recursively disposes geometries, materials, and textures to keep Quest GPU memory clean.
 */
function disposeObject3D(root) {
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && val.isTexture) {
            val.dispose();
          }
        }
        m.dispose();
      });
    }
  });
}

export class WorldManager {
  constructor({ scene, locomotion, transition, audio, worldsMap, onWorldChanged }) {
    this.scene = scene;
    this.locomotion = locomotion;
    this.transition = transition;
    this.audio = audio;
    this.worldsMap = worldsMap;
    this.onWorldChanged = onWorldChanged;

    this.currentWorldId = null;
    this.currentWorld = null;
    this.portalCooldown = 0;
    this.playerPos = new THREE.Vector3();
  }

  loadImmediate(worldId) {
    const def = this.worldsMap.get(worldId);
    if (!def) return;

    if (this.currentWorld) {
      this.currentWorld.dispose?.();
      this.scene.remove(this.currentWorld.root);
      disposeObject3D(this.currentWorld.root);
      this.currentWorld = null;
    }

    const root = new THREE.Group();
    root.name = `World_${def.id}`;
    this.scene.add(root);

    this.scene.fog = def.fog ? new THREE.FogExp2(def.fog.color, def.fog.density) : null;
    this.scene.background = new THREE.Color(def.background || 0x05070f);

    const instance = def.create({
      root,
      scene: this.scene,
      audio: this.audio,
      worldsMap: this.worldsMap,
    });

    this.currentWorldId = def.id;
    this.currentWorld = {
      id: def.id,
      def,
      root,
      portals: instance.portals || [],
      boundsRadius: instance.boundsRadius ?? 17.5,
      spawn: instance.spawn || { position: new THREE.Vector3(0, 0, 5), rotationY: 0 },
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

    const started = this.transition.trigger(def.accentColor || '#72e6ff', () => {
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

      // Update portals and check physical walk-through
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
