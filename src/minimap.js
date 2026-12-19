// minimap.js - 2D map in the corner (M toggles). Shows rooms, walls, stairs, items, door, you, and the ghost when it is close.
// Owner: Member 2
import { DOOR } from './config.js';

const mmCv = document.getElementById('map'), mmG = mmCv.getContext('2d'), MM_S = 170, MM_K = MM_S / 18;
const mmx = x => (x + 9) * MM_K, mmz = z => (z + 9) * MM_K;
const ROOMC = { living: '#3b1a1f', kitchen: '#1d3a36', bedroom: '#3a1a28', basement: '#2a0f0f' };

export function drawMap(ctx, show) {
  mmCv.style.display = show ? 'block' : 'none';
  if (!show) return;
  const g = mmG, p = ctx.camera.position;
  g.clearRect(0, 0, MM_S, MM_S);
  [['living', -8, -8], ['kitchen', 0, -8], ['bedroom', 0, 0], ['basement', -8, 0]].forEach(([r, x, z]) => { g.fillStyle = ROOMC[r]; g.fillRect(mmx(x), mmz(z), 8 * MM_K, 8 * MM_K); });
  g.fillStyle = '#6a5a48'; g.fillRect(mmx(-3), mmz(3), 3 * MM_K, 2 * MM_K); g.fillRect(mmx(-5), mmz(0), 2 * MM_K, 3 * MM_K);   // stairs
  g.fillStyle = '#9a9a9a';
  ctx.world.boxes.forEach(b => { if (!b.isEmpty()) g.fillRect(mmx(b.min.x), mmz(b.min.z), (b.max.x - b.min.x) * MM_K, (b.max.z - b.min.z) * MM_K); });
  g.fillStyle = '#e8b84a'; if (!ctx.game.doorOpen) g.fillRect(mmx(DOOR[0] - 1), mmz(DOOR[1]) - 1, 2 * MM_K, 3);               // main door
  ctx.game.items.forEach(k => {
    if (!k.visible || k.userData.type === 'page') return;
    g.fillStyle = k.userData.type === 'battery' ? '#55ff55' : '#ffd24a';
    g.beginPath(); g.arc(mmx(k.position.x), mmz(k.position.z), 3, 0, 7); g.fill();
  });
  [[ctx.ghost, '#66aaff'], [ctx.ghost2, '#ff5533']].forEach(([gh, col]) => {      // blue ghost and red ghost
    if (gh.active && (gh.dist < 8 || ctx.debug)) { g.fillStyle = col; g.beginPath(); g.arc(mmx(gh.group.position.x), mmz(gh.group.position.z), 4, 0, 7); g.fill(); }
  });
  if (ctx.player.noiseR > 0) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(mmx(p.x), mmz(p.z), ctx.player.noiseR * MM_K, 0, 7); g.stroke(); }   // noise radius
  g.save(); g.translate(mmx(p.x), mmz(p.z)); g.rotate(-ctx.player.yaw);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -6); g.lineTo(4, 5); g.lineTo(-4, 5); g.closePath(); g.fill(); g.restore();      // player arrow
}
