// config.js - shared constants. Tweak difficulty here (levels, speeds, times).

export const NAMES = { key: 'Key', crowbar: 'Crowbar', fuse: 'Fuse' };

// t = time in seconds, gs = ghost chase speed, sight = ghost sight range, items = [type, x, z]
export const LEVELS = [
  { t: 300, gs: 2.0, sight: 6, items: [['key', -6.5, -6.5], ['key', 6.5, -6.5], ['key', 6.4, 1.8]] },
  { t: 240, gs: 2.6, sight: 7, items: [['key', -6.5, 6.5], ['crowbar', 6.5, -6.5], ['fuse', -6.5, -6.5]] },
  { t: 210, gs: 3.0, sight: 8, items: [['key', 6.4, 1.8], ['crowbar', -6.5, -6.5], ['fuse', 6.5, -6.5], ['key', -6.5, 6.5]] }
];

export const DOOR = [2, 8];   // main door position [x, z]
export const PLAYER_RADIUS = 0.3;
export const WALK = 3.2;
export const RUN = 5.2;
export const EYE = 1.6;
export const START_POS = [-1.5, 6];
export const GHOST_START = [-4, -4];
export const GHOST_PATROL_SPEED = 1.1;
export const WAYPOINTS = [[-4, -4], [4, -4], [4, 4], [-4, 4]];

export const SHADOWS = true;                       // flashlight shadows (set false on weak computers)
export const NOISE = { run: 7, walk: 2.5 };        // how far (metres) the ghost can hear you
export const BATTERIES = [[-1.5, -4], [2, -1.5], [-7.2, 3.2], [6.6, 5.6]];   // flashlight battery pickups
// Atmosphere per room: fog density and fog colour
export const ROOMS = {
  living:   { fog: 0.035, col: 0x0a0606 },
  kitchen:  { fog: 0.050, col: 0x050a0a },
  bedroom:  { fog: 0.040, col: 0x0a0605 },
  basement: { fog: 0.090, col: 0x160404 }
};

// Difficulty modes: multipliers applied on top of the level values in LEVELS
export const DIFFICULTY = {
  easy:   { label: 'Easy',   time: 1.4,  ghost: 0.8,  sight: 0.8, noise: 0.7, drain: 0.7, patrol: 0.8 },
  medium: { label: 'Medium', time: 1,    ghost: 1,    sight: 1,   noise: 1,   drain: 1,   patrol: 1 },
  hard:   { label: 'Hard',   time: 0.75, ghost: 1.15, sight: 1.2, noise: 1.3, drain: 1.3, patrol: 1.2 }
};
