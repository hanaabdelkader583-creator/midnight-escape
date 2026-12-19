// debug.js - debug overlay (G): FPS, ghost state, live Model / View / Projection matrices [REQ: Transformations]
// Owner: Member 3
import { roomAt } from './world.js';

const dbgEl = document.getElementById('dbg');
let dbgT = 0, dbgFps = 60;
const fmt = m => [0, 1, 2, 3].map(r => [0, 4, 8, 12].map(c => m.elements[r + c].toFixed(2).padStart(7)).join(' ')).join('\n');

export function updateDebug(ctx, dt, on) {
  dbgEl.style.display = on ? 'block' : 'none';
  if (!on) return;
  dbgFps += (1 / Math.max(dt, 0.001) - dbgFps) * 0.1;
  dbgT -= dt; if (dbgT > 0) return; dbgT = 0.2;
  const c = ctx.camera, gh = ctx.ghost;
  dbgEl.textContent = 'FPS ' + dbgFps.toFixed(0) + '   ghost: ' + gh.mode + (ctx.ghost2.active ? '   ghost 2: ' + ctx.ghost2.mode : '') + '   room: ' + roomAt(c.position.x, c.position.z) +
    '   noise: ' + ctx.player.noiseR + ' m   battery: ' + Math.round(ctx.game.battery) + '%\n\nMODEL (ghost)\n' + fmt(gh.group.matrixWorld) +
    '\n\nVIEW (camera)\n' + fmt(c.matrixWorldInverse) + '\n\nPROJECTION\n' + fmt(c.projectionMatrix) + '\n\n[J] jump to the next goal';
}
