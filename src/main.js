import * as THREE from 'three';
import { AmbientAudio } from './engine/audio.js';
import { WarpTransition } from './engine/transition.js';
import { LocomotionRig } from './engine/locomotion.js';
import { WorldManager } from './engine/worldManager.js';
import { WORLDS, createWorldsMap } from './worlds/registry.js';

// DOM references
const canvas = document.getElementById('xr-canvas');
const overlay = document.getElementById('overlay');
const hud = document.getElementById('hud');
const reticle = document.getElementById('reticle');
const reticleLabel = document.getElementById('reticle-label');
const btnEnterVR = document.getElementById('btn-enter-vr');
const vrBtnText = document.getElementById('vr-btn-text');
const btnEnterDesktop = document.getElementById('btn-enter-desktop');
const xrStatusNote = document.getElementById('xr-status-note');
const hudWorldName = document.getElementById('hud-world-name');
const hudWorldSub = document.getElementById('hud-world-sub');
const hudWorldDot = document.getElementById('hud-world-dot');
const hudPortals = document.getElementById('hud-portals');
const btnAudio = document.getElementById('btn-audio');
const btnHudVR = document.getElementById('btn-hud-vr');
const btnMenu = document.getElementById('btn-menu');
const toast = document.getElementById('toast');

let toastTimer = null;
function showToast(msg, duration = 2600) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), duration);
}

// Renderer & Scene setup (tuned for crisp 72–90Hz Meta Quest performance)
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.08, 260);

const audio = new AmbientAudio();
const transition = new WarpTransition(camera);
const worldsMap = createWorldsMap();

let worldManager = null;

const locomotion = new LocomotionRig({
  renderer,
  camera,
  scene,
  canvas,
  audio,
  onPortalSelect(portal) {
    if (portal?.targetWorldId) {
      worldManager.warpTo(portal.targetWorldId);
    }
  },
  onReturnHub() {
    if (worldManager.currentWorldId !== 'hub') {
      worldManager.warpTo('hub');
    }
  },
  onInteract(hitPoint) {
    worldManager.handleInteract(hitPoint);
  },
});

// Build HUD quick-jump world buttons for convenient desktop testing
const hudWorldButtons = new Map();
WORLDS.forEach((w) => {
  const btn = document.createElement('button');
  btn.className = 'hud-btn';
  btn.textContent = w.id === 'hub' ? 'Living Room' : w.name;
  btn.addEventListener('click', () => {
    audio.unlock();
    worldManager.warpTo(w.id);
  });
  hudPortals.appendChild(btn);
  hudWorldButtons.set(w.id, btn);
});

worldManager = new WorldManager({
  scene,
  locomotion,
  transition,
  audio,
  worldsMap,
  onWorldChanged(def) {
    hudWorldName.textContent = def.name;
    hudWorldSub.textContent = def.subtitle;
    hudWorldDot.style.background = def.accentColor || '#f6c478';
    hudWorldDot.style.color = def.accentColor || '#f6c478';
    hudWorldButtons.forEach((btn, id) => {
      btn.classList.toggle('active', id === def.id);
    });
  },
});

// Load initial world (supports ?world=id URL parameter for direct testing)
const initialWorld = new URLSearchParams(window.location.search).get('world');
worldManager.loadImmediate(worldsMap.has(initialWorld) ? initialWorld : 'hub');

// WebXR Session Detection & Entry
let xrSupported = false;
let currentXRSession = null;

async function detectWebXR() {
  if (!navigator.xr) {
    vrBtnText.textContent = 'WebXR Unavailable Here';
    xrStatusNote.textContent = window.isSecureContext
      ? 'Open on Meta Quest Browser to step inside in VR, or explore on desktop right now.'
      : 'WebXR requires HTTPS on Quest — use the https://<LAN-IP>:8443 link from serve.py.';
    return;
  }

  try {
    xrSupported = await navigator.xr.isSessionSupported('immersive-vr');
    if (xrSupported) {
      btnEnterVR.disabled = false;
      vrBtnText.textContent = 'Enter VR (Meta Quest)';
      btnHudVR.classList.remove('hidden');
      xrStatusNote.textContent = 'WebXR immersive-vr ready. Put on your headset and step through any portal!';
    } else {
      vrBtnText.textContent = 'No VR Headset Detected';
      xrStatusNote.textContent = 'Desktop mode is ready now — open this URL in Meta Quest Browser for VR.';
    }
  } catch (err) {
    vrBtnText.textContent = 'WebXR Check Failed';
    xrStatusNote.textContent = 'Desktop preview works immediately; use HTTPS when connecting from Meta Quest.';
  }
}

