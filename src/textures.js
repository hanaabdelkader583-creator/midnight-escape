// textures.js - procedural textures drawn on a canvas [REQ: Texture mapping]
// Owner: Hana. To use a real image instead: new THREE.TextureLoader().load('assets/wood.jpg')
import * as THREE from 'three';
//draw canvas and repeat textures
export function makeTex(draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}
const speckle = (g, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(0,0,0,' + a + ')'; g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); } };

export const T = {
  // ---- floors (one per room) ----
  wood: makeTex(g => {                                   // living room: wooden planks
    g.fillStyle = '#6b4426'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#5a3a20' : '#7a5230'; g.fillRect(0, i * 16, 128, 15); }
    for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(30,15,5,.25)'; g.fillRect(Math.random() * 128, Math.random() * 128, 14, 1); }
  }, 4, 4),
  tile: makeTex(g => {                                   // kitchen: black and white checkered tiles
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#1c1c1c' : '#e8e8e8'; g.fillRect(x * 64, y * 64, 64, 64); }
  }, 4, 4),
  carpet: makeTex(g => { g.fillStyle = '#6e1f24'; g.fillRect(0, 0, 128, 128); speckle(g, 900, 0.18); }, 4, 4),   // bedroom: purple carpet
  concrete: makeTex(g => {                               // basement: cracked concrete
    g.fillStyle = '#4a4d4f'; g.fillRect(0, 0, 128, 128); speckle(g, 700, 0.22);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(10, 20); g.lineTo(60, 50); g.lineTo(90, 120); g.stroke();
    g.fillStyle = 'rgba(20,35,45,.35)'; [[30, 90, 22, 12], [95, 35, 16, 20], [70, 70, 12, 9]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0.5, 0, 7); g.fill(); });   // moisture stains
  }, 4, 4),
  crate: makeTex(g => {
    g.fillStyle = '#8a6a3a'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#4a3318'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118);
    g.lineWidth = 6; g.beginPath(); g.moveTo(5, 5); g.lineTo(123, 123); g.moveTo(123, 5); g.lineTo(5, 123); g.stroke();
  }),
  // ---- walls (one per room) ----
  wallLiving: makeTex(g => {                             // dark red striped wallpaper
    for (let x = 0; x < 128; x += 16) { g.fillStyle = (x / 16) % 2 ? '#5c1c27' : '#6b2430'; g.fillRect(x, 0, 16, 128); }
    g.fillStyle = 'rgba(212,175,55,.5)'; for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 1, 128);
  }),
  wallKitchen: makeTex(g => {                            // pale green wall tiles
    g.fillStyle = '#b9d8cf'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#8fb3a8';
    for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 2, 128); g.fillRect(0, i, 128, 2); }
  }),
  wallBedroom: makeTex(g => {                            // blue wallpaper with dots
    g.fillStyle = '#3a3f7d'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#6a70b5';
    for (let y = 16; y < 128; y += 32) for (let x = 16; x < 128; x += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  }),
  wallBasement: makeTex(g => {                           // dark bricks
    g.fillStyle = '#1f1e1c'; g.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) for (let x = -16; x < 128; x += 32) {
      g.fillStyle = 'hsl(25,15%,' + (26 + Math.random() * 10) + '%)'; g.fillRect(x + (r % 2) * 16 + 1, r * 16 + 1, 30, 14);
    }
  })
};
