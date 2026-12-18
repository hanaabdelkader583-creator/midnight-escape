// lights.js - flashlight (with shadows), one coloured light per room, chandelier, per-room fog [REQ: Lighting + Animation]
// Owner: Member 1
import * as THREE from 'three';
import { ROOMS, SHADOWS } from './config.js';
import { roomAt } from './world.js';

export function buildLights(scene, camera) {
  scene.add(new THREE.AmbientLight(0x606070, 0.9));
  // Room lights: living = warm, kitchen = neon (flickers), bedroom = dim orange lamp, basement = red emergency light
  const rl = {};
  [['living', -4, 2.2, -4, 0xff9955, 0.8], ['kitchen', 4, 2.2, -4, 0x66ffee, 0.9], ['bedroom', 4, 2.2, 4, 0xff7733, 0.45], ['basement', -4, 0.4, 4, 0xff2222, 0.9]]
    .forEach(([n, x, y, z, c, i]) => { const l = new THREE.PointLight(c, i, 9); l.position.set(x, y, z); l.userData.base = i; scene.add(l); rl[n] = l; });

  // Flashlight: SpotLight attached to the camera, with real-time shadow mapping
  const flash = new THREE.SpotLight(0xfff2cc, 1.8, 20, Math.PI / 6, 0.4, 1);
  flash.castShadow = SHADOWS; flash.shadow.mapSize.set(1024, 1024); flash.shadow.camera.near = 0.2; flash.shadow.camera.far = 20; flash.shadow.bias = -0.002;
  camera.add(flash, flash.target); flash.target.position.set(0, 0, -1);

  // Chandelier: swinging group with a flickering lamp
  const chand = new THREE.Group(); chand.position.set(0, 3, 0); scene.add(chand);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), new THREE.MeshPhongMaterial({ color: 0x222222 })); chain.position.y = -0.4;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), new THREE.MeshPhongMaterial({ color: 0xffcc77, emissive: 0xffaa44 })); bulb.position.y = -0.9;
  const lamp = new THREE.PointLight(0xffc880, 1.1, 16); lamp.position.y = -0.9;
  chand.add(chain, bulb, lamp);
  return { flash, chand, lamp, rl };
}

// near = 0..1 ghost closeness, flashLevel = 0..1 flashlight strength (battery), neonOn = kitchen neon state
export function updateLights(L, t, near, flashLevel, neonOn) {
  L.chand.rotation.z = Math.sin(t * 1.4) * 0.15;
  L.chand.rotation.x = Math.cos(t * 1.1) * 0.08;
  L.lamp.intensity = near > 0.3 && Math.random() < near * 0.5 ? 0.1 : 1.1 * (0.85 + Math.random() * 0.15);
  L.rl.kitchen.intensity = neonOn ? L.rl.kitchen.userData.base : 0.1;
  L.flash.intensity = 1.8 * flashLevel;
}

// Fog density and colour change smoothly depending on the room the player is in
const tmpColor = new THREE.Color();
export function updateAtmosphere(scene, camera, dt) {
  const r = ROOMS[roomAt(camera.position.x, camera.position.z)] || ROOMS.living, k = Math.min(1, dt * 2);
  scene.fog.density += (r.fog - scene.fog.density) * k;
  scene.fog.color.lerp(tmpColor.setHex(r.col), k);
  scene.background.copy(scene.fog.color);
}
