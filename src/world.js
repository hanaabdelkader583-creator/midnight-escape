// world.js - the house: 4 different rooms, a sunken basement with 2 staircases, props, main door
// [REQ: 3D world + Transformations + Texture mapping]  Owner: Member 1
import * as THREE from 'three';
import { T } from './textures.js';
import { DOOR } from './config.js';

export const PIT = -2.4;   // height of the basement floor

// Height of the ground at (x, z): flat floor, the sunken basement (SW room), and two staircases of 8 steps.
export function groundY(x, z) {
  if (z > 3 && z < 5 && x <= 0 && x >= -3) return -0.3 * Math.min(8, Math.floor(-x / 3 * 8));   // east stairs (down toward -x)
  if (x > -5 && x < -3 && z >= 0 && z <= 3) return -0.3 * Math.min(8, Math.floor(z / 3 * 8));   // north stairs (down toward +z)
  return (x < 0 && z > 0) ? PIT : 0;
}

// Which room is at this point? (the house is 16 x 16, split in 4)
export const roomAt = (x, z) => (x < -8 || x > 8 || z < -8 || z > 8) ? 'out' : (x < 0 ? (z < 0 ? 'living' : 'basement') : (z < 0 ? 'kitchen' : 'bedroom'));
const WALLTEX = { living: T.wallLiving, kitchen: T.wallKitchen, bedroom: T.wallBedroom, basement: T.wallBasement };
const wallCache = {};
function wallMat(room, len, h) {                       // each room has its own wall material; texture tiling follows the wall size
  const key = room + Math.round(len * 2) + 'h' + Math.round(h);
  if (!wallCache[key]) {
    if (room === 'out') wallCache[key] = new THREE.MeshPhongMaterial({ color: 0x2a2622 });
    else { const t = WALLTEX[room].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, len / 2), Math.max(1, h / 2));
      wallCache[key] = new THREE.MeshPhongMaterial({ map: t, specular: 0x111111, shininess: 5 }); }
  }
  return wallCache[key];
}

