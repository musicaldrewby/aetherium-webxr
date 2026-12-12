import * as THREE from 'three';
import { SparkRenderer } from '@sparkjsdev/spark';
import { AmbientAudio } from './engine/audio.js';
import { WarpTransition } from './engine/transition.js';
import { LocomotionRig } from './engine/locomotion.js';
import { WorldManager } from './engine/worldManager.js';
import { createSplatWorld } from './engine/splatWorldFactory.js';
import {
  createInitialWorldsMap,
  buildCustomWorldConfig,
  saveCustomUrlConfig,
} from './worlds/registry.js';

// DOM references
const canvas = document.getElementById('xr-canvas');
const overlay = document.getElementById('overlay');
const hud = document.getElementById('hud');
const reticle = document.getElementById('reticle');
const reticleLabel = document.getElementById('reticle-label');
const loadingPill = document.getElementById('loading-pill');
const loadingText = document.getElementById('loading-text');
const dropZone = document.getElementById('drop-zone');

const btnEnterVR = document.getElementById('btn-enter-vr');
const vrBtnText = document.getElementById('vr-btn-text');
const btnEnterDesktop = document.getElementById('btn-enter-desktop');
const xrStatusNote = document.getElementById('xr-status-note');

const hudWorldName = document.getElementById('hud-world-name');
const hudWorldSub = document.getElementById('hud-world-sub');
const hudWorldDot = document.getElementById('hud-world-dot');
const hudPortals = document.getElementById('hud-portals');

const btnAddWorld = document.getElementById('btn-add-world');
const btnAudio = document.getElementById('btn-audio');
const btnHudVR = document.getElementById('btn-hud-vr');
const btnMenu = document.getElementById('btn-menu');
const toast = document.getElementById('toast');

// Modal controls
const worldModal = document.getElementById('world-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const inputWorldName = document.getElementById('input-world-name');
const inputWorldUrl = document.getElementById('input-world-url');
const btnLoadUrl = document.getElementById('btn-load-url');
const inputWorldFile = document.getElementById('input-world-file');
const btnPickFile = document.getElementById('btn-pick-file');
const btnFlipY = document.getElementById('btn-flip-y');
const btnHeightUp = document.getElementById('btn-height-up');
const btnHeightDown = document.getElementById('btn-height-down');
const btnScaleUp = document.getElementById('btn-scale-up');
const btnScaleDown = document.getElementById('btn-scale-down');

let toastTimer = null;
function showToast(msg, duration = 2800) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), duration);
}

// Renderer & Scene setup (tuned for SparkJS 2.4.0 photorealistic Gaussian Splats in WebXR)
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.NoToneMapping; // Preserves true photographic exposure of Gaussian Splats
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.05, 500);

// SparkJS 2.4.0 Gaussian Splat renderer (maxStdDev sqrt(5) boosts Meta Quest VR frame rates)
const spark = new SparkRenderer({
  renderer,
  maxStdDev: Math.sqrt(5),
});
scene.add(spark);

const audio = new AmbientAudio();
const transition = new WarpTransition(camera);
const worldsMap = createInitialWorldsMap();

let worldManager = null;
let customCount = 0;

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

const hudWorldButtons = new Map();
function rebuildHudWorldButtons() {
  hudPortals.innerHTML = '';
  hudWorldButtons.clear();
  for (const w of worldsMap.values()) {
    const btn = document.createElement('button');
    btn.className = 'hud-btn';
    btn.textContent = w.isHub ? 'Hub' : w.name;
    btn.classList.toggle('active', worldManager?.currentWorldId === w.id);
    btn.addEventListener('click', () => {
      audio.unlock();
      worldManager.warpTo(w.id);
    });
    hudPortals.appendChild(btn);
    hudWorldButtons.set(w.id, btn);
  }
}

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
  onLoadingChange(isLoading, name, err) {
    if (isLoading) {
      loadingText.textContent = `Streaming ${name}…`;
      loadingPill.classList.remove('hidden');
    } else {
      loadingPill.classList.add('hidden');
      if (err) {
        showToast(`Could not load "${name}" — check CORS or file format.`, 4000);
      }
    }
  },
});

rebuildHudWorldButtons();

// Load initial world (supports ?world=id or ?splat=<url> for direct sharing!)
const params = new URLSearchParams(window.location.search);
const directSplat = params.get('splat');
const initialWorld = params.get('world');

if (directSplat) {
  const cfg = buildCustomWorldConfig({
    name: params.get('name') || 'Shared AI World',
    splatUrl: directSplat,
    flipX: params.get('flip') !== '0',
    index: customCount++,
  });
  worldManager.registerWorld(createSplatWorld(cfg));
  rebuildHudWorldButtons();
  worldManager.loadImmediate(cfg.id);
} else {
  worldManager.loadImmediate(worldsMap.has(initialWorld) ? initialWorld : 'hub');
}

// Custom AI World Loading (URL + Local File + Drag & Drop)
function addAndEnterCustomWorld({ name, splatUrl = null, fileBytes = null, fileName = null, persist = false }) {
  const cfg = buildCustomWorldConfig({
    name,
    splatUrl,
    fileBytes,
    fileName,
    flipX: true,
    index: customCount++,
  });
  if (persist && splatUrl) {
    saveCustomUrlConfig(cfg);
  }
  worldManager.registerWorld(createSplatWorld(cfg));
  rebuildHudWorldButtons();
  closeModal();
  audio.unlock();
  worldManager.warpTo(cfg.id);
  showToast(`Added "${cfg.name}" to your Hub portals!`);
}

