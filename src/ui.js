// ui.js - HUD, prompts, menu / pause / win / game-over screens, vignette
// Owner: Member 2
const $ = id => document.getElementById(id);
export const HELP = 'Up/Down arrows move, Left/Right turn, Shift run (noisy!), E pick up / open door, C hide in a wardrobe, F flashlight, M map, Esc pause, G debug (then J jumps to the next goal).';

export function setHUD(got, need, tLeft, lvl, battery, mode = '') {
  $('itemsTxt').textContent = 'Items: ' + got + '/' + need;
  $('lvlTxt').textContent = 'Level ' + (lvl + 1) + (mode ? ' \u00B7 ' + mode : '') + '   \u{1F50B} ' + Math.round(battery) + '%';
  const m = Math.floor(tLeft / 60), s = Math.floor(tLeft % 60);
  $('timeTxt').textContent = m + ':' + String(s).padStart(2, '0');
}
export function setPrompt(text) { $('prompt').textContent = text; }
export function setVignette(v) { $('vig').style.opacity = v; }
export function setHideOverlay(on) { $('hide').style.display = on ? 'block' : 'none'; }
export function hideScreen() { $('scr').style.display = 'none'; }
export function showScreen(title, msg, btn, diff = false) {
  $('diff').style.display = diff ? 'flex' : 'none';
  $('ttl').textContent = title; $('msg').textContent = msg; $('go').textContent = btn + ' (Enter)';
  $('scr').style.display = 'flex'; $('vig').style.opacity = 0;
}
export function markDifficulty(d) { document.querySelectorAll('#diff button').forEach(b => b.classList.toggle('sel', b.dataset.d === d)); }
export function onDifficulty(cb) { document.querySelectorAll('#diff button').forEach(b => { b.onclick = () => cb(b.dataset.d); }); }
export function onButton(handler) { $('go').onclick = handler; }
