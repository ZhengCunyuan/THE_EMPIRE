# THE EMPIRE · Ember Protocol

**[Play in your browser](https://empire-embers-v40-ay3c5x.storage.googleapis.com/index.html)** · [Alternate link](https://storage.googleapis.com/empire-embers-v40-ay3c5x/index.html) · [中文介绍](README.zh-CN.md) · [Rendering code](dist/renderer.js) · [C simulation](src/bridge_api.c)

Six fleets enter a star system. Only one can leave. Form a temporary alliance to share vision and abilities, then decide where to position your flagship before the last enemy falls. When only allies remain, the alliance dissolves and your former escorts become your rivals.

![The Empire title screen with the fleet approaching the orbital gate](docs/01-menu.png)

**V40** · Single-player against five AI fleets · Chinese interface · Desktop keyboard and mouse · WebGL 2 and WebAssembly

## Try the final encounter

Choose **新手教程** (Training) and select **最后的幸存者** in the upper-left menu. Hold the left mouse button on the ship to your right. When it falls, you inherit its pulse ability and your alliance breaks apart. Press **1** to catch your former ally in the blast.

| Training arena | Live battle |
|---|---|
| ![A pulse blast in the final training lesson](docs/02-tutorial.png) | ![A flagship fires its main laser above a planet](docs/03-battle.png) |
| 27 interactive lessons, including all 20 abilities and pickups | Aim independently of flight direction and manage laser heat |

Choose **开始游戏** to start a full match. Move with **WASD**, aim with the **mouse**, hold **left click** to fire, and use **1–8** for active abilities. **G** proposes an alliance. After defeat, drag to pan, scroll to zoom or click the tactical map to follow the survivors.

## Engineering notes

| Design question | Implementation |
|---|---|
| How does combat stay consistent across refresh rates? | [BrowserCore](dist/browser-core.js) advances the [C simulation](src/bridge_api.c) in 1/60-second steps. It caps catch-up time at 150 ms and clears accumulated time when the tab becomes hidden. |
| How do ships stay readable in motion? | The [client](dist/game_client.js) buffers two simulation ticks and interpolates positions. Combat events and fog-of-war decisions come directly from the latest snapshot. |
| Where does the renderer spend its pixel budget? | The [camera and renderer](dist/renderer.js) cap the drawing buffer at 2.56 million pixels. The opening sequence uses bloom. Combat disables that pass and uses [local beam and impact effects](dist/battle_effects.js). |
| How do alliances affect tactics? | [Visibility](src/vision.c), [alliance rules](src/alliance.c) and [ability grants](src/skill.c) determine what the player can see and inherit. [Bot decisions](src/bot.c) run in the same simulation. |
| How are lessons evaluated? | [Training](dist/training.js) reads movement, damage, pickups and combat events from the running game. The final lesson checks the actual winner. |

## Run locally

With Python 3.10+ and curl on your PATH, run these commands from a terminal.

```sh
git clone https://github.com/ZhengCunyuan/THE_EMPIRE.git
cd THE_EMPIRE
python prepare.py
```

Open [localhost:8090](http://127.0.0.1:8090/). The first run downloads 25 runtime files from the game host and checks them against [SHA-256 hashes](assets.json). Later runs reuse verified files. The game runs entirely in the browser once loaded.

### Verify the simulation

- **Browser build** — Run `node verify-local.cjs` with Node.js 22.12+ to check 27 lesson conditions and spectator visibility against the included WebAssembly module.
- **Native build** — Run `make test` with GNU Make, GCC and a POSIX shell for the 67 C checks.
- **Rebuild WebAssembly** — Run `python build_wasm.py` with Zig 0.13.0 on your PATH, then repeat the browser build checks.

## Project scope

This portfolio snapshot grew out of a team C programming project. It includes the V40 gameplay source, browser client and compiled simulation. The live demo stays pinned to the published build. Changing a local checkout does not update it.

The renderer uses [Three.js](https://github.com/mrdoob/three/blob/dev/LICENSE) and glTF models. Fonts, models, textures, audio and vendor libraries are fetched separately for local playback. Their respective owners retain their rights. This repository does not grant a blanket license to redistribute those assets.
