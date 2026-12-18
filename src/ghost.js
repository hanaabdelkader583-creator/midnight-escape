// ghost.js - The Phantom: model + AI state machine (PATROL / CHASE / CATCH) [REQ: Animation + AI]
// Owner: Member 3
import * as THREE from 'three';
import { LEVELS, WAYPOINTS, GHOST_START, GHOST_PATROL_SPEED, DIFFICULTY } from './config.js';
import { sfx } from './audio.js';
import { groundY } from './world.js';

export function createGhost(scene) {
  const group = new THREE.Group(); scene.add(group);
  const mat = new THREE.MeshPhongMaterial({ color: 0x99ccff, emissive: 0x3366aa, transparent: true, opacity: 0.6 }); // translucent + emissive
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), mat); body.scale.y = 1.4; body.position.y = 0.3;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.85, 0.9, 14, 1, true), mat); skirt.position.y = -0.5;
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const eL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat), eR = eL.clone();
  eL.position.set(-0.18, 0.5, 0.42); eR.position.set(0.18, 0.5, 0.42);
  group.add(body, skirt, eL, eR, new THREE.PointLight(0x66aaff, 0.9, 7));
  return { group, body, mode: 'PATROL', wpI: 1, chaseT: 0, wasChase: false, dist: 99, ray: new THREE.Raycaster() };
}

export function resetGhost(g) {
  g.group.position.set(GHOST_START[0], 1.4, GHOST_START[1]);
  g.wpI = 1; g.chaseT = 0; g.wasChase = false;
}

// Floating / bobbing animation
export function animateGhost(g, t) {
  g.body.position.y = 0.3 + Math.sin(t * 2) * 0.1;
  g.group.position.y = groundY(g.group.position.x, g.group.position.z) + 1.4 + Math.sin(t * 1.5) * 0.15;   // follows the stairs
}

// Returns true if the ghost caught the player this frame
export function updateGhost(g, dt, ctx) {
  const L = LEVELS[ctx.game.lvl], D = DIFFICULTY[ctx.game.diff], p = ctx.camera.position, pos = g.group.position;
  const dx = p.x - pos.x, dz = p.z - pos.z, d = Math.hypot(dx, dz);
  g.dist = d;

  // Line of sight with a Raycaster: can the ghost see the player through the walls?
  let see = false;
  if (!ctx.player.hidden && d < L.sight * D.sight) {
    g.ray.set(new THREE.Vector3(pos.x, pos.y, pos.z), new THREE.Vector3(dx, 0, dz).normalize());
    g.ray.far = d;
    see = g.ray.intersectObjects(ctx.world.walls).length === 0;
  }
  const heard = !ctx.player.hidden && d < ctx.player.noiseR;     // noise mechanic: the ghost hears you through walls
  g.chaseT = (see || heard) ? 1 : g.chaseT - dt;
  g.mode = g.chaseT > 0 ? (see ? 'CHASE' : 'HEARD NOISE') : 'PATROL';                       // remembers the player for 1 second
  if (g.chaseT > 0 && !g.wasChase) sfx.whisper();           // whisper when it spots you
  g.wasChase = g.chaseT > 0;

  let tx, tz, speed;
  if (g.chaseT > 0) {                                       // CHASE
    tx = p.x; tz = p.z; speed = L.gs * D.ghost;
  } else {                                                  // PATROL
    const w = WAYPOINTS[g.wpI]; tx = w[0]; tz = w[1]; speed = GHOST_PATROL_SPEED * D.patrol;
    if (Math.hypot(tx - pos.x, tz - pos.z) < 0.3) g.wpI = (g.wpI + 1) % WAYPOINTS.length;
  }
  const mx = tx - pos.x, mz = tz - pos.z, ml = Math.hypot(mx, mz) || 1;
  pos.x += mx / ml * speed * dt; pos.z += mz / ml * speed * dt;   // translate toward the target
  g.group.rotation.y = Math.atan2(mx, mz);                        // rotate to face it

  return d < 0.7 && !ctx.player.hidden;                           // CATCH
}
