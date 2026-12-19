// girl.js - the playable girl (third-person view): detailed model built from primitives, walk animation, follow camera
// [REQ: 3D modelling + Transformations + Camera]
import * as THREE from 'three';
import { EYE } from './config.js';

const mat = (c, sh = 12, extra = {}) => new THREE.MeshPhongMaterial(Object.assign({ color: c, shininess: sh, specular: 0x222222 }, extra));
const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
const grp = (parent, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };
const V = (x, y) => new THREE.Vector2(x, y);

// Proportions of a real girl: about 1.68 units tall (about 7.5 heads), eyes at 1.6
export function createGirl(scene) {
  const g = new THREE.Group();
  const skin = mat(0xe6b995, 8), hairM = mat(0x2b1a12, 45, { side: THREE.DoubleSide }), dress = mat(0x8e1f2e, 6, { side: THREE.DoubleSide }),
        white = mat(0xeee8de, 10), shoe = mat(0x15101a, 70), dark = mat(0x1a0f0a, 60), eyeW = mat(0xffffff, 90), lip = mat(0xb5555a, 30), belt = mat(0x1a1214, 40);
  const u = { ph: 0, th: 0, v: 0, lx: NaN, lz: NaN };

  // ---- Legs: hip -> thigh -> knee -> shin (white knee sock) -> ankle -> black shoe ----
  const leg = x => {
    const hip = grp(g, x, 0.93, 0);
    add(hip, new THREE.CylinderGeometry(0.062, 0.048, 0.46, 14), skin, 0, -0.23, 0);
    const knee = grp(hip, 0, -0.46, 0);
    add(knee, new THREE.SphereGeometry(0.047, 12, 10), skin, 0, 0, 0);
    add(knee, new THREE.CylinderGeometry(0.046, 0.033, 0.42, 14), skin, 0, -0.21, 0);
    add(knee, new THREE.CylinderGeometry(0.05, 0.038, 0.3, 14), white, 0, -0.27, 0);          // sock
    const foot = grp(knee, 0, -0.42, 0);
    add(foot, new THREE.SphereGeometry(0.05, 14, 10), shoe, 0, -0.012, -0.045).scale.set(1, 0.72, 2.2);   // shoe
    return { hip, knee, foot };
  };
  const L = leg(-0.08), R = leg(0.08);

  // ---- Body (twists a little when she walks) ----
  const body = grp(g, 0, 0, 0);
  const dressGeo = new THREE.LatheGeometry([V(0.07, 1.41), V(0.13, 1.385), V(0.15, 1.33), V(0.135, 1.22), V(0.108, 1.11), V(0.13, 1.05), V(0.19, 0.9), V(0.25, 0.72), V(0.285, 0.6)], 28);
  const dr = add(body, dressGeo, dress, 0, 0, 0); dr.scale.z = 0.8;                         // bodice + A-line skirt, a little flatter front to back
  const hem = add(body, new THREE.TorusGeometry(0.285, 0.006, 6, 32), white, 0, 0.6, 0); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.8;
  const bl = add(body, new THREE.TorusGeometry(0.113, 0.01, 6, 24), belt, 0, 1.095, 0); bl.rotation.x = Math.PI / 2; bl.scale.y = 0.8;
  add(body, new THREE.CylinderGeometry(0.034, 0.038, 0.1, 12), skin, 0, 1.43, 0);          // neck
  const col = add(body, new THREE.TorusGeometry(0.075, 0.011, 6, 20), white, 0, 1.395, 0); col.rotation.x = Math.PI / 2; col.scale.y = 0.85;   // white collar

  // ---- Arms: shoulder -> short sleeve -> upper arm -> elbow -> forearm -> hand ----
  const arm = (x, side) => {
    const sh = grp(body, x, 1.35, 0); sh.rotation.z = side * 0.07;
    add(sh, new THREE.SphereGeometry(0.043, 12, 10), dress, 0, 0, 0);
    add(sh, new THREE.CylinderGeometry(0.034, 0.029, 0.27, 12), skin, 0, -0.135, 0);
    add(sh, new THREE.CylinderGeometry(0.043, 0.04, 0.12, 12), dress, 0, -0.06, 0);        // sleeve
    const el = grp(sh, 0, -0.27, 0);
    add(el, new THREE.SphereGeometry(0.029, 10, 8), skin, 0, 0, 0);
    add(el, new THREE.CylinderGeometry(0.028, 0.021, 0.25, 12), skin, 0, -0.125, 0);
    add(el, new THREE.SphereGeometry(0.026, 10, 8), skin, 0, -0.275, 0).scale.set(1, 1.35, 0.7);   // hand
    return { sh, el };
  };
  const AL = arm(-0.172, -1), AR = arm(0.172, 1);

  // ---- Head (looks up / down with the mouse) ----
  const head = grp(body, 0, 1.44, 0), hy = 0.12;                                           // head centre is 0.12 above the neck pivot
  add(head, new THREE.SphereGeometry(1, 28, 20), skin, 0, hy, 0).scale.set(0.092, 0.112, 0.1);
  add(head, new THREE.SphereGeometry(0.04, 10, 8), skin, 0, hy - 0.092, -0.035).scale.set(1.3, 0.8, 1);           // chin / jaw
  for (const s of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.017, 8, 8), skin, s * 0.092, hy - 0.01, 0.005).scale.set(0.5, 1.1, 0.8);  // ears
    const sc = add(head, new THREE.SphereGeometry(0.0165, 12, 10), eyeW, s * 0.038, hy + 0.01, -0.087); sc.scale.set(1.15, 0.8, 0.55);   // eye white
    add(head, new THREE.SphereGeometry(0.0095, 10, 8), mat(0x3b2a1e, 80), s * 0.038, hy + 0.01, -0.0955).scale.set(1, 1, 0.5);          // iris
    add(head, new THREE.SphereGeometry(0.0048, 8, 6), dark, s * 0.038, hy + 0.01, -0.0985);                                        // pupil
    const br = add(head, new THREE.BoxGeometry(0.032, 0.0045, 0.006), hairM, s * 0.04, hy + 0.036, -0.09); br.rotation.z = s * -0.18;   // eyebrow
  }
  add(head, new THREE.SphereGeometry(0.012, 8, 8), skin, 0, hy - 0.016, -0.1).scale.set(0.9, 1.1, 1);            // nose
  add(head, new THREE.SphereGeometry(0.018, 10, 8), lip, 0, hy - 0.048, -0.092).scale.set(1.2, 0.32, 0.5);       // lips
  // hair: cap over the top and back, side locks, a fringe, and long hair that sways
  add(head, new THREE.SphereGeometry(1, 28, 16, -0.6, Math.PI + 1.2, 0, 1.95), hairM, 0, hy + 0.004, 0.006).scale.set(0.102, 0.12, 0.108);
  add(head, new THREE.SphereGeometry(1, 20, 10, Math.PI + 0.55, Math.PI - 1.1, 0, 0.95), hairM, 0, hy + 0.006, -0.004).scale.set(0.104, 0.12, 0.11);   // fringe
  const hair = grp(head, 0, 0.04, 0.05);
  add(hair, new THREE.CylinderGeometry(0.085, 0.06, 0.4, 16), hairM, 0, -0.2, 0.01).scale.set(1, 1, 0.62);     // long hair down the back
  add(hair, new THREE.SphereGeometry(0.06, 12, 8), hairM, 0, -0.4, 0.01).scale.set(1, 0.7, 0.55);

  g.userData = Object.assign(u, { legL: L.hip, legR: R.hip, kneeL: L.knee, kneeR: R.knee, footL: L.foot, footR: R.foot,
                                  armL: AL.sh, armR: AR.sh, elbowL: AL.el, elbowR: AR.el, body, head, hair, dress: dr });
  g.visible = false; scene.add(g);                                                       // no castShadow: the flashlight sits inside her head
  return g;
}

