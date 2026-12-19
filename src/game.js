// game.js - game state, levels, timer, battery, pause, win / lose logic, per-frame update while playing
// Owner: Member 2
import { LEVELS, NAMES, EYE, START_POS, DOOR, BATTERIES, DIFFICULTY, PAGE_POS } from './config.js';
import { groundY } from './world.js';
import { sfx, initAudio } from './audio.js';
import { makeItem } from './items.js';
import { STORIES } from './story.js';
import { resetGhost, updateGhost } from './ghost.js';
import { updatePlayer } from './player.js';
import { nearItem, nearWardrobe } from './interaction.js';
import { setHUD, setPrompt, setVignette, setHideOverlay, hideScreen, showScreen, markDifficulty, showMenu, setTools, HELP } from './ui.js';

// Shared game state. state: menu | play | paused | win | caught | time
export const game = { diff: 'medium', state: 'menu', action: 'start', lvl: 0, got: 0, need: 3, battery: 100, tLeft: 300, doorOpen: false, items: [], hbT: 0, pages: [], locketMode: false };   // pages = levels whose diary page was found
NAMES.battery = 'Battery'; NAMES.page = 'Diary page'; NAMES.locket = 'Locket'; NAMES.ring = 'Ring'; NAMES.musicbox = 'Music box';
const storyOf = () => STORIES[game.diff] || null;   // every mode has its own story

export function loadLevel(ctx, i) {
  const L = LEVELS[i];
  game.items.forEach(k => ctx.scene.remove(k));
  game.items.length = 0;
  const S = storyOf(), req = (game.locketMode && S) ? [[S.relic.type, S.relic.pos[0], S.relic.pos[1]]] : L.items;      // locket mode: only the relic is needed
  req.concat(BATTERIES.map(([x, z]) => ['battery', x, z]), (S && !game.locketMode && !game.pages.includes(i)) ? [['page', PAGE_POS[i][0], PAGE_POS[i][1]]] : []).forEach(([type, x, z]) => { const m = makeItem(type, x, z); ctx.scene.add(m); game.items.push(m); });
  const D = DIFFICULTY[game.diff]; ctx.player.noiseMul = D.noise;               // difficulty changes time, ghost, noise and battery
  game.got = 0; game.need = req.length; game.battery = 100; game.tLeft = Math.round(L.t * D.time); game.doorOpen = false;
  const pl = ctx.player; pl.yaw = 0; pl.pitch = 0; pl.hidden = false; setHideOverlay(false);
  ctx.world.door.position.y = 1.5; ctx.world.doorBox.setFromObject(ctx.world.door);
  ctx.camera.position.set(START_POS[0], EYE + groundY(START_POS[0], START_POS[1]), START_POS[1]); ctx.camera.rotation.z = 0;
  resetGhost(ctx.ghost, game.diff); resetGhost(ctx.ghost2, game.diff);
  setHUD(game.got, game.need, game.tLeft, i, game.battery, D.label);
}

function begin(ctx) {
  hideScreen(); game.state = 'play'; setTools(true);       // no forced pointer lock: pause / resume stay instant (click the game to use mouse look)
}

// Reading a diary page: the game pauses and the page text is shown, Enter / Continue goes back to the game
export function readPage(ctx, lvl) {
  const P = storyOf().pages[lvl];
  game.state = 'paused'; game.action = 'resume';
  try { document.exitPointerLock(); } catch (_) {}
  showScreen('Diary \u00B7 ' + P.title, P.text, 'Continue', false, 0);
}

export function setDifficulty(d) { game.diff = d; markDifficulty(d); }   // Easy / Medium / Hard

export function pauseGame() {                       // Esc
  if (game.state !== 'play') return;
  game.state = 'paused'; game.action = 'resume';
  try { document.exitPointerLock(); } catch (_) {}
  showScreen('Paused', HELP, 'Resume', false, 2);
}

const pick = a => a[Math.floor(Math.random() * a.length)];

const PAGES_TOTAL = 3;

// Good ending: the player brought the relic (locket / ring) to the ghosts and freed them
export function winFree(ctx) {
  const S = storyOf(); if (!S) return;
  game.state = 'win'; game.action = 'start'; game.locketMode = false; ctx.player.hidden = false; setHideOverlay(false);
  try { document.exitPointerLock(); } catch (_) {}
  sfx.win();
  const F = S.endings.free;
  showScreen(F.title, F.dialogue.map(([n, t]) => n + ': ' + t).join('\n') + '\n\n' + F.text, 'Play again', true, 1);
}

