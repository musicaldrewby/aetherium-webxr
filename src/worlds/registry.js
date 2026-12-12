import { hubWorld } from './hub.js';
import { bioluminescentGroveWorld } from './bioluminescentGrove.js';
import { rainObservatoryWorld } from './rainObservatory.js';
import { astralMonolithWorld } from './astralMonolith.js';

/**
 * Central World Registry.
 * To add a new AI-generated world to your Portal Hub:
 * 1. Create a new module in src/worlds/myNewWorld.js
 * 2. Import it and add it to WORLDS below — a new glowing portal automatically opens in The Sanctuary!
 */
export const WORLDS = [
  hubWorld,
  bioluminescentGroveWorld,
  rainObservatoryWorld,
  astralMonolithWorld,
];

export function createWorldsMap() {
  const map = new Map();
  for (const w of WORLDS) {
    map.set(w.id, w);
  }
  return map;
}
