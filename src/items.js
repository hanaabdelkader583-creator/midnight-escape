// items.js - models for the collectible items: key, crowbar, fuse [REQ: materials + Transformations (scale)]
// Owner: Hana
import * as THREE from 'three';
import { groundY } from './world.js';
//MeshPhongMaterial:	A material that uses Phong shading, so it can have shiny highlights
//color:	The base color of the object (0xffd24a = gold)
//specular:	The color of the shiny highlight. 0xffffff = white
//shininess:	How small and sharp the highlight is. High number = small, sharp spot (metal). Low number = big, soft spot (plastic)
//emissive:	The object glows by itself a little, even without light
export function makeItem(type, x, z) {
  const g = new THREE.Group();
  const gold = new THREE.MeshPhongMaterial({ color: 0xffd24a, specular: 0xffffff, shininess: 120, emissive: 0x332200 }); // shiny metal
  if (type === 'key') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16), gold); ring.position.y = 0.2;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), gold);
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.03), gold); tooth.position.set(0.06, -0.12, 0);
    g.add(ring, shaft, tooth);
  } else if (type === 'crowbar') {
    const red = new THREE.MeshPhongMaterial({ color: 0xcc2222, specular: 0xffffff, shininess: 80 });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8), red);
    const hook = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.05), red); hook.position.set(0.07, 0.35, 0);
    g.add(bar, hook);
  } else if (type === 'battery') {
    const green = new THREE.MeshPhongMaterial({ color: 0x33dd55, emissive: 0x115522, shininess: 90 });
    const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 12), green);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), gold); tip.position.y = 0.165;
    g.add(cell, tip);
  } else {
    const glass = new THREE.MeshPhongMaterial({ color: 0x66ccff, emissive: 0x114466, shininess: 100 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.35, 12), glass);
    const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), gold); cap1.position.y = 0.2;
    const cap2 = cap1.clone(); cap2.position.y = -0.2;
    g.add(body, cap1, cap2);
  }
  g.scale.set(1.6, 1.6, 1.6);                       // scale
  g.userData.baseY = 1.1 + groundY(x, z);
  g.position.set(x, g.userData.baseY, z);           // translate
  g.userData.type = type;
  return g;
}
