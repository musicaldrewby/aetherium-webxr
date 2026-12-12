# Aetherium — Photorealistic WebXR 3D Gaussian Splat Portal Hub

A zero-build-step **Three.js + SparkJS 2.4.0** WebXR portal hub built for **Meta Quest (2 / 3 / 3S / Pro)** and desktop. Walk seamlessly between **photorealistic 6DoF 3D Gaussian Splat worlds** through glowing floating portals—without ever leaving VR.

Live URL: https://musicaldrewby.github.io/aetherium-webxr/

## Built-In Photorealistic Gaussian Splat Worlds
- **Hearthstone Lounge (`hub`)** — Cozy photorealistic fireplace room (`fireplace.spz`) hosting floating luminous energy-ring portals to every destination.
- **Sunlit Valley (`sunlit-valley`)** — Open photorealistic mountain valley (`valley.spz`).
- **Ember Forge (`ember-forge`)** — Atmospheric photorealistic stone forge (`forge.spz`).
- **Winter Street (`winter-street`)** — Photorealistic snowy promenade (`snow-street.spz`).

## Load Your Own AI-Generated Worlds
Aetherium natively renders **`.spz`**, **`.splat`**, **`.ply`**, **`.ksplat`**, and **`.sog`** Gaussian Splats exported from **World Labs Marble**, **Luma**, **Polycam**, or **Scaniverse**:
1. **Drag & Drop** any local splat file straight onto the browser window, **or** click **+ Load AI World** in the top HUD to pick a file or paste a CORS-enabled HTTPS URL.
2. If an AI export is upside-down or offset, click **+ Load AI World** and use the one-click **Flip Upside-Down**, **Floor Up/Down**, and **Scale** buttons.
3. To add a world permanently to your GitHub Pages Hub, place your `.spz` file in this repo (e.g., `assets/splats/my-world.spz`) and add one entry to `BUILTIN_SPLAT_CONFIGS` in `src/worlds/registry.js`.

## Local Dev Server (Optional)
```powershell
python serve.py
```
- Desktop: `http://localhost:8080`
- Meta Quest over local Wi-Fi: `https://<YOUR-LAN-IP>:8443`

## Controls
- **Meta Quest:** Left Stick (walk) • Right Stick Left/Right (snap turn) • Right Stick Forward & Release (teleport arc) • Trigger or Walk through portal (warp) • B / Y (Return to Hub)
- **Desktop:** WASD (move) • Q / E (lower / raise height) • Click / Drag (look & enter portal) • H (Hub) • M (audio)
