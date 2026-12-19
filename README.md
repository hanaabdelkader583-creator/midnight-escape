# Midnight Escape

A 3D first-person horror escape game built with **Three.js (WebGL)**.
You play a girl locked in an abandoned house with four different rooms. Collect the required items (keys and tools), open the main door, and escape before time runs out. A blue ghost patrols the house and hunts you. On **Medium** and **Hard**, a second, red ghost joins it and patrols the same loop in the opposite direction (weaker on Medium). Each difficulty has its own story, with hidden diary pages and two endings.

**Team:** Hana Abdelkader (320240068), Nouran Said (320240085), Afnan Maher (320240118)
The GitHub repository was created by Hana Abdelkader, who made the initial upload of the project files.

## Demo
- **Play online:** https://hanaabdelkader583-creator.github.io/midnight-escape/
- **Demo video:** https://drive.google.com/file/d/1R6j4aSaG5diRWK9OW-xXH2DAnrs2vXnh/view?usp=drivesdk

## How to run
Three.js loads from a CDN, so you need an internet connection and a local web server (double-clicking `index.html` will not work).
- **VS Code:** install *Live Server*, right-click `index.html`, choose **Open with Live Server**.
- **Python:** run `python -m http.server 8000` in the project folder and open `http://localhost:8000`.
- **Online:** use the GitHub Pages link above.