async function handleLocalSplatFile(file) {
  if (!file) return;
  const cleanName = inputWorldName.value.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
  showToast(`Reading ${file.name}…`, 2200);
  try {
    const buffer = await file.arrayBuffer();
    addAndEnterCustomWorld({
      name: cleanName,
      fileBytes: new Uint8Array(buffer),
      fileName: file.name,
      persist: false,
    });
    inputWorldName.value = '';
  } catch (err) {
    console.error('Failed reading local splat file:', err);
    showToast('Could not read that file.', 3200);
  }
}

function openModal() {
  locomotion.setDesktopActive(false);
  worldModal.classList.remove('hidden');
}

function closeModal() {
  worldModal.classList.add('hidden');
  if (overlay.classList.contains('hidden') && !locomotion.inVR) {
    locomotion.setDesktopActive(true);
  }
}

btnAddWorld.addEventListener('click', openModal);
btnCloseModal.addEventListener('click', closeModal);
worldModal.addEventListener('click', (e) => {
  if (e.target === worldModal) closeModal();
});

btnLoadUrl.addEventListener('click', () => {
  const url = inputWorldUrl.value.trim();
  if (!url) {
    showToast('Paste a direct .spz / .splat / .ply HTTPS URL first.');
    return;
  }
  const name = inputWorldName.value.trim() || url.split('/').pop().replace(/\.[^/.]+$/, '') || 'Custom AI World';
  inputWorldUrl.value = '';
  inputWorldName.value = '';
  addAndEnterCustomWorld({ name, splatUrl: url, persist: true });
});

btnPickFile.addEventListener('click', () => inputWorldFile.click());
inputWorldFile.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  handleLocalSplatFile(file);
});

// Live alignment controls for any imported AI splat
btnFlipY.addEventListener('click', () => {
  worldManager.currentWorld?.calibrate?.flipUpsideDown();
  showToast('Flipped world orientation');
});
btnHeightUp.addEventListener('click', () => {
  worldManager.currentWorld?.calibrate?.adjustHeight(-0.3);
});
btnHeightDown.addEventListener('click', () => {
  worldManager.currentWorld?.calibrate?.adjustHeight(0.3);
});
btnScaleUp.addEventListener('click', () => {
  worldManager.currentWorld?.calibrate?.adjustScale(1.15);
});
btnScaleDown.addEventListener('click', () => {
  worldManager.currentWorld?.calibrate?.adjustScale(1 / 1.15);
});

// Global Drag & Drop for local .spz / .splat / .ply files
let dragDepth = 0;
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragDepth++;
  dropZone.classList.remove('hidden');
});
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) dropZone.classList.add('hidden');
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dragDepth = 0;
  dropZone.classList.add('hidden');
  const file = e.dataTransfer?.files?.[0];
  if (file) {
    if (!overlay.classList.contains('hidden')) enterDesktop();
    handleLocalSplatFile(file);
  }
});

// WebXR Session Detection & Entry
let xrSupported = false;
let currentXRSession = null;
let hasEntered = false;

async function detectWebXR() {
  if (!navigator.xr) {
    vrBtnText.textContent = 'WebXR Unavailable Here';
    xrStatusNote.textContent = window.isSecureContext
      ? 'Open on Meta Quest Browser to step inside in VR, or explore on desktop right now.'
      : 'WebXR requires HTTPS on Quest — use GitHub Pages or https://<LAN-IP>:8443.';
    return;
  }

  try {
    xrSupported = await navigator.xr.isSessionSupported('immersive-vr');
    if (xrSupported) {
      btnEnterVR.disabled = false;
      vrBtnText.textContent = 'Enter VR (Meta Quest)';
      btnHudVR.classList.remove('hidden');
      xrStatusNote.textContent = 'WebXR ready! Step into photorealistic 6DoF Gaussian Splat worlds.';
    } else {
      vrBtnText.textContent = 'No VR Headset Detected';
      xrStatusNote.textContent = 'Explore in photorealistic 3D on desktop now — or open this URL on Meta Quest.';
    }
  } catch {
    vrBtnText.textContent = 'WebXR Check Failed';
    xrStatusNote.textContent = 'Desktop preview works immediately; use HTTPS on Meta Quest.';
  }
}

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
    worldModal.classList.add('hidden');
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
  showToast('Click to look • WASD + Q/E to move • Walk into or click any glowing portal');
}

btnEnterVR.addEventListener('click', enterVR);
btnHudVR.addEventListener('click', enterVR);
btnEnterDesktop.addEventListener('click', enterDesktop);

btnMenu.addEventListener('click', () => {
  locomotion.setDesktopActive(false);
  worldModal.classList.add('hidden');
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
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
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

// Main Render Loop (WebXR 72–90Hz + Desktop RAF)
let lastTime = performance.now();
let elapsed = 0;

renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  elapsed += dt;

  if (!hasEntered && !locomotion.inVR && !locomotion.desktopActive) {
    // Gentle subtle breathing pan inside the photorealistic Hub splat before clicking Enter
    const sway = Math.sin(elapsed * 0.24);
    locomotion.rig.position.set(sway * 0.45, 0, 1.35 + Math.cos(elapsed * 0.18) * 0.18);
    camera.position.set(0, 1.6, 0);
    camera.lookAt(sway * 0.15, 1.35, -2.8);
  } else {
    locomotion.update(dt, worldManager.currentWorld);
  }

  worldManager.update(dt, elapsed);
  transition.update(dt, elapsed);

  if (locomotion.desktopActive && !locomotion.inVR) {
    if (locomotion.hoveredPortal) {
      reticle.classList.add('hovering');
      reticleLabel.textContent = `Enter ${locomotion.hoveredPortal.title} (Click)`;
    } else {
      reticle.classList.remove('hovering');
      reticleLabel.textContent = '';
    }
  }

  renderer.render(scene, camera);
});
