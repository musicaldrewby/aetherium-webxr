import * as THREE from 'three';

/**
 * Camera-attached stereo-safe warp transition sphere.
 * Works identically in Meta Quest WebXR and desktop without dropping out of VR.
 */
export class WarpTransition {
  constructor(camera) {
    const geo = new THREE.SphereGeometry(0.42, 24, 18);
    this.mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uTint: { value: new THREE.Color(0x88cfff) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uProgress;
        uniform float uTime;
        uniform vec3 uTint;
        varying vec3 vPos;

        void main() {
          if (uProgress <= 0.002) discard;
          float angle = atan(vPos.y, vPos.x);
          float streak = sin(angle * 16.0 + uTime * 7.0) * 0.5 + 0.5;
          vec3 col = mix(vec3(0.04, 0.06, 0.14), uTint, 0.35 + streak * 0.35);
          col += vec3(0.9, 0.95, 1.0) * pow(uProgress, 2.2) * 0.45;
          gl_FragColor = vec4(col, smoothstep(0.0, 1.0, uProgress));
        }
      `,
    });

    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.renderOrder = 9999;
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    camera.add(this.mesh);

    this.active = false;
    this.phase = 'idle'; // 'in' | 'out' | 'idle'
    this.progress = 0;
    this.onMidpoint = null;
  }

  trigger(tintHex, onMidpoint) {
    if (this.active) return false;
    this.active = true;
    this.phase = 'in';
    this.progress = 0;
    this.onMidpoint = onMidpoint;
    this.mat.uniforms.uTint.value.set(tintHex || 0x88cfff);
    this.mesh.visible = true;
    return true;
  }

  update(dt, elapsed) {
    if (!this.active) return;
    this.mat.uniforms.uTime.value = elapsed;

    if (this.phase === 'in') {
      this.progress = Math.min(1, this.progress + dt * 2.4);
      this.mat.uniforms.uProgress.value = this.progress;
      if (this.progress >= 1) {
        const cb = this.onMidpoint;
        this.onMidpoint = null;
        if (cb) cb();
        this.phase = 'out';
      }
    } else if (this.phase === 'out') {
      this.progress = Math.max(0, this.progress - dt * 1.9);
      this.mat.uniforms.uProgress.value = this.progress;
      if (this.progress <= 0) {
        this.active = false;
        this.phase = 'idle';
        this.mesh.visible = false;
      }
    }
  }
}
