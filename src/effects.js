// effects.js - ambient animations: flickering kitchen neon, dripping faucet, portraits with following eyes, rising steam
// Owner: Member 3
import * as THREE from 'three';
import { makeTex } from './textures.js';
import { sfx } from './audio.js';
import { PIT } from './world.js';

const FAUCET = [2.2, -7.5], VENT = [-5.2, 6.9];

export function buildEffects(scene) {
  const E = { eyes: [], drop: null, steam: [], neon: null, neonOn: true, lastDrip: -1 };
  const metal = new THREE.MeshPhongMaterial({ color: 0xcccccc, shininess: 100, specular: 0xffffff });
  // Kitchen neon tube
  E.neon = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0x99fff0 }));
  E.neon.position.set(4, 2.6, -7.78); scene.add(E.neon);
  // Faucet and water drop
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), metal); pipe.position.set(FAUCET[0], 1.15, FAUCET[1]);
  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.25), metal); spout.position.set(FAUCET[0], 1.3, FAUCET[1] + 0.1);
  E.drop = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0x88ddff }));
  scene.add(pipe, spout, E.drop);
  // Two portraits in the living room; their eyes follow the player
  const paint = makeTex(g => {
    g.fillStyle = '#2a1d12'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#b99a76'; g.beginPath(); g.ellipse(64, 62, 28, 38, 0, 0, 7); g.fill();
    g.fillStyle = '#1a1008'; g.fillRect(34, 18, 60, 22); g.fillStyle = '#5a1818'; g.fillRect(52, 86, 24, 4);
  });
  [-6.4, -2.4].forEach(x => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1, 1.3, 0.06), new THREE.MeshPhongMaterial({ color: 0x3a2410, shininess: 50 })); frame.position.set(x, 1.9, -7.82);
    const canvas = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.14), new THREE.MeshPhongMaterial({ map: paint })); canvas.position.set(x, 1.9, -7.785);
    scene.add(frame, canvas);
    [-0.13, 0.13].forEach(dx => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x333333 }));
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      eye.position.set(x + dx, 2.0, -7.76); pupil.position.set(x + dx, 2.0, -7.71);
      scene.add(eye, pupil); E.eyes.push({ pupil, x: x + dx, y: 2.0 });
    });
  });
  // Steam vent in the basement
  const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 10), metal); vent.position.set(VENT[0], PIT + 0.15, VENT[1]); scene.add(vent);
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xcccccc, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(m); E.steam.push(m);
  }
  return E;
}

export function updateEffects(E, t, ctx) {
  const p = ctx.camera.position, clamp = v => Math.max(-1, Math.min(1, v));
  E.neonOn = !(Math.sin(t * 23) > 0.92 || Math.sin(t * 7.3) > 0.985);          // irregular neon flicker
  E.neon.visible = E.neonOn;
  const cyc = t / 1.3, ph = cyc % 1, k = Math.floor(cyc);                       // dripping faucet
  E.drop.visible = ph < 0.4;
  if (ph < 0.4) E.drop.position.set(FAUCET[0], 1.28 - 0.32 * (ph / 0.4) ** 2, FAUCET[1] + 0.2);
  else if (E.lastDrip !== k) { E.lastDrip = k; if (Math.hypot(p.x - FAUCET[0], p.z - FAUCET[1]) < 7) sfx.drip(); }
  E.eyes.forEach(e => { e.pupil.position.x = e.x + clamp((p.x - e.x) / 6) * 0.03; e.pupil.position.y = e.y + clamp((p.y - e.y) / 4) * 0.02; });   // eyes follow the player
  E.steam.forEach((m, i) => {                                                   // rising, growing, fading steam
    const u = (t * 0.35 + i / E.steam.length) % 1;
    m.position.set(VENT[0] + Math.sin(t + i * 2) * 0.15, PIT + 0.3 + u * 2.7, VENT[1] + Math.cos(t * 0.8 + i) * 0.15);
    m.scale.setScalar(0.5 + u * 1.6); m.material.opacity = 0.3 * (1 - u) * Math.min(1, u * 8);
  });
}