export function endGame(ctx, res, who) {
  game.state = res; ctx.player.hidden = false; setHideOverlay(false);
  try { document.exitPointerLock(); } catch (_) {}
  const S = storyOf();
  if (res === 'win') {
    sfx.win();
    if (game.lvl < LEVELS.length - 1) {
      game.action = 'next';
      showScreen('Level ' + (game.lvl + 1) + ' Complete!', 'You escaped. The Phantom gets faster next time.', 'Next level', false, 1);
    } else if (S && game.pages.length >= PAGES_TOTAL) {       // found all 3 diary pages: you can go back for the relic
      game.action = 'locket';
      showScreen('Wait...', 'You read all three diary pages.\n' + S.relic.hint, 'Go back for ' + S.relic.name, false, 1, 'Leave the house');
    } else {
      game.action = 'start';
      const missing = S ? '\n\nThere were 3 diary pages hidden in the house. You found ' + game.pages.length + '.' : '';
      showScreen('You Escaped!', (S ? S.endings.escape : 'You beat all 3 levels. Congratulations!') + missing, 'Play again', true, 1);
    }
  } else {
    sfx.lose(); game.action = 'retry';
    const G = S && who ? S.ghosts[who] : null;                // the ghost that caught you says its line
    showScreen('Game Over', res === 'caught' ? (G ? G.name + ': ' + pick(G.caught) : 'The Phantom caught you.') : 'Time ran out.', 'Retry level', false, 1);
  }
}

// Start / Next / Retry / Resume button (also Enter or Space)
export function onStartClick(ctx) {
  if (game.state === 'play') return;                // ignore double clicks
  initAudio();
  if (game.action === 'resume') { begin(ctx); return; }
  if (game.action === 'start') { game.lvl = 0; game.pages = []; game.locketMode = false; } else if (game.action === 'next') { game.lvl++; game.locketMode = false; } else if (game.action === 'locket') game.locketMode = true;
  loadLevel(ctx, game.lvl); begin(ctx);
}

// Restart the current level from the pause menu
export function restartLevel(ctx) { initAudio(); loadLevel(ctx, game.lvl); begin(ctx); }

// Back to the home page (main menu) without reloading the page
export function goHome(ctx) {
  try { document.exitPointerLock(); } catch (_) {}
  if (game.state === 'win' && game.action === 'locket') {   // "Leave the house": the player chose to escape, not to go back
    const S = storyOf(); game.action = 'start';
    showScreen('You Escaped!', S.endings.escape, 'Play again', true, 1); return;
  }
  game.state = 'menu'; game.action = 'start'; game.lvl = 0; game.pages = []; game.locketMode = false;
  loadLevel(ctx, 0); showMenu();
}

// Debug cheat (J): jump to the next required item, or to the door when everything is collected
export function cheatJump(ctx) {
  const p = ctx.camera.position, k = game.items.find(i => i.visible && i.userData.type !== 'battery' && i.userData.type !== 'page');
  ctx.player.hidden = false; setHideOverlay(false);
  if (k) { p.x = k.position.x; p.z = k.position.z; } else { p.x = DOOR[0]; p.z = DOOR[1] - 1.2; }
}

// Runs every frame while state === 'play'. Returns "near" (0..1): how close the ghost is.
export function updatePlay(ctx, dt, t) {
  const p = ctx.camera.position;
  updatePlayer(ctx.player, dt, t, ctx.down, ctx.world.boxes);
  const c1 = updateGhost(ctx.ghost, dt, ctx), c2 = updateGhost(ctx.ghost2, dt, ctx);      // both ghosts hunt you (the red one only on Hard)
  if (c1 || c2) { endGame(ctx, 'caught', c1 ? 'blue' : 'red'); return 0; }
  game.tLeft -= dt;
  if (game.tLeft <= 0) { game.tLeft = 0; endGame(ctx, 'time'); return 0; }
  if (game.doorOpen && p.z > 8.6) { endGame(ctx, 'win'); return 0; }
  if (ctx.player.flashOn && game.battery > 0) game.battery = Math.max(0, game.battery - dt * 0.5 * DIFFICULTY[game.diff].drain);   // flashlight drains the battery

  let msg = '';
  const item = nearItem(ctx);
  if (ctx.player.hidden) msg = 'Press C to leave the wardrobe  \u00B7  \u2191 \u2193 look up / down';
  else if (item) msg = 'Press E to pick up the ' + NAMES[item.userData.type];
  else if (nearWardrobe(ctx)) msg = 'Press C to hide';
  else if (!game.doorOpen && !game.locketMode && Math.hypot(p.x - DOOR[0], p.z - DOOR[1]) < 3)
    msg = game.got === game.need ? 'Press E to open the door' : 'The door needs: ' + LEVELS[game.lvl].items.map(i => NAMES[i[0]]).join(', ');
  setPrompt(msg);
  setHUD(game.got, game.need, game.tLeft, game.lvl, game.battery, DIFFICULTY[game.diff].label);

  // Proximity effects: vignette, camera shake, heartbeat
  const near = Math.max(0, 1 - Math.min(ctx.ghost.dist, ctx.ghost2.dist) / 9);
  setVignette(near * 0.9);
  ctx.camera.rotation.z = near > 0.5 ? (Math.random() - 0.5) * 0.03 * near : 0;
  game.hbT -= dt;
  if (near > 0.15 && game.hbT <= 0) { sfx.heartbeat(); game.hbT = 1.1 - near * 0.6; }
  return near;
}
