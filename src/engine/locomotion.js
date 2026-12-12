import * as THREE from 'three';

const EYE_HEIGHT = 1.65;
const WALK_SPEED = 3.6;
const SPRINT_MULTIPLIER = 1.8;
const SNAP_ANGLE = THREE.MathUtils.degToRad(35);

export class LocomotionRig {
  constructor({ renderer, camera, scene, canvas, audio, onPortalSelect, onReturnHub, onInteract }) {
    this.renderer = renderer;
    this.camera = camera;
    this.scene = scene;
    this.canvas = canvas;
    this.audio = audio;
    this.onPortalSelect = onPortalSelect;
    this.onReturnHub = onReturnHub;
    this.onInteract = onInteract;

    this.rig = new THREE.Group();
    this.rig.name = 'PlayerRig';
    this.camera.position.set(0, EYE_HEIGHT, 0);
    this.rig.add(this.camera);
    this.scene.add(this.rig);

    // Desktop look state
    this.yaw = 0;
    this.pitch = 0;
    this.keys = new Set();
    this.desktopActive = false;
    this.pointerLocked = false;
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    // VR state
    this.inVR = false;
    this.controllers = [];
    this.snapReady = true;
    this.hubBtnReady = true;
    this.teleportAiming = false;
    this.teleportValid = false;
    this.teleportTarget = new THREE.Vector3();

    // Shared raycasting state
    this.raycaster = new THREE.Raycaster();
    this.tempMatrix = new THREE.Matrix4();
    this.forward = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.hoveredPortal = null;

    // Teleport arc & landing marker (VR)
    this._setupTeleportVisuals();
    this._setupVRControllers();
    this._setupDesktopListeners();
  }