## Controls
| Key | Action |
|---|---|
| Up / Down arrows | Move forward / backward |
| Left / Right arrows | Turn (mouse look is optional) |
| Shift | Run (loud: the ghosts can hear you) |
| E | Pick up an item or a diary page / open the main door |
| C | Hide in or leave a wardrobe |
| F | Flashlight on / off (saves battery) |
| V | Switch camera: first person (the girl's eyes) or third person (see the girl walk) |
| M | Mini-map |
| Esc or P | Pause / resume (the pause menu has Resume, Restart level and Home) |
| 1 / 2 / 3 | Easy / Medium / Hard (on the main menu) |
| G | Debug view: FPS, ghost state, live Model / View / Projection matrices |
| J | In debug view: jump to the next goal |

## Levels and difficulty
| Level | Required items | Ghost chase speed | Sight range | Time (Medium) |
|---|---|---|---|---|
| 1 | 3 keys | 2.0 m/s | 6 m | 5:00 |
| 2 | Key, Crowbar, Fuse | 2.6 m/s | 7 m | 4:00 |
| 3 | 2 keys, Crowbar, Fuse | 3.0 m/s | 8 m | 3:30 |

| Mode | Time | Ghost speed | Ghost sight | Noise range | Battery drain | Ghosts |
|---|---|---|---|---|---|---|
| Easy | x1.4 | x0.8 | x0.8 | x0.7 | x0.7 | 1 (blue) |
| Medium | x1 | x1 | x1 | x1 | x1 | 2 (the red one is slower and sees less) |
| Hard | x0.75 | x1.15 | x1.2 | x1.3 | x1.3 | 2 (both at full strength) |

All numbers are in `src/config.js` (`LEVELS`, `DIFFICULTY`, `NOISE`, `ROOMS`, `SHADOWS`). Which modes get the red ghost is set by `GHOST2.modes`, and how strong it is by `GHOST2_MODE`.

## Stories and endings
Every difficulty has its own story (`src/story.js`):
| Mode | Ghosts | Relic |
|---|---|---|
| Easy | Rosa (blue) | Rosa's music box |
| Medium | Maya (blue, sings) and Lina (red, laughs) | Lina's locket |
| Hard | Elena (blue, sings) and Victor (red, laughs) | Elena's wedding ring |

Each level hides one optional diary page (press E). The ghosts speak with subtitles when they spot or chase you. After winning level 3 you choose: **leave the house** (escape ending) or **go back for the relic** and free the ghosts (good ending).

## The house
| Room | Look |
|---|---|
| Living room | Red striped wallpaper, wood floor, sofa, bookshelf, portraits whose eyes follow you |
| Kitchen | Green wall tiles, checkered floor, fridge, stove, flickering neon, dripping faucet |
| Bedroom | Blue wallpaper, dark red carpet, bed, nightstand |
| Basement | Bricks, cracked concrete, barrels, boiler, steam. 2.4 m below the house, with two staircases |

## Project structure and division of work
The project has no build step and no assets. It is about 1,500 lines of JavaScript in 17 modules inside `src/`.

| File | What it does | Owner |
|---|---|---|
| `index.html`, `style.css` | Page, HUD, menus, mini-map and debug panels | Nouran |
| `src/main.js` | Renderer, scene, camera, input, main loop | All |
| `src/config.js` | Levels, difficulty, speeds, second ghost, constants | All |
| `src/textures.js` | Procedural textures for each room | Hana |
| `src/world.js` | The house, rooms, stairs, furniture, main door | Hana |
| `src/items.js` | Models of keys, tools, batteries, relics, diary pages | Hana |
| `src/lights.js` | Flashlight with shadows, room lights, chandelier, per-room fog | Hana |
| `src/girl.js` | The playable girl: model, walk animation, third-person follow camera | Shared |
| `src/player.js` | Movement, collision, mouse look | Nouran |
| `src/interaction.js` | Pick up, open door, hide, read diary pages | Nouran |
| `src/game.js` | Levels, timer, battery, pause menu, story flow and endings, win / lose | Nouran |
| `src/ui.js`, `src/minimap.js` | HUD, menus, subtitles, mini-map | Nouran |
| `src/ghost.js` | The blue and red ghosts: model, Patrol / Chase / Catch, line of sight, voices | Afnan |
| `src/effects.js` | Neon flicker, faucet, portrait eyes, steam | Afnan |
| `src/audio.js` | Synthesized sound, ghost voices (lullaby and laugh) with distance and stereo pan | Afnan |
| `src/story.js` | The three stories: dialogue, diary pages, relics, endings | Shared |
| `src/debug.js` | Debug view and cheat jump | Afnan |

| Member | Main responsibilities |
|---|---|
| **Hana Abdelkader** | Procedural textures, the four-room house, props, wardrobes and the sunken basement with two staircases, 3D models of the items, ambient, point and spot lights, flashlight shadows and per-room fog |
| **Nouran Said** | First-person movement and AABB collision, picking up items, opening the door and hiding, levels, timer, battery, difficulty, pause menu and win / lose logic, HUD, menus and the mini-map |
| **Afnan Maher** | Ghost model and AI (patrol, chase, line of sight, hearing), ambient animation (neon, faucet, portrait eyes, steam), synthesized sound and ghost voices, debug view with live matrices |
| **Shared** | `main.js`, `config.js`, `story.js`, `girl.js`, README: renderer and main loop, level and difficulty data, the three stories, the third-person character, documentation and testing |

All members help with testing, the report, the demo video, and commit to this repository.

## Graphics techniques (where to find them)
| Technique | Where |
|---|---|
| Model transformations (translate, rotate, scale) | `world.js`, `items.js`, `ghost.js`, `girl.js` |
| Hierarchical modelling (hip, knee, foot groups) | `girl.js` |
| View transformation (first- and third-person camera) | `player.js` (`applyCamera`), `girl.js`, `main.js` |
| Perspective projection | `main.js` (`PerspectiveCamera`) |
| Lighting (ambient, point, spot) | `lights.js` |
| Phong shading and specular highlights | `world.js`, `items.js` |
| Shadow mapping (flashlight) | `lights.js`, `main.js` |
| Fog, different in each room | `lights.js` (`updateAtmosphere`), `config.js` (`ROOMS`) |
| Texture mapping | `textures.js`, `world.js` |
| Animation | `main.js`, `lights.js`, `effects.js`, `ghost.js`, `girl.js` |
| Collision (AABB boxes) | `player.js` (`blocked`) |
| Line of sight (Raycaster) and enemy AI | `ghost.js` |
| 3D sound (gain by distance, stereo pan) | `audio.js`, `ghost.js` |

## Gameplay systems
- **Ghost voices:** the blue ghost sings a lullaby and the red ghost laughs. Volume follows distance and the sound pans left or right toward the ghost, so you can tell where each one is.
- **Noise:** running is loud, walking is quiet. The ghosts hear you through walls. The mini-map shows your noise circle.
- **Flashlight battery:** drains over time, dims and flickers when low. Green batteries are placed around the house.
- **Stairs:** `groundY()` in `src/world.js` gives the floor height, so the camera follows the steps smoothly.
- **Third-person camera:** press V to see the girl. The camera is pulled closer when a wall is behind her.

## Requirements checklist
| Requirement | Where |
|---|---|
| Real-time 3D environment (about 60 FPS) | `src/world.js`, `src/main.js` |
| Dynamic user-controlled camera | `src/player.js`, `src/girl.js`, `src/main.js` |
| Light sources with Phong shading | `src/lights.js`, `src/items.js` |
| At least two textured objects | `src/textures.js`, `src/world.js` |
| At least three input types | Arrow keys, mouse look, E / C / F / V / M / P keys, on-screen buttons |
| Animated elements | `src/effects.js`, `src/girl.js`, `src/lights.js`, `src/main.js` |
| Clear objective | Collect the items, open the door, escape the ghosts |

## Assets
The project has no external asset files. Textures are drawn on a canvas (`src/textures.js`), sounds are synthesized with the Web Audio API (`src/audio.js`), and all 3D objects are built from Three.js primitives.