// Place her at the player's feet, face the walking direction and animate a natural walk / run
export function updateGirl(g, pl, camera, t, dt, show) {
  g.visible = show; if (!show) { g.userData.lx = NaN; return; }
  const u = g.userData, p = camera.position;
  g.position.set(p.x, p.y - EYE, p.z); g.rotation.y = pl.yaw;
  // Animation speed follows her REAL ground speed, so her feet do not slide: the planted foot moves back at the same speed she moves forward.
  let v = Math.hypot(p.x - u.lx, p.z - u.lz) / Math.max(dt, 1e-3); u.lx = p.x; u.lz = p.z;
  if (!(v < 14)) v = 0;                                              // first frame or a jump (teleport): ignore
  u.v += (v - u.v) * Math.min(1, dt * 14);
  const th = u.v > 0.25 ? Math.min(0.95, 0.18 + 0.12 * u.v) : 0;     // hip swing angle grows with speed
  u.th += (th - u.th) * Math.min(1, dt * 10);
  const LEG = 0.88, rate = u.th > 0.05 ? Math.min(22, u.v / (0.637 * LEG * u.th)) : 2;   // phase speed (rad/s) from speed = 0.637 * legLength * swing * rate
  u.ph += dt * rate;
  const A = u.th / 0.95, s = Math.sin(u.ph), c = Math.cos(u.ph), s2 = Math.sin(u.ph + Math.PI), c2 = Math.cos(u.ph + Math.PI);
  const hipSwing = u.th, run = Math.max(0, Math.min(1, (u.v - 4.8) / 1.6));
  u.legL.rotation.x = s * hipSwing;  u.legR.rotation.x = s2 * hipSwing;                                    // thighs swing
  u.kneeL.rotation.x = -Math.max(0, c) * (0.75 + 0.5 * run) * A;  u.kneeR.rotation.x = -Math.max(0, c2) * (0.75 + 0.5 * run) * A;   // knees bend while the leg swings forward
  u.footL.rotation.x = Math.max(0, c) * 0.25 * A;  u.footR.rotation.x = Math.max(0, c2) * 0.25 * A;
  u.armL.rotation.x = s2 * 0.55 * A;  u.armR.rotation.x = s * 0.55 * A;                                    // arms swing against the legs
  u.elbowL.rotation.x = -(0.12 + A * (0.25 + 0.55 * run) * (0.5 + 0.5 * s2));  u.elbowR.rotation.x = -(0.12 + A * (0.25 + 0.55 * run) * (0.5 + 0.5 * s));
  u.body.rotation.y = s * 0.09 * A;                                                                        // shoulders / hips twist
  u.body.rotation.x = -0.07 * run * A;                                                                     // lean forward when running
  u.body.position.y = Math.abs(Math.cos(u.ph)) * 0.02 * A * (1 + run);                                     // small up and down bounce
  u.head.rotation.x = Math.max(-0.35, Math.min(0.45, pl.pitch * 0.6)); u.head.rotation.y = -u.body.rotation.y * 0.8;
  u.hair.rotation.x = 0.04 + A * 0.12 * (0.5 + 0.5 * Math.sin(u.ph * 2 + 1)) + Math.sin(t * 1.5) * 0.015;  // hair swings behind her
  u.dress.scale.set(1 + Math.abs(s) * 0.03 * A, 1, 0.8 + Math.abs(s) * 0.03 * A);                          // skirt flutters
  if (u.v < 0.25) { const b = Math.sin(t * 1.8) * 0.012; u.armL.rotation.x = u.armR.rotation.x = b; u.body.position.y = b * 0.5; }   // idle breathing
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
