// main.js - entry point: renderer, scene, camera, input, main loop
// [REQ: Render pipeline + Projection + Real-time rendering]
import * as THREE from 'three';
import { SHADOWS } from './config.js';
import { buildWorld } from './world.js';
import { buildLights, updateLights, updateAtmosphere } from './lights.js';
import { buildEffects, updateEffects } from './effects.js';
import { createGhost, createGhost2, animateGhost } from './ghost.js';
import { createGirl, updateGirl, placeThirdCam } from './girl.js';
import { createPlayer, setupMouse, applyCamera } from './player.js';
import { interact, toggleHide } from './interaction.js';
import { game, loadLevel, updatePlay, onStartClick, pauseGame, cheatJump, setDifficulty, goHome, restartLevel } from './game.js';
import { onButton, onDifficulty, onExtra, setViewLabel } from './ui.js';
import { drawMap } from './minimap.js';
import { updateDebug } from './debug.js';

// --- Renderer (with shadow mapping), scene, camera ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = SHADOWS; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050508);
scene.fog = new THREE.FogExp2(0x050508, 0.04);                                    // [REQ: Lighting - fog] (changes per room)
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 60); // perspective projection
camera.rotation.order = 'YXZ';
scene.add(camera);
const viewCam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 60);   // third-person camera that follows the girl
const ray = new THREE.Raycaster();
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  viewCam.aspect = innerWidth / innerHeight; viewCam.updateProjectionMatrix();
});

// --- Everything lives in one "context" object passed to the other modules ---
const ctx = {
  scene, camera, renderer, game,
  world: buildWorld(scene),
  lights: buildLights(scene, camera),
  effects: buildEffects(scene),
  ghost: createGhost(scene),
  ghost2: createGhost2(scene),
  girl: createGirl(scene),
  player: createPlayer(camera),
  down: {}, debug: false, showMap: true
};

// --- Pause and camera view ---
function togglePause() { if (game.state === 'play') pauseGame(); else if (game.state === 'paused') onStartClick(ctx); }
function toggleView() { ctx.player.view = ctx.player.view === 'third' ? 'first' : 'third'; setViewLabel(ctx.player.view); }

// --- Input ---
addEventListener('keydown', e => {
  if (e.code.startsWith('Arrow')) e.preventDefault();
  ctx.down[e.code] = true;
  if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(); return; }          // Esc or P: pause / resume
  if (e.code === 'KeyV') { toggleView(); return; }                                  // V: first person <-> the girl
  if (e.code === 'KeyM') ctx.showMap = !ctx.showMap;
  if (e.code === 'KeyG') ctx.debug = !ctx.debug;
  if (game.state !== 'play') {                                    // menu / pause / win / game-over: Enter or Space = button
    const pick = { Digit1: 'easy', Digit2: 'medium', Digit3: 'hard' }[e.code];     // 1 / 2 / 3 = difficulty (on the menu)
    if (pick && game.action === 'start') setDifficulty(pick);
    if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); onStartClick(ctx); }
    return;
  }
  if (e.code === 'KeyE' && !ctx.player.hidden) interact(ctx);
  if (e.code === 'KeyC') toggleHide(ctx);
  if (e.code === 'KeyF') ctx.player.flashOn = !ctx.player.flashOn;
  if (e.code === 'KeyJ' && ctx.debug) cheatJump(ctx);
});
addEventListener('keyup', e => { ctx.down[e.code] = false; });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) pauseGame(); });   // Esc while the mouse is locked
setupMouse(ctx.player, renderer.domElement, () => game.state === 'play');
onButton(() => onStartClick(ctx));
onExtra(() => restartLevel(ctx), () => goHome(ctx), togglePause, toggleView);
addEventListener('blur', () => pauseGame());                       // switching tab / window pauses automatically
setViewLabel('first');
onDifficulty(d => { if (game.action === 'start') setDifficulty(d); });

// --- Main loop ---
const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;

  game.items.forEach((k, i) => { k.rotation.y = t * 2; k.position.y = k.userData.baseY + Math.sin(t * 2 + i) * 0.12; }); // rotating, floating items
  if (game.doorOpen) ctx.world.door.position.y = Math.min(4.5, ctx.world.door.position.y + dt * 1.5);                    // door slides open
  animateGhost(ctx.ghost, t); animateGhost(ctx.ghost2, t);
  if (game.state === 'menu') ctx.player.yaw += dt * 0.15;

  const near = game.state === 'play' ? updatePlay(ctx, dt, t) : 0;
  updateEffects(ctx.effects, t, ctx);
  const b = game.battery, flashLevel = ctx.player.flashOn && b > 0 ? Math.min(1, b / 25) * (b < 15 ? 0.4 + Math.random() * 0.6 : 1) : 0;   // weak battery = dim, flickering light
  updateLights(ctx.lights, t, near, flashLevel, ctx.effects.neonOn);
  updateAtmosphere(scene, camera, dt);
  applyCamera(ctx.player);
  const third = ctx.player.view === 'third' && game.state !== 'menu' && !ctx.player.hidden;   // hiding in a wardrobe always uses the first-person view
  updateGirl(ctx.girl, ctx.player, camera, t, dt, third);
  if (third) placeThirdCam(viewCam, ctx.player, camera, ctx.world.walls, ray);
  renderer.render(scene, third ? viewCam : camera);
  drawMap(ctx, ctx.showMap && game.state !== 'menu');
  updateDebug(ctx, dt, ctx.debug);
}

loadLevel(ctx, 0);
loop();