  _setupTeleportVisuals() {
    const arcGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(24 * 3);
    arcGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const arcMat = new THREE.LineBasicMaterial({
      color: 0x72e6ff,
      transparent: true,
      opacity: 0.85,
    });
    this.teleportArc = new THREE.Line(arcGeo, arcMat);
    this.teleportArc.visible = false;
    this.teleportArc.frustumCulled = false;
    this.scene.add(this.teleportArc);

    const ringGeo = new THREE.RingGeometry(0.24, 0.36, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x72e6ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    this.teleportMarker = new THREE.Mesh(ringGeo, ringMat);
    this.teleportMarker.visible = false;
    this.scene.add(this.teleportMarker);
  }

  _setupVRControllers() {
    for (let i = 0; i < 2; i++) {
      const controller = this.renderer.xr.getController(i);
      controller.userData = { index: i, handedness: null, inputSource: null };

      // Sleek minimal sci-fi wand + glowing tip
      const wandGroup = new THREE.Group();
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.018, 0.13, 12),
        new THREE.MeshStandardMaterial({
          color: 0x1b2234,
          roughness: 0.35,
          metalness: 0.75,
        })
      );
      handle.rotation.x = Math.PI / 2;
      handle.position.z = 0.04;
      wandGroup.add(handle);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.028, 0.004, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0x72e6ff })
      );
      halo.position.z = -0.025;
      wandGroup.add(halo);

      // Laser pointer beam
      const beamGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, -0.02),
        new THREE.Vector3(0, 0, -9),
      ]);
      const beamMat = new THREE.LineBasicMaterial({
        color: 0x99d9ff,
        transparent: true,
        opacity: 0.55,
      });
      const beam = new THREE.Line(beamGeo, beamMat);
      wandGroup.add(beam);

      // Hit dot
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xf6c478 })
      );
      dot.visible = false;
      this.scene.add(dot);

      wandGroup.visible = false;
      controller.add(wandGroup);
      controller.userData.wandGroup = wandGroup;
      controller.userData.beam = beam;
      controller.userData.dot = dot;

      controller.addEventListener('connected', (event) => {
        controller.userData.handedness = event.data.handedness;
        controller.userData.inputSource = event.data;
        wandGroup.visible = true;
      });

      controller.addEventListener('disconnected', () => {
        controller.userData.handedness = null;
        controller.userData.inputSource = null;
        wandGroup.visible = false;
        dot.visible = false;
      });

      controller.addEventListener('selectstart', () => {
        this._handleVRSelect(controller);
      });

      this.rig.add(controller);
      this.controllers.push(controller);
    }

    this.renderer.xr.addEventListener('sessionstart', () => {
      this.inVR = true;
      this.camera.position.set(0, 0, 0);
      this.camera.rotation.set(0, 0, 0);
      this.audio.unlock();
    });

    this.renderer.xr.addEventListener('sessionend', () => {
      this.inVR = false;
      this.teleportArc.visible = false;
      this.teleportMarker.visible = false;
      this.controllers.forEach((c) => {
        c.userData.dot.visible = false;
      });
      this.camera.position.set(0, EYE_HEIGHT, 0);
      this._applyDesktopCameraRotation();
    });
  }

  _setupDesktopListeners() {
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (!this.desktopActive || this.inVR) return;
      this.keys.add(e.code);
      if (e.code === 'KeyF' && this.hoveredPortal) {
        this.onPortalSelect(this.hoveredPortal);
      } else if (e.code === 'KeyH') {
        this.onReturnHub();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.desktopActive || this.inVR) return;
      if (this.pointerLocked) {
        this.yaw -= e.movementX * 0.0021;
        this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0021, -1.42, 1.42);
        this._applyDesktopCameraRotation();
      } else if (this.isDragging) {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse.x = e.clientX;
        this.lastMouse.y = e.clientY;
        this.yaw -= dx * 0.0042;
        this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0042, -1.42, 1.42);
        this._applyDesktopCameraRotation();
      }
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.desktopActive || this.inVR || e.button !== 0) return;
      this.audio.unlock();
      this.isDragging = true;
      this.lastMouse.x = e.clientX;
      this.lastMouse.y = e.clientY;

      if (this.hoveredPortal) {
        this.onPortalSelect(this.hoveredPortal);
        return;
      }

      if (this.pointerLocked) {
        this._desktopInteract();
      } else {
        // Click once to enter pointer lock for smooth FPS look
        this.canvas.requestPointerLock?.();
      }
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
  }

  setDesktopActive(active) {
    this.desktopActive = active;
    if (!active) {
      this.keys.clear();
      this.isDragging = false;
      if (document.pointerLockElement === this.canvas) {
        document.exitPointerLock?.();
      }
    }
  }

  setSpawn(position, rotationY = 0) {
    this.rig.position.set(position.x, position.y || 0, position.z);
    if (this.inVR) {
      this.rig.rotation.set(0, rotationY, 0);
    } else {
      this.rig.rotation.set(0, 0, 0);
      this.yaw = rotationY;
      this.pitch = 0;
      this.camera.position.set(0, EYE_HEIGHT, 0);
      this._applyDesktopCameraRotation();
    }
  }

  _applyDesktopCameraRotation() {
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  }

  getPlayerWorldPosition(target = new THREE.Vector3()) {
    this.camera.getWorldPosition(target);
    return target;
  }

  _setHoveredPortal(portalObj) {
    if (this.hoveredPortal === portalObj) return;
    if (this.hoveredPortal) this.hoveredPortal.setHovered(false);
    this.hoveredPortal = portalObj;
    if (this.hoveredPortal) {
      this.hoveredPortal.setHovered(true);
      this.audio.playPortalHover();
    }
  }

  _desktopInteract() {
    if (!this.onInteract) return;
    this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
      if (hitPoint.distanceTo(this.rig.position) < 28) {
        this.onInteract(hitPoint);
      }
    }
  }

  _handleVRSelect(controller) {
    const portals = this._currentPortalMeshes || [];
    this.tempMatrix.identity().extractRotation(controller.matrixWorld);
    this.raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    this.raycaster.ray.direction.set(0, 0, -1).applyMatrix4(this.tempMatrix);

    const hits = this.raycaster.intersectObjects(portals, false);
    if (hits.length > 0 && hits[0].object.userData.portalObj) {
      this.onPortalSelect(hits[0].object.userData.portalObj);
      return;
    }

    // Trigger world floor/environment interaction
    if (this.onInteract) {
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hitPoint = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        if (hitPoint.distanceTo(this.rig.position) < 28) {
          this.onInteract(hitPoint);
        }
      }
    }
  }

  _updateTeleportArc(controller, boundsRadius) {
    const origin = new THREE.Vector3().setFromMatrixPosition(controller.matrixWorld);
    this.tempMatrix.identity().extractRotation(controller.matrixWorld);
    const dir = new THREE.Vector3(0, 0, -1).applyMatrix4(this.tempMatrix).normalize();

    const velocity = dir.multiplyScalar(7.6);
    const gravity = new THREE.Vector3(0, -9.8, 0);
    const posAttr = this.teleportArc.geometry.attributes.position;

    let hitFound = false;
    const p = origin.clone();
    const prev = origin.clone();
    const stepT = 0.065;

    for (let i = 0; i < 24; i++) {
      posAttr.setXYZ(i, p.x, p.y, p.z);
      if (!hitFound) {
        prev.copy(p);
        p.addScaledVector(velocity, stepT);
        velocity.addScaledVector(gravity, stepT);
        if (p.y <= 0.02 && prev.y > 0.02) {
          const frac = (prev.y - 0.02) / Math.max(0.0001, prev.y - p.y);
          p.lerpVectors(prev, p, frac);
          p.y = 0.02;
          const distFromOrigin = Math.hypot(p.x, p.z);
          if (distFromOrigin <= boundsRadius) {
            hitFound = true;
            this.teleportTarget.copy(p);
          }
        }
      }
    }
    posAttr.needsUpdate = true;

    this.teleportArc.visible = true;
    this.teleportValid = hitFound;
    this.teleportMarker.visible = hitFound;
    if (hitFound) {
      this.teleportMarker.position.set(this.teleportTarget.x, 0.03, this.teleportTarget.z);
    }
  }

  update(dt, world) {
    const boundsRadius = world?.boundsRadius ?? 17.5;
    const portalMeshes = (world?.portals || [])
      .filter((p) => !p.dormant)
      .map((p) => p.hitMesh);
    this._currentPortalMeshes = portalMeshes;

    if (this.inVR) {
      this._updateVR(dt, boundsRadius, portalMeshes);
    } else if (this.desktopActive) {
      this._updateDesktop(dt, boundsRadius, portalMeshes);
    }

    // Gentle radial boundary clamping so user never falls off floating worlds
    const r = Math.hypot(this.rig.position.x, this.rig.position.z);
    if (r > boundsRadius) {
      const scale = boundsRadius / r;
      this.rig.position.x *= scale;
      this.rig.position.z *= scale;
    }
  }

  _updateDesktop(dt, boundsRadius, portalMeshes) {
    let moveZ = 0;
    let moveX = 0;
    let moveY = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyE') || this.keys.has('Space')) moveY += 1;
    if (this.keys.has('KeyQ') || this.keys.has('KeyC')) moveY -= 1;

    const speed = WALK_SPEED * (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? SPRINT_MULTIPLIER : 1);
    if (moveX !== 0 || moveZ !== 0) {
      this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      this.right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const len = Math.hypot(moveX, moveZ);
      this.rig.position.addScaledVector(this.forward, (moveZ / len) * speed * dt);
      this.rig.position.addScaledVector(this.right, (moveX / len) * speed * dt);
    }
    if (moveY !== 0) {
      this.rig.position.y = THREE.MathUtils.clamp(this.rig.position.y + moveY * (speed * 0.55) * dt, -3.5, 6.0);
    }

    // Center-screen portal raycast
    this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
    const hits = this.raycaster.intersectObjects(portalMeshes, false);
    if (hits.length > 0 && hits[0].distance < 22) {
      this._setHoveredPortal(hits[0].object.userData.portalObj);
    } else {
      this._setHoveredPortal(null);
    }
  }

  _updateVR(dt, boundsRadius, portalMeshes) {
    let foundHover = null;
    let rightController = null;

    for (const controller of this.controllers) {
      const source = controller.userData.inputSource;
      const dot = controller.userData.dot;
      const beam = controller.userData.beam;
      if (!source) continue;

      // Laser pointer raycast against portals
      this.tempMatrix.identity().extractRotation(controller.matrixWorld);
      this.raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
      this.raycaster.ray.direction.set(0, 0, -1).applyMatrix4(this.tempMatrix);
      const hits = this.raycaster.intersectObjects(portalMeshes, false);
      if (hits.length > 0 && hits[0].distance < 24) {
        foundHover = hits[0].object.userData.portalObj;
        dot.position.copy(hits[0].point);
        dot.visible = true;
        beam.material.color.setHex(0xf6c478);
        beam.material.opacity = 0.9;
      } else {
        dot.visible = false;
        beam.material.color.setHex(0x99d9ff);
        beam.material.opacity = 0.45;
      }

      const gp = source.gamepad;
      if (!gp) continue;

      // Quest standard thumbstick axes are indices 2 & 3 (fallback 0 & 1)
      const axX = Math.abs(gp.axes[2] || 0) > Math.abs(gp.axes[0] || 0) ? (gp.axes[2] || 0) : (gp.axes[0] || 0);
      const axY = Math.abs(gp.axes[3] || 0) > Math.abs(gp.axes[1] || 0) ? (gp.axes[3] || 0) : (gp.axes[1] || 0);

      if (source.handedness === 'left') {
        if (Math.hypot(axX, axY) > 0.14) {
          this.camera.getWorldDirection(this.forward);
          this.forward.y = 0;
          if (this.forward.lengthSq() > 0.0001) this.forward.normalize();
          this.right.crossVectors(this.forward, THREE.Object3D.DEFAULT_UP).normalize();

          this.rig.position.addScaledVector(this.forward, -axY * WALK_SPEED * dt);
          this.rig.position.addScaledVector(this.right, axX * WALK_SPEED * dt);
        }
      } else if (source.handedness === 'right') {
        rightController = controller;

        // Comfort snap turn on horizontal stick
        if (this.snapReady && Math.abs(axX) > 0.65 && Math.abs(axY) < 0.5) {
          this.rig.rotation.y += axX > 0 ? -SNAP_ANGLE : SNAP_ANGLE;
          this.snapReady = false;
        } else if (Math.abs(axX) < 0.28) {
          this.snapReady = true;
        }

        // Push right stick forward to aim teleport arc, release to blink-teleport
        if (axY < -0.65 && Math.abs(axX) < 0.45) {
          this.teleportAiming = true;
        } else if (this.teleportAiming && axY > -0.3) {
          if (this.teleportValid) {
            const headWorld = new THREE.Vector3();
            this.camera.getWorldPosition(headWorld);
            const offsetX = headWorld.x - this.rig.position.x;
            const offsetZ = headWorld.z - this.rig.position.z;
            this.rig.position.x = this.teleportTarget.x - offsetX;
            this.rig.position.z = this.teleportTarget.z - offsetZ;
            this.audio.playTeleport();
          }
          this.teleportAiming = false;
          this.teleportValid = false;
          this.teleportArc.visible = false;
          this.teleportMarker.visible = false;
        }
      }

      // B / Y button (button index 5 on Quest Touch controllers) returns to Hub
      const bOrY = gp.buttons[5];
      if (bOrY && bOrY.pressed) {
        if (this.hubBtnReady) {
          this.hubBtnReady = false;
          this.onReturnHub();
        }
      } else if (source.handedness === 'right') {
        this.hubBtnReady = true;
      }
    }

    if (this.teleportAiming && rightController) {
      this._updateTeleportArc(rightController, boundsRadius);
    } else {
      this.teleportArc.visible = false;
      this.teleportMarker.visible = false;
    }

    this._setHoveredPortal(foundHover);
  }
}