let hasEntered = false;

async function enterVR() {
  if (!xrSupported || currentXRSession) return;
  audio.unlock();
  try {
    const session = await navigator.xr.requestSession('immersive-vr', {
      optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
    });
    currentXRSession = session;
    session.addEventListener('end', () => {
      currentXRSession = null;
      overlay.classList.remove('hidden');
      hud.classList.add('hidden');
      reticle.classList.add('hidden');
    });
    overlay.classList.add('hidden');
    hud.classList.add('hidden');
    reticle.classList.add('hidden');
    locomotion.setDesktopActive(false);
    if (!hasEntered && worldManager.currentWorld) {
      locomotion.setSpawn(worldManager.currentWorld.spawn.position, worldManager.currentWorld.spawn.rotationY);
      hasEntered = true;
    }
    await renderer.xr.setSession(session);
  } catch (err) {
    console.error('Failed to enter VR:', err);
    showToast('Could not start VR session — check headset permissions.');
  }
}

function enterDesktop() {
  audio.unlock();
  overlay.classList.add('hidden');
  hud.classList.remove('hidden');
  reticle.classList.remove('hidden');
  if (!hasEntered && worldManager.currentWorld) {
    locomotion.setSpawn(worldManager.currentWorld.spawn.position, worldManager.currentWorld.spawn.rotationY);
    hasEntered = true;
  }
  locomotion.setDesktopActive(true);
  showToast('Click scene to look around • WASD to walk • Walk into or click any portal');
}

btnEnterVR.addEventListener('click', enterVR);
btnHudVR.addEventListener('click', enterVR);
btnEnterDesktop.addEventListener('click', enterDesktop);

btnMenu.addEventListener('click', () => {
  locomotion.setDesktopActive(false);
  overlay.classList.remove('hidden');
  hud.classList.add('hidden');
  reticle.classList.add('hidden');
});

btnAudio.addEventListener('click', () => {
  audio.unlock();
  const on = audio.toggleMute();
  btnAudio.textContent = on ? 'Sound On' : 'Muted';
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') {
    audio.unlock();
    const on = audio.toggleMute();
    btnAudio.textContent = on ? 'Sound On' : 'Muted';
    showToast(on ? 'Audio enabled' : 'Audio muted', 1400);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

detectWebXR();

// Main Render Loop (compatible with both WebXR 72–90Hz & Desktop RAF)
let lastTime = performance.now();
let elapsed = 0;

renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  elapsed += dt;

  // Gently pan indoor preview camera before first entry
  if (!hasEntered && !locomotion.inVR && !locomotion.desktopActive) {
    const pan = Math.sin(elapsed * 0.22);
    locomotion.rig.position.set(pan * 2.1, 0, 2.35 + Math.cos(elapsed * 0.16) * 0.45);
    camera.position.set(0, 1.9, 0);
    camera.lookAt(pan * 0.6, 1.85, -4.5);
  } else {
    locomotion.update(dt, worldManager.currentWorld);
  }

  worldManager.update(dt, elapsed);
  transition.update(dt, elapsed);

  // Update desktop reticle hover text
  if (locomotion.desktopActive && !locomotion.inVR) {
    if (locomotion.hoveredPortal) {
      reticle.classList.add('hovering');
      reticleLabel.textContent = `Enter ${locomotion.hoveredPortal.title} (Click / E)`;
    } else {
      reticle.classList.remove('hovering');
      reticleLabel.textContent = '';
    }
  }

  renderer.render(scene, camera);
});
