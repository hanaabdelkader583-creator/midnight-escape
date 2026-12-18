// girl.js - the playable girl (third-person view): model built from primitives, walk animation, follow camera
// [REQ: 3D modelling + Transformations + Camera]
import * as THREE from 'three';
import { EYE } from './config.js';

const mat = c => new THREE.MeshPhongMaterial({ color: c, shininess: 25 });
const add = (parent, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };

export function createGirl(scene) {
  const g = new THREE.Group(), skin = mat(0xf0c8a0), hair = mat(0x3a2418), dress = mat(0xb02a3a), white = mat(0xf1ece2), shoe = mat(0x201820), dark = mat(0x111111);
  add(g, new THREE.CylinderGeometry(0.2, 0.38, 0.55, 18), dress, 0, 0.725, 0);        // skirt
  add(g, new THREE.CylinderGeometry(0.19, 0.2, 0.3, 16), dress, 0, 1.15, 0);          // torso
  add(g, new THREE.CylinderGeometry(0.21, 0.21, 0.05, 16), white, 0, 1.0, 0);         // belt line
  add(g, new THREE.SphereGeometry(0.18, 20, 16), skin, 0, 1.5, 0);                    // head
  const cap = add(g, new THREE.SphereGeometry(0.2, 20, 16), hair, 0, 1.54, 0.03); cap.scale.set(1, 0.95, 1.05);   // hair (back of the head)
  add(g, new THREE.SphereGeometry(0.09, 12, 10), hair, 0, 1.38, 0.2).scale.set(1, 1.8, 1);                        // ponytail
  add(g, new THREE.SphereGeometry(0.025, 8, 8), dark, -0.07, 1.52, -0.165);           // eyes (face looks toward -z)
  add(g, new THREE.SphereGeometry(0.025, 8, 8), dark, 0.07, 1.52, -0.165);
  const limb = (x, y, r, len, m, shoeY) => {                                          // pivot at the shoulder / hip, so rotation.x swings the limb
    const p = new THREE.Group(); p.position.set(x, y, 0);
    add(p, new THREE.CylinderGeometry(r, r, len, 10), m, 0, -len / 2, 0);
    if (shoeY) add(p, new THREE.BoxGeometry(0.13, 0.07, 0.22), shoe, 0, -len, -0.04);
    g.add(p); return p;
  };
  g.userData = { armL: limb(-0.25, 1.27, 0.045, 0.5, skin), armR: limb(0.25, 1.27, 0.045, 0.5, skin),
                 legL: limb(-0.09, 0.55, 0.06, 0.55, white, true), legR: limb(0.09, 0.55, 0.06, 0.55, white, true), ph: 0, amp: 0 };
  g.visible = false; scene.add(g);                                                    // no castShadow: the flashlight sits inside her head
  return g;
}

// Place her at the player's feet, face the walking direction and swing arms and legs while moving
export function updateGirl(g, pl, camera, t, dt, show) {
  g.visible = show; if (!show) return;
  const u = g.userData, p = camera.position;
  g.position.set(p.x, p.y - EYE, p.z); g.rotation.y = pl.yaw;
  const target = pl.moving ? (pl.running ? 0.95 : 0.6) : 0;
  u.amp += (target - u.amp) * Math.min(1, dt * 10);
  u.ph += dt * (pl.running ? 11 : 7) * (pl.moving ? 1 : 0.3);
  const s = Math.sin(u.ph) * u.amp;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * 0.85; u.armR.rotation.x = s * 0.85;
  if (!pl.moving) { u.armL.rotation.x = u.armR.rotation.x = Math.sin(t * 1.8) * 0.03; }     // idle breathing
}

// Follow camera behind her; a ray against the walls pulls it in so it never goes through a wall
export function placeThirdCam(cam, pl, camera, walls, ray) {
  const p = camera.position, head = new THREE.Vector3(p.x, p.y - EYE + 1.45, p.z);
  const pit = Math.max(-0.5, Math.min(0.6, pl.pitch)), D = 3.4;
  const want = new THREE.Vector3(head.x + Math.sin(pl.yaw) * D, head.y + 0.55 - Math.sin(pit) * D, head.z + Math.cos(pl.yaw) * D);
  const dir = want.clone().sub(head), dist = dir.length(); dir.normalize();
  ray.set(head, dir); ray.far = dist;
  const hit = ray.intersectObjects(walls, true)[0];
  const d = hit ? Math.max(0.7, hit.distance - 0.3) : dist;
  cam.position.copy(head).addScaledVector(dir, d);
  cam.lookAt(head.x - Math.sin(pl.yaw) * 1.2, head.y - 0.1, head.z - Math.cos(pl.yaw) * 1.2);
}
