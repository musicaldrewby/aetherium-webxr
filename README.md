# Aetherium — Personal WebXR Portal Hub

A lightweight, zero-build-step Three.js + WebXR portal observatory built for **Meta Quest (2 / 3 / 3S / Pro)** and desktop preview. Step through any shimmering portal arch to transition seamlessly between worlds **without ever leaving your VR session**.

## Included Worlds
- **Interdimensional Living Room (`hub`)** — Meow Wolf–inspired retro living room whose ceiling dissolves into a neon aurora nebula, featuring walk-through portals inside a glowing 1950s fridge, an oversized cosmic fireplace, and a crooked Victorian wardrobe—plus animated lava lamps, CRT TVs, spinning vinyl console, and two expansion portal slots (giant 1970s console TV & secret bookcase).
- **Bioluminescent Grove (`bioluminescent-grove`)** — Midnight enchanted valley with crystal-bark trees, instanced glowing mushrooms, fireflies, interactive ripple pond, and pentatonic chimes.
- **Cloudspire Rain Loft (`rain-observatory`)** — Cozy elevated rooftop pavilion with a glass rain skylight, animated falling rain, warm amber lanterns, neon skyline, and synthesized rain ambience.
- **Astral Monolith (`astral-monolith`)** — Surreal twilight crystal desert under a ringed gas giant and animated aurora curtains, with levitating obsidian monoliths and harmonic pulse waves.

## Quick Start

Run the included Python server (auto-generates a local HTTPS certificate for Meta Quest):

```powershell
python serve.py
```

- **Desktop preview:** open `http://localhost:8080`
- **Meta Quest Browser (same Wi-Fi):** open the `https://<YOUR-LAN-IP>:8443` URL printed in the terminal, tap **Advanced → Proceed** once for the local self-signed certificate, then tap **Enter VR**.

> Want permanent HTTPS access from anywhere (no local server needed)? Drop this entire folder onto **Netlify Drop**, **Cloudflare Pages**, or push to **GitHub Pages**.

## Controls

### Meta Quest
- **Left Thumbstick** — Smooth walk
- **Right Thumbstick (Left / Right)** — Comfort snap turn (35°)
- **Right Thumbstick (Push Forward & Release)** — Parabolic teleport arc
- **Trigger** — Click pointed portal or trigger world interaction
- **Walk through Portal** — Seamlessly warp into the next world
- **B / Y Button** — Quick return to The Sanctuary Hub

### Desktop Preview
- **WASD / Arrow Keys** — Walk (`Shift` to glide faster)
- **Click scene (Pointer Lock) or Click & Drag** — Look around
- **Click / E / Walk through** — Enter portal
- **H** — Return to Hub
- **M** — Mute / unmute generative audio

## Adding a New World

1. Create a new file in `src/worlds/myWorld.js` exporting a world object (`id`, `name`, `subtitle`, `accentColor`, `soundscape`, `create({ root, audio })`).
2. Import and append it to `WORLDS` in `src/worlds/registry.js`.
3. Refresh — a brand new shimmering portal automatically appears in The Sanctuary!
