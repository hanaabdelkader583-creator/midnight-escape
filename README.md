# Midnight Escape

A 3D first-person horror escape game built with **Three.js (WebGL)**.
You are locked in an abandoned house with four different rooms. Collect the required items (keys and tools), open the main door, and escape before time runs out. A ghost called **The Phantom** patrols the house and chases you.

**Team:** Hana Abdelkader (320240068), Nouran Said (320240085), Afnan Maher (320240118)

## How to run
Three.js (r128) loads from a CDN, so you need an internet connection and a local web server (double-clicking `index.html` will not work, because the game uses ES modules).
- **Online:** [https://hanaabdelkader583-creator.github.io/midnight-escape/](https://hanaabdelkader583-creator.github.io/midnight-escape/)
- **VS Code:** install *Live Server*, right-click `index.html`, choose **Open with Live Server**.
- **Python:** run `python -m http.server 8000` and open `http://localhost:8000`.

## Controls
| Key | Action |
|---|---|
| Up / Down arrows | Move forward / backward (while hiding: look up / down) |
| Left / Right arrows | Turn |
| Mouse | Optional look: click the game to lock the pointer, or hold the button and drag |
| Shift | Run (loud: the ghost can hear you) |
| E | Pick up an item / open the main door |
| C | Hide in or leave a wardrobe |
| F | Flashlight on / off (saves battery) |
| M | Mini-map |
| Esc or P | Pause / resume (the pause menu has Resume, Restart level and Home) |
| V | Switch camera: first person (the girl's eyes) or third person (see the girl walk) |
| 1 / 2 / 3 | Easy / Medium / Hard (on the main menu) |
| Enter or Space | Start / continue (same as the main button) |
| G | Debug view: FPS, ghost state, live Model/View/Projection matrices |
| J | In debug view: jump to the next goal |

The **Pause** and **camera view** buttons are also on screen.

## Levels and difficulty
| Level | Required items | Time (Medium) | Ghost chase speed | Ghost sight |
|---|---|---|---|---|
| 1 | 3 keys | 5:00 | 2.0 | 6 m |
| 2 | Key, Crowbar, Fuse | 4:00 | 2.6 | 7 m |
| 3 | 2 keys, Crowbar, Fuse | 3:30 | 3.0 | 8 m |

| Mode | Time | Ghost speed | Ghost sight | Noise range | Battery drain | Ghost patrol speed |
|---|---|---|---|---|---|---|
| Easy | x1.4 | x0.8 | x0.8 | x0.7 | x0.7 | x0.8 |
| Medium | x1 | x1 | x1 | x1 | x1 | x1 |
| Hard | x0.75 | x1.15 | x1.2 | x1.3 | x1.3 | x1.2 |

All numbers are in `src/config.js` (`LEVELS`, `DIFFICULTY`, `NOISE`, `ROOMS`, `SHADOWS`, `BATTERIES`). Player speed: walk 4.0, run 6.6. Ghost patrol speed: 1.1 (before the difficulty multiplier).

## The house
| Room | Look |
|---|---|
| Living room | Red striped wallpaper, wood floor, sofa, bookshelf, portraits |
| Kitchen | Green wall tiles, checkered floor, fridge, stove, flickering neon, dripping faucet |
| Bedroom | Blue wallpaper, dark red carpet, bed, nightstand |
| Basement | Bricks, cracked concrete, barrels, boiler, steam. 2.4 m below the house, with two staircases |

The player starts in the basement area at (-1.5, 6). The main door is in the south wall at (2, 8). There is a wardrobe to hide in inside the living room, the kitchen and the bedroom.

## Project structure
```
midnight-escape/
  index.html      page, HUD elements, menu, and the import map that loads Three.js r128
  style.css       HUD, menu and vignette styling
  assets/         empty (all textures and sounds are generated in code)
  game.js         OLD single-file prototype. NOT loaded by index.html. Safe to delete.
  src/            the game (ES modules, see below)
```

| File | What it does | Owner |
|---|---|---|
| `src/main.js` | Renderer, scene, camera, input, main loop | All |
| `src/config.js` | Levels, difficulty, speeds, constants | All |
| `src/textures.js`, `world.js`, `items.js`, `lights.js`, `girl.js` | Textures, house and stairs, item models, lights, shadows and fog, the girl character (model, walk animation, follow camera) | Hana |
| `src/player.js`, `interaction.js`, `game.js`, `ui.js`, `minimap.js` | Movement, collision, pick-up and hiding, levels and rules, HUD, map | Nouran |
| `src/ghost.js`, `effects.js`, `audio.js`, `debug.js` | Ghost AI, ambient animations, sound, debug view | Afnan |

## Graphics techniques (where to find them)
| Technique | Where |
|---|---|
| Model transformations (translate, rotate, scale) | `world.js`, `items.js`, `ghost.js` |
| 3D modelling from primitives, hierarchical joints (hip, knee, foot) | `girl.js`, `ghost.js`, `items.js` |
| View transformation (first-person and follow camera) | `player.js` (`applyCamera`), `girl.js`, `main.js` |
| Perspective projection | `main.js` (`PerspectiveCamera`) |
| Lighting (ambient, point, spot) | `lights.js` |
| Phong shading and specular highlights | `world.js`, `items.js` |
| Shadow mapping (flashlight) | `lights.js`, `main.js` |
| Fog, different in each room | `lights.js` (`updateAtmosphere`), `config.js` (`ROOMS`) |
| Texture mapping | `textures.js`, `world.js` |
| Animation | `main.js`, `lights.js`, `effects.js`, `ghost.js`, `girl.js` |
| Collision (AABB boxes) | `player.js` (`blocked`) |
| Line of sight (Raycaster) and enemy AI | `ghost.js` |

## Gameplay systems
- **Noise:** running is loud (7 m), walking is quiet (2.5 m), both multiplied by the difficulty. The ghost hears you through walls. The mini-map shows your noise circle.
- **The Phantom:** PATROL (walks a square route through the rooms), CHASE (it sees you with a wall-blocked raycast, or hears you through walls, and keeps chasing for about 1 second after losing you), CATCH (closer than 0.7 m). Hiding in a wardrobe makes you invisible and inaudible to it.
- **Flashlight battery:** drains over time (0.5% per second, times the difficulty), dims below 25% and flickers below 15%. Green batteries restore 35% and are placed around the house (4 per level).
- **Stairs:** `groundY()` in `src/world.js` gives the floor height (8 steps of 0.3 m per staircase), so the camera follows the steps smoothly.
- **Winning and losing:** you win when you open the door with every item and walk outside. You lose if the ghost catches you or the timer reaches zero.

## Git workflow
Run `git pull` before you start, work mainly in your own files, make small commits often, then `git push`.
