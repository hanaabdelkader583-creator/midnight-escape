// ghost.js - The Phantom: model + AI state machine (PATROL / CHASE / CATCH) [REQ: Animation + AI]
// Owner: Member 3
import * as THREE from 'three';
import { LEVELS, WAYPOINTS, GHOST_START, GHOST_PATROL_SPEED, DIFFICULTY, GHOST2, GHOST2_MODE } from './config.js';
import { STORIES } from './story.js';
import { setSub } from './ui.js';
import { sfx } from './audio.js';
import { groundY } from './world.js';

// opts: { color, emissive, light, start, reverse, isSecond } - the first ghost is blue, the second one red
const VOICE_RANGE = 16, _dir = new THREE.Vector3(), ONE = { speed: 1, sight: 1, hear: 1 };
const say = (G, arr) => setSub(G.name + ': ' + arr[Math.floor(Math.random() * arr.length)], G.color);   // subtitle of what the ghost says

export function createGhost(scene, opts = {}) {
  const o = Object.assign({ color: 0x99ccff, emissive: 0x3366aa, light: 0x66aaff, start: GHOST_START, reverse: false, isSecond: false, voice: 'sing' }, opts);
  const group = new THREE.Group(); scene.add(group);
  const mat = new THREE.MeshPhongMaterial({ color: o.color, emissive: o.emissive, transparent: true, opacity: 0.6 }); // translucent + emissive
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), mat); body.scale.y = 1.4; body.position.y = 0.3;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.85, 0.9, 14, 1, true), mat); skirt.position.y = -0.5;
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const eL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat), eR = eL.clone();
  eL.position.set(-0.18, 0.5, 0.42); eR.position.set(0.18, 0.5, 0.42);
  group.add(body, skirt, eL, eR, new THREE.PointLight(o.light, 0.9, 7));
  const wps = o.reverse ? WAYPOINTS.slice().reverse() : WAYPOINTS;
  let i0 = wps.findIndex(w => w[0] === o.start[0] && w[1] === o.start[1]);          // first waypoint to walk to = the one after the start
  i0 = (i0 + 1) % wps.length;
  return { group, body, mode: 'PATROL', wpI: i0, wpStart: i0, wps, start: o.start, isSecond: o.isSecond, voice: o.voice, voiceT: 3, sayT: 0, active: true, chaseT: 0, wasChase: false, dist: 99, ray: new THREE.Raycaster() };
}

export function createGhost2(scene) {
  return createGhost(scene, { color: GHOST2.color, emissive: GHOST2.emissive, light: GHOST2.light, start: GHOST2.start, reverse: true, isSecond: true, voice: 'laugh' });
}

// Resets a ghost for a new level. The second ghost is only shown in the modes listed in GHOST2.modes.
export function resetGhost(g, diff) {
  g.active = !g.isSecond || GHOST2.modes.includes(diff);
  g.group.visible = g.active;
  g.group.position.set(g.start[0], 1.4, g.start[1]);
  g.wpI = g.wpStart; g.chaseT = 0; g.wasChase = false; g.mode = 'PATROL'; g.dist = 99; g.voiceT = 3 + Math.random() * 3;
}

// Floating / bobbing animation
export function animateGhost(g, t) {
  g.body.position.y = 0.3 + Math.sin(t * 2) * 0.1;
  g.group.position.y = groundY(g.group.position.x, g.group.position.z) + 1.4 + Math.sin(t * 1.5) * 0.15;   // follows the stairs
}

// Returns true if the ghost caught the player this frame
export function updateGhost(g, dt, ctx) {
  if (!g.active) { g.dist = 99; return false; }
  const L = LEVELS[ctx.game.lvl], D = DIFFICULTY[ctx.game.diff], p = ctx.camera.position, pos = g.group.position;
  const M = g.isSecond ? (GHOST2_MODE[ctx.game.diff] || GHOST2_MODE.hard) : ONE;     // the red ghost is weaker on Medium
  const dx = p.x - pos.x, dz = p.z - pos.z, d = Math.hypot(dx, dz);
  g.dist = d;

  // Voice: the blue ghost sings, the red one laughs. Louder when close, panned to the side it comes from.
  g.voiceT -= dt;
  if (g.voiceT <= 0 && d < VOICE_RANGE) {
    ctx.camera.getWorldDirection(_dir);
    const pan = Math.max(-1, Math.min(1, (dx * _dir.z - dz * _dir.x) / (d || 1)));       // dot(direction to ghost, camera right)
    sfx.voice(g.voice, 1 - d / VOICE_RANGE, pan);
    g.voiceT = (g.chaseT > 0 ? 4 : 8) + Math.random() * 4;
  }

  // Line of sight with a Raycaster: can the ghost see the player through the walls?
  let see = false;
  if (!ctx.player.hidden && d < L.sight * D.sight * M.sight) {
    g.ray.set(new THREE.Vector3(pos.x, pos.y, pos.z), new THREE.Vector3(dx, 0, dz).normalize());
    g.ray.far = d;
    see = g.ray.intersectObjects(ctx.world.walls).length === 0;
  }
  const heard = !ctx.player.hidden && d < ctx.player.noiseR * M.hear;     // noise mechanic: the ghost hears you through walls
  g.chaseT = (see || heard) ? 1 : g.chaseT - dt;
  g.mode = g.chaseT > 0 ? (see ? 'CHASE' : 'HEARD NOISE') : 'PATROL';                       // remembers the player for 1 second
  if (g.chaseT > 0 && !g.wasChase) sfx.whisper();           // whisper when it spots you
  const S = STORIES[ctx.game.diff], G = S && S.ghosts[g.isSecond ? 'red' : 'blue'];
  if (G) {                                                   // the ghost talks when it spots you and while it chases you
    g.sayT -= dt;
    if (g.chaseT > 0 && !g.wasChase) { say(G, G.spot); g.sayT = 6; }
    else if (g.chaseT > 0 && g.sayT <= 0) { say(G, G.chase); g.sayT = 6; }
  }
  g.wasChase = g.chaseT > 0;

  let tx, tz, speed;
  if (g.chaseT > 0) {                                       // CHASE
    tx = p.x; tz = p.z; speed = L.gs * D.ghost * M.speed;
  } else {                                                  // PATROL
    const w = g.wps[g.wpI]; tx = w[0]; tz = w[1]; speed = GHOST_PATROL_SPEED * D.patrol * M.speed;
    if (Math.hypot(tx - pos.x, tz - pos.z) < 0.3) g.wpI = (g.wpI + 1) % g.wps.length;
  }
  const mx = tx - pos.x, mz = tz - pos.z, ml = Math.hypot(mx, mz) || 1;
  pos.x += mx / ml * speed * dt; pos.z += mz / ml * speed * dt;   // translate toward the target
  g.group.rotation.y = Math.atan2(mx, mz);                        // rotate to face it

  return d < 0.7 && !ctx.player.hidden;                           // CATCH
}