export function buildWorld(scene) {
  const walls = [], boxes = [], spots = [];            // walls = for ghost raycasting, boxes = collision, spots = hiding places
  const M = (c, o = {}) => new THREE.MeshPhongMaterial(Object.assign({ color: c, shininess: 20 }, o));
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const woodMat = M(0x4a2a14, { specular: 0x664422, shininess: 60 });
  const crateMat = new THREE.MeshPhongMaterial({ map: T.crate, specular: 0x333333, shininess: 30 });

  function prop(geo, mat, x, y, z, solid = true) {     // place any object (translate); solid ones block the player
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); m.castShadow = m.receiveShadow = true;
    if (solid) { walls.push(m); boxes.push(new THREE.Box3().setFromObject(m)); }
    return m;
  }
  function wallBox(x, z, w, d, o = {}) {               // wall with a different material on each side (= each room)
    const { y = 1.5, h = 3, solid = true } = o, len = Math.max(w, d);
    const f = (dx, dz) => wallMat(roomAt(x + dx, z + dz), len, h), dark = wallMat('out', 1, 1);
    const m = new THREE.Mesh(bx(w, h, d), [f(w / 2 + .3, 0), f(-w / 2 - .3, 0), dark, dark, f(0, d / 2 + .3), f(0, -d / 2 - .3)]);
    m.position.set(x, y, z); scene.add(m); walls.push(m); m.castShadow = m.receiveShadow = true;
    if (solid) boxes.push(new THREE.Box3().setFromObject(m));
    return m;
  }

  // Floors: one texture per room. The basement floor is lower.
  [[T.wood, -4, 0, -4], [T.tile, 4, 0, -4], [T.carpet, 4, 0, 4], [T.concrete, -4, PIT, 4]].forEach(([tex, x, y, z]) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshPhongMaterial({ map: tex, specular: 0x222222, shininess: 20 }));
    f.rotation.x = -Math.PI / 2; f.position.set(x, y, z); scene.add(f); f.receiveShadow = true;                  // rotate + translate
  });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), M(0x2a2622)); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3; scene.add(ceil);

  // Outer walls (the south wall has a gap for the main door)
  wallBox(-4, -8, 8, .3); wallBox(4, -8, 8, .3); wallBox(-8, -4, .3, 8); wallBox(-8, 4, .3, 8);
  wallBox(8, -4, .3, 8); wallBox(8, 4, .3, 8); wallBox(-4, 8, 8, .3); wallBox(.5, 8, 1, .3); wallBox(5.5, 8, 5, .3);
  // Inner walls with doorways
  [[0, -6.5, .3, 3], [0, -1.5, .3, 3], [0, 1.5, .3, 3], [0, 6.5, .3, 3], [-6.5, 0, 3, .3], [-1.5, 0, 3, .3], [1.5, 0, 3, .3], [6.5, 0, 3, .3]].forEach(a => wallBox(...a));
  // Basement walls continue down below the floor level
  const low = { y: -1.2, h: 2.4, solid: false };
  [[-8, 4, .3, 8], [-4, 8, 8, .3], [-6.5, 0, 3, .3], [-1.5, 0, 3, .3], [0, 1.5, .3, 3], [0, 6.5, .3, 3]].forEach(([x, z, w, d]) => wallBox(x, z, w, d, low));

  // Staircases: 8 steps each, plus side walls (the player's height follows groundY)
  const stairMat = M(0x6a5a48, { shininess: 10 });
  for (let k = 0; k < 8; k++) {
    const h = 2.4 - 0.3 * k, yc = PIT + h / 2, dd = 3 / 8;
    prop(bx(dd, h, 2), stairMat, -3 * (k + .5) / 8, yc, 4, false);       // east stairs
    prop(bx(2, h, dd), stairMat, -4, yc, 3 * (k + .5) / 8, false);       // north stairs
  }
  const sw = { y: .3, h: 5.4 };
  wallBox(-1.5, 3, 3, .15, sw); wallBox(-1.5, 5, 3, .15, sw); wallBox(-5, 1.5, .15, 3, sw); wallBox(-3, 1.5, .15, 3, sw);

  // ---------- LIVING ROOM (red wallpaper, wood floor) ----------
  prop(bx(4, .02, 3), M(0x7a1f2b), -4, .012, -5.2, false);                // rug
  prop(bx(2.2, .5, .9), M(0x3d5a80), -3, .25, -7.3);                      // sofa
  prop(bx(2.2, .9, .25), M(0x35507a), -3, .7, -7.7, false);
  prop(bx(1.2, .45, .7), M(0x5a3a20, { specular: 0x442200, shininess: 60 }), -3.2, .225, -5.4);   // coffee table
  prop(bx(.4, 2.2, 1.6), M(0x3a2410), -7.6, 1.1, -5.5);                  // bookshelf
  // ---------- KITCHEN (green tiles, checkered floor) ----------
  prop(bx(5, .9, .7), M(0xdddddd, { shininess: 60 }), 3.5, .45, -7.5);    // counter
  prop(bx(5.1, .06, .8), M(0x222222, { shininess: 90, specular: 0xffffff }), 3.5, .93, -7.5, false);
  prop(bx(.9, 2, .8), M(0xf0f0f0, { shininess: 80, specular: 0xffffff }), 7.4, 1, -7.3);          // fridge
  prop(bx(.9, .9, .8), M(0x222222, { shininess: 70 }), 7.4, .45, -5);                             // stove
  prop(bx(1.6, .8, 1), M(0x8a6a3a), 4.5, .4, -3.2);                                               // table
  [[3.3, -3.2], [5.7, -3.2]].forEach(([x, z]) => prop(new THREE.CylinderGeometry(.25, .25, .5, 12), M(0xaa3322), x, .25, z));   // stools
  // ---------- BEDROOM (blue wallpaper, purple carpet) ----------
  prop(bx(3, .02, 2.2), M(0x3a1018), 3, .012, 3.2, false);               // rug
  prop(bx(2, .5, 2.8), M(0x5a3a2a), 4.5, .25, 6.5);                       // bed
  prop(bx(2, .12, 1.9), M(0x8a2b3b), 4.5, .56, 6, false);                 // blanket
  prop(bx(.8, .15, .4), M(0xffffff), 4.5, .62, 7.5, false);               // pillow
  prop(bx(2, 1, .15), M(0x3a2410), 4.5, .75, 7.9);                        // headboard
  prop(bx(.6, .6, .6), M(0x5a3a20), 6.3, .3, 7.4);                        // nightstand
  // ---------- BASEMENT (bricks, concrete, 2.4 m below the house) ----------
  [[-7.3, 1.3], [-6.5, .9], [-7.3, 5.2]].forEach(([x, z]) => prop(new THREE.CylinderGeometry(.38, .38, 1, 14), M(0x5a4a2a, { shininess: 10 }), x, PIT + .5, z));  // barrels
  prop(new THREE.CylinderGeometry(.7, .7, 2.2, 16), M(0x333a3d, { shininess: 60, specular: 0x888888 }), -3.2, PIT + 1.1, 7);   // boiler
  prop(bx(1, 1, 1), crateMat, -6.3, PIT + .5, 3.6); prop(bx(1, 1, 1), crateMat, -6.3, PIT + 1.5, 3.6, false);                   // stacked crates
  const pipeMat = M(0x777777, { shininess: 80, specular: 0xffffff });
  const p1 = prop(new THREE.CylinderGeometry(.08, .08, 8, 8), pipeMat, -7.7, 2.4, 4, false); p1.rotation.x = Math.PI / 2;        // pipes
  const p2 = prop(new THREE.CylinderGeometry(.08, .08, 8, 8), pipeMat, -4, 2.6, 7.7, false); p2.rotation.z = Math.PI / 2;

  // Wardrobes = hiding spots (one in each upstairs room, except the bedroom has the stairs)
  [[-7.3, -3, 0x3a2410], [7.3, -3, 0xe8e8e8], [7.3, 3.5, 0x4a2a14]].forEach(([x, z, c]) => { prop(bx(.8, 2.2, 1.2), M(c, { shininess: 50 }), x, 1.1, z); spots.push([x, z]); });

  // Main door (slides up when opened)
  const door = new THREE.Mesh(bx(2, 3, .2), woodMat); door.position.set(DOOR[0], 1.5, DOOR[1]); scene.add(door); walls.push(door);
  const doorBox = new THREE.Box3().setFromObject(door); boxes.push(doorBox);

  return { walls, boxes, spots, door, doorBox };
}
