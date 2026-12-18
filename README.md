# Midnight Escape

A 3D first-person horror escape game built with **Three.js (WebGL)**.
You are locked in an abandoned house with four different rooms. Collect the required items (keys and tools), open the main door, and escape before time runs out. A ghost called **The Phantom** patrols the house and chases you.

**Team:** Hana Abdelkader (320240068), Nouran Said (320240085), Afnan Maher (320240118)

## How to run
Three.js loads from a CDN, so you need an internet connection and a local web server (double-clicking `index.html` will not work).
- **VS Code:** install *Live Server*, right-click `index.html`, choose **Open with Live Server**.
- **Python:** run `python -m http.server 8000` and open `http://localhost:8000`.
- **Online:** [paste the GitHub Pages link here]

## Controls
| Key | Action |
|---|---|
| Up / Down arrows | Move forward / backward |
| Left / Right arrows | Turn (mouse look is optional) |
| Shift | Run (loud: the ghost can hear you) |
| E | Pick up an item / open the main door |
| C | Hide in or leave a wardrobe |
| F | Flashlight on / off (saves battery) |
| M | Mini-map |
| Esc or P | Pause / resume (the pause menu has Resume, Restart level and Home) |
| V | Switch camera: first person (the girl's eyes) or third person (see the girl walk) |
| 1 / 2 / 3 | Easy / Medium / Hard (on the main menu) |
| G | Debug view: FPS, ghost state, live Model/View/Projection matrices |
| J | In debug view: jump to the next goal |

## Levels and difficulty
| Level | Required items | Time (Medium) |
|---|---|---|
| 1 | 3 keys | 5:00 |
| 2 | Key, Crowbar, Fuse | 4:00 |
| 3 | 2 keys, Crowbar, Fuse | 3:30 |

| Mode | Time | Ghost speed | Ghost sight | Noise range | Battery drain |
|---|---|---|---|---|---|
| Easy | x1.4 | x0.8 | x0.8 | x0.7 | x0.7 |
| Medium | x1 | x1 | x1 | x1 | x1 |
| Hard | x0.75 | x1.15 | x1.2 | x1.3 | x1.3 |

All numbers are in `src/config.js` (`LEVELS`, `DIFFICULTY`, `NOISE`, `ROOMS`, `SHADOWS`).

## The house
| Room | Look |
|---|---|
| Living room | Red striped wallpaper, wood floor, sofa, bookshelf, portraits |
| Kitchen | Green wall tiles, checkered floor, fridge, stove, flickering neon, dripping faucet |
| Bedroom | Blue wallpaper, dark red carpet, bed, nightstand |
| Basement | Bricks, cracked concrete, barrels, boiler, steam. 2.4 m below the house, with two staircases |

## Project structure
| File | What it does | Owner |
|---|---|---|
| `src/main.js` | Renderer, scene, camera, input, main loop | All |
| `src/config.js` | Levels, difficulty, speeds, constants | All |
| `src/textures.js`, `world.js`, `items.js`, `lights.js` | Textures, house and stairs, item models, lights, shadows and fog | Hana |
| `src/player.js`, `interaction.js`, `game.js`, `ui.js`, `minimap.js` | Movement, collision, pick-up and hiding, levels and rules, HUD, map | Nouran |
| `src/ghost.js`, `effects.js`, `audio.js`, `debug.js` | Ghost AI, ambient animations, sound, debug view | Afnan |

## Graphics techniques (where to find them)
| Technique | Where |
|---|---|
| Model transformations (translate, rotate, scale) | `world.js`, `items.js`, `ghost.js` |
| View transformation (first-person camera) | `player.js` (`applyCamera`), `main.js` |
| Perspective projection | `main.js` (`PerspectiveCamera`) |
| Lighting (ambient, point, spot) | `lights.js` |
| Phong shading and specular highlights | `world.js`, `items.js` |
| Shadow mapping (flashlight) | `lights.js`, `main.js` |
| Fog, different in each room | `lights.js` (`updateAtmosphere`), `config.js` (`ROOMS`) |
| Texture mapping | `textures.js`, `world.js` |
| Animation | `main.js`, `lights.js`, `effects.js`, `ghost.js` |
| Collision (AABB boxes) | `player.js` (`blocked`) |
| Line of sight (Raycaster) and enemy AI | `ghost.js` |

## Gameplay systems
- **Noise:** running is loud, walking is quiet. The ghost hears you through walls. The mini-map shows your noise circle.
- **Flashlight battery:** drains over time, dims and flickers when low. Green batteries are placed around the house.
- **Stairs:** `groundY()` in `src/world.js` gives the floor height, so the camera follows the steps smoothly.

## Git workflow
Run `git pull` before you start, work mainly in your own files, make small commits often, then `git push`.
