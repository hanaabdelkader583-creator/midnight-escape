// items.js - models for the collectible items: key, crowbar, fuse [REQ: materials + Transformations (scale)]
// Owner: Member 1
import * as THREE from 'three';
import { groundY } from './world.js';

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
  } else if (type === 'musicbox') {
    const wood = new THREE.MeshPhongMaterial({ color: 0x6a3a1e, shininess: 60, specular: 0x553322 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.2), wood);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.22), wood); lid.position.y = 0.1;
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), gold); clasp.position.set(0, 0.04, 0.11);
    g.add(box, lid, clasp);
  } else if (type === 'ring') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 10, 20), gold);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshPhongMaterial({ color: 0xaaddff, emissive: 0x3366aa, shininess: 120 })); gem.position.y = 0.15;
    g.add(band, gem);
  } else if (type === 'locket') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), gold); body.scale.z = 0.4;
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 8, 16), gold); chain.position.y = 0.2;
    g.add(body, chain);
  } else if (type === 'page') {
    const paper = new THREE.MeshPhongMaterial({ color: 0xf2e6c4, emissive: 0x6a5a30, side: THREE.DoubleSide, shininess: 5 });   // glowing old paper
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), paper);
    const ink = new THREE.MeshBasicMaterial({ color: 0x3a2a18, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.012), ink); ln.position.set(0, 0.12 - i * 0.055, 0.002); g.add(ln); }
    g.add(sheet);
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
