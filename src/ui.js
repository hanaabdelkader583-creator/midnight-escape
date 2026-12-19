// ui.js - HUD, prompts, menu / pause / win / game-over screens, vignette
// Owner: Member 2
const $ = id => document.getElementById(id);
const INTRO = $('msg').innerHTML;                 // the main-menu text (with bold keys), so Home can restore it
export const HELP = 'Up/Down arrows move, Left/Right turn, Shift run (noisy!), E pick up / open door, C hide in a wardrobe, F flashlight, M map, V camera view (first person / the girl), P or Esc pause, G debug (then J jumps to the next goal).';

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
export function setTools(on) { $('tools').style.display = on ? 'flex' : 'none'; }
export function setViewLabel(v) { $('viewBtn').textContent = v === 'third' ? '\u{1F441} First person (V)' : '\u{1F467} Girl view (V)'; }
export function showMenu() {
  $('diff').style.display = 'flex'; $('extra').style.display = 'none'; setTools(false);
  $('ttl').textContent = 'Midnight Escape'; $('msg').innerHTML = INTRO; $('go').textContent = 'Start (Enter)';
  $('scr').style.display = 'flex'; $('vig').style.opacity = 0;
}
// extra: 0 = only the main button, 1 = + Home, 2 = + Restart level and Home
let subTimer;
export function setSub(text, col) {                      // subtitle for ghost dialogue
  const el = $('sub'); el.textContent = text; el.style.color = col; el.style.opacity = 1;
  clearTimeout(subTimer); subTimer = setTimeout(() => { el.style.opacity = 0; }, 3500);
}
export function showScreen(title, msg, btn, diff = false, extra = 0, homeLabel = 'Home') {
  $('diff').style.display = diff ? 'flex' : 'none'; setTools(false);
  $('extra').style.display = extra ? 'flex' : 'none'; $('restart').style.display = extra === 2 ? 'inline-block' : 'none'; $('home').textContent = homeLabel; $('sub').style.opacity = 0;
  $('ttl').textContent = title; $('msg').textContent = msg; $('go').textContent = btn + ' (Enter)';
  $('scr').style.display = 'flex'; $('vig').style.opacity = 0;
}
export function markDifficulty(d) { document.querySelectorAll('#diff button').forEach(b => b.classList.toggle('sel', b.dataset.d === d)); }
export function onDifficulty(cb) { document.querySelectorAll('#diff button').forEach(b => { b.onclick = () => cb(b.dataset.d); }); }
export function onButton(handler) { $('go').onclick = handler; }
export function onExtra(restart, home, pause, view) {
  const wire = (id, fn) => { $(id).onclick = () => { fn(); $(id).blur(); }; };   // blur: Space / Enter must not re-click the button
  wire('restart', restart); wire('home', home); wire('pauseBtn', pause); wire('viewBtn', view);
}
