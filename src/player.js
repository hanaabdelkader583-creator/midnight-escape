// player.js - first-person camera movement, mouse look, wall collision [REQ: Camera + Interaction + Transformations]
// Owner: Member 2
import * as THREE from 'three';
import { PLAYER_RADIUS, WALK, RUN, EYE, NOISE } from './config.js';
import { sfx } from './audio.js';
import { groundY } from './world.js';

export function createPlayer(camera) {
  return { camera, yaw: 0, pitch: 0, hidden: false, outPos: new THREE.Vector3(), stepT: 0, drag: false, flashOn: true, noiseR: 0, noiseMul: 1, view: 'first', pitchV: 0, moving: false, running: false };
}

// AABB collision: is the point (x, z) inside any wall box (expanded by the player's radius)?
export function blocked(boxes, x, z) {
  const R = PLAYER_RADIUS;
  return boxes.some(b => x > b.min.x - R && x < b.max.x + R && z > b.min.z - R && z < b.max.z + R);
}

// Optional mouse look (click to lock the pointer, or drag)
export function setupMouse(player, canvas, isPlaying) {
  canvas.addEventListener('mousedown', () => {
    player.drag = true;
    if (isPlaying()) { try { canvas.requestPointerLock(); } catch (_) {} }
  });
  addEventListener('mouseup', () => { player.drag = false; });
  addEventListener('mousemove', e => {
    if (!isPlaying() || !(document.pointerLockElement || player.drag)) return;
    player.yaw -= e.movementX * 0.0025;
    player.pitch = Math.max(-1.3, Math.min(1.3, player.pitch - e.movementY * 0.0025));
  });
}

// Arrow keys: Left/Right turn (rotation), Up/Down move (translation). Shift = run.
// The eye height follows the ground (stairs!) and is smoothed so steps feel like a slope.
export function updatePlayer(pl, dt, t, down, boxes) {
  const p = pl.camera.position;
  if (down.ArrowLeft) pl.yaw += 2 * dt;
  if (down.ArrowRight) pl.yaw -= 2 * dt;
  const f = (down.ArrowUp ? 1 : 0) - (down.ArrowDown ? 1 : 0);
  let moving = false;
  pl.noiseR = 0; pl.moving = false; pl.running = false;
  if (f && !pl.hidden) {
    const run = down.ShiftLeft || down.ShiftRight, sp = run ? RUN : WALK;
    const nx = p.x - Math.sin(pl.yaw) * f * sp * dt, nz = p.z - Math.cos(pl.yaw) * f * sp * dt;
    if (!blocked(boxes, nx, p.z)) p.x = nx;           // move each axis separately so you slide along walls
    if (!blocked(boxes, p.x, nz)) p.z = nz;
    moving = true; pl.moving = true; pl.running = !!run; pl.noiseR = (run ? NOISE.run : NOISE.walk) * pl.noiseMul;   // running is loud, walking is quiet
    pl.stepT -= dt;
    if (pl.stepT <= 0) { sfx.step(); pl.stepT = run ? 0.25 : 0.3; }
  }
  // While hiding, Up / Down arrows move the eyes up and down smoothly (eased, with limits) to peek through the wardrobe
  if (pl.hidden) {
    pl.pitchV += (f * 1.1 - pl.pitchV) * Math.min(1, dt * 8);
    pl.pitch = Math.max(-0.8, Math.min(0.8, pl.pitch + pl.pitchV * dt));
  } else pl.pitchV = 0;
  if (!pl.hidden) {
    const target = EYE + groundY(p.x, p.z) + (moving ? Math.sin(t * 10) * 0.04 : 0);   // head bob
    p.y += (target - p.y) * Math.min(1, dt * 14);
  }
}

// Apply the player's yaw/pitch to the camera (the "view" transformation)
export function applyCamera(pl) {
  pl.camera.rotation.y = pl.yaw;
  pl.camera.rotation.x = pl.pitch;
}
