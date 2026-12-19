// interaction.js - picking up items, opening the door, hiding in wardrobes [REQ: Interaction]
// Owner: Member 2
import { sfx } from './audio.js';
import { DOOR } from './config.js';
import { setHideOverlay } from './ui.js';
import { readPage, winFree } from './game.js';

export function nearItem(ctx) {
  const p = ctx.camera.position;
  return ctx.game.items.find(k => k.visible && Math.hypot(k.position.x - p.x, k.position.z - p.z) < 3);
}

export function nearWardrobe(ctx) {
  const p = ctx.camera.position;
  return ctx.world.spots.find(s => Math.hypot(s[0] - p.x, s[1] - p.z) < 2.2);
}

// Pressing E: pick up the nearest item, otherwise try to open the main door
export function interact(ctx) {
  const p = ctx.camera.position, game = ctx.game;
  const item = nearItem(ctx);
  if (item) {
    item.visible = false;
    const type = item.userData.type;
    sfx.pickup();
    if (type === 'page') { game.pages.push(game.lvl); readPage(ctx, game.lvl); return; }   // optional story page: does not count as a required item
    if (type === 'battery') game.battery = Math.min(100, game.battery + 35); else game.got++;
    if (game.locketMode && game.got >= game.need) winFree(ctx);                           // relic found: the ghosts are free
    return;
  }
  if (game.got === game.need && !game.doorOpen && Math.hypot(p.x - DOOR[0], p.z - DOOR[1]) < 3) {
    game.doorOpen = true;
    ctx.world.doorBox.makeEmpty();     // remove the door from collision so the player can walk out
    sfx.door();
  }
}

// Pressing C: hide in / leave a wardrobe. While hidden the ghost cannot see you.
export function toggleHide(ctx) {
  const pl = ctx.player, p = ctx.camera.position;
  if (pl.hidden) {
    pl.hidden = false; p.copy(pl.outPos); setHideOverlay(false); sfx.hideOut();
    return;
  }
  const s = nearWardrobe(ctx);
  if (s) {
    pl.outPos.copy(p); pl.hidden = true; p.set(s[0], 1.6, s[1]);
    ctx.ghost.chaseT = 0; ctx.ghost2.chaseT = 0; setHideOverlay(true); sfx.hideIn();
  }
}
