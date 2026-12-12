import { createSplatWorld } from '../engine/splatWorldFactory.js';

const STORAGE_KEY = 'aetherium_custom_splat_worlds_v1';

/**
 * Built-in photorealistic 3D Gaussian Splat (.spz) worlds verified with CORS (*)
 * and calibrated for 6DoF WebXR viewing on Meta Quest and desktop.
 *
 * To permanently add your own World Labs Marble / Luma / Polycam .spz world:
 * 1. Drop your .spz file into an assets/splats/ folder in this repo (or use a CORS HTTPS URL).
 * 2. Add one entry to BUILTIN_SPLAT_CONFIGS below — a floating portal automatically appears in the Hub!
 */
export const BUILTIN_SPLAT_CONFIGS = [
  {
    id: 'hub',
    isHub: true,
    name: 'Hearthstone Lounge',
    subtitle: 'Photorealistic 3D Splat Hub',
    splatUrl: 'https://sparkjs.dev/assets/splats/fireplace.spz',
    flipX: true,
    splatPosition: [0.3, 0.75, -1.6],
    splatScale: 1.0,
    portalRadius: 2.85,
    spawn: { position: [0, 0, 1.3], rotationY: 0 },
    boundsRadius: 8.5,
    accentColor: '#f6c478',
    secondaryColor: '#6ce5ff',
    soundscape: 'hub',
    background: 0x06070c,
  },
  {
    id: 'sunlit-valley',
    name: 'Sunlit Valley',
    subtitle: 'Photorealistic Mountain Expanse',
    splatUrl: 'https://sparkjs.dev/assets/splats/valley.spz',
    flipX: true,
    splatPosition: [0, 1.65, 0],
    splatScale: 1.15,
    spawn: { position: [0, 0, 2.2], rotationY: 0 },
    returnPortalPosition: [0, 0, 4.6],
    boundsRadius: 14,
    accentColor: '#5cf2c8',
    secondaryColor: '#5698ff',
    soundscape: 'grove',
    background: 0x080f18,
  },
  {
    id: 'ember-forge',
    name: 'Ember Forge',
    subtitle: 'Atmospheric Stone Workshop',
    splatUrl: 'https://sparkjs.dev/assets/splats/forge.spz',
    flipX: true,
    splatPosition: [0, 1.65, -2.2],
    splatScale: 1.35,
    spawn: { position: [0, 0, 1.2], rotationY: 0 },
    returnPortalPosition: [0, 0, 3.6],
    boundsRadius: 10,
    accentColor: '#ff9654',
    secondaryColor: '#b05cff',
    soundscape: 'monolith',
    background: 0x0a070b,
  },
  {
    id: 'winter-street',
    name: 'Winter Street',
    subtitle: 'Photorealistic Snowy Promenade',
    splatUrl: 'https://sparkjs.dev/assets/splats/snow-street.spz',
    flipX: true,
    splatPosition: [-8, -10.35, -104],
    splatScale: 1.0,
    spawn: { position: [0, 0, 0.5], rotationY: 0 },
    returnPortalPosition: [0, 0, 3.4],
    boundsRadius: 16,
    accentColor: '#7ce2ff',
    secondaryColor: '#8d7aff',
    soundscape: 'rain',
    background: 0x090d16,
  },
];

const CUSTOM_PALETTE = [
  ['#ff6ec7', '#6ce5ff'],
  ['#6effa8', '#6a7dff'],
  ['#ffd166', '#ef476f'],
  ['#a57bff', '#3ef2d6'],
];

export function loadSavedCustomConfigs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomUrlConfig(config) {
  try {
    const existing = loadSavedCustomConfigs().filter((c) => c.id !== config.id);
    existing.push({
      id: config.id,
      name: config.name,
      subtitle: config.subtitle,
      splatUrl: config.splatUrl,
      flipX: config.flipX,
      splatPosition: config.splatPosition,
      splatScale: config.splatScale,
      accentColor: config.accentColor,
      secondaryColor: config.secondaryColor,
      soundscape: config.soundscape,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {}
}

export function buildCustomWorldConfig({ name, splatUrl = null, fileBytes = null, fileName = null, flipX = true, index = 0 }) {
  const [accentColor, secondaryColor] = CUSTOM_PALETTE[index % CUSTOM_PALETTE.length];
  const slug =
    (name || 'custom-world')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'custom-world';

  return {
    id: `custom-${slug}-${Date.now().toString(36).slice(-4)}`,
    name: name || 'Custom AI World',
    subtitle: fileBytes ? 'Local 3D Gaussian Splat' : 'Remote 3D Gaussian Splat',
    splatUrl,
    fileBytes,
    fileName,
    flipX,
    splatPosition: [0, 1.5, 0],
    splatScale: 1.0,
    spawn: { position: [0, 0, 1.8], rotationY: 0 },
    returnPortalPosition: [0, 0, 4.0],
    boundsRadius: 18,
    accentColor,
    secondaryColor,
    soundscape: 'hub',
    background: 0x06070c,
  };
}

export function createInitialWorldsMap() {
  const map = new Map();
  const allConfigs = [...BUILTIN_SPLAT_CONFIGS, ...loadSavedCustomConfigs()];
  for (const cfg of allConfigs) {
    map.set(cfg.id, createSplatWorld(cfg));
  }
  return map;
}
