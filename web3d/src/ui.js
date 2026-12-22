// Picture buttons and the side panel. Reading is never required; titles name each picture.
import { ITEMS, CASTLE_ITEMS, HANGINGS, PAINT_COLORS, FLOOR_COLORS, WALL_COLORS, STONE_COLORS, ROOF_COLORS, EMBLEMS, DOORS } from './catalog.js';
import { SLOT_COUNT } from './save.js';
import { thumbnail } from './thumbnails.js';
import { Builder, EMBLEM_SHAPES } from './models/shapes.js';
import { buildItem } from './models/furniture.js';
import { buildHanging, buildCastleExterior, door } from './models/castle.js';
import { buildCottageExterior } from './models/cottage.js';

const PAGE_SIZE = 9;

const svg = (body) => `<svg viewBox="-32 -32 64 64" aria-hidden="true">${body}</svg>`;
const ICONS = {
  paint: svg('<path d="M-18 21 12-19l7 6-31 40z" fill="#bea276"/><path d="M9-17 20-29l10 10-11 11z" fill="#b193be"/><circle cx="-18" cy="-15" r="7" fill="#dba0bb"/><circle cx="24" cy="22" r="5" fill="#ddbc78"/>'),
  walk: svg('<g fill="#a990b5"><ellipse cx="-11" cy="10" rx="8" ry="14"/><ellipse cx="12" cy="-6" rx="8" ry="14"/><circle cx="-13" cy="-12" r="4"/><circle cx="14" cy="-27" r="4"/></g>'),
  move: svg('<g stroke="#d9a57f" stroke-width="7" stroke-linecap="round"><path d="M-10 8v-24M-3 6v-30M4 6v-28M11 8v-22M-11 16-23 3"/></g><rect x="-14" y="0" width="28" height="26" rx="9" fill="#d9a57f"/>'),
  remove: svg('<rect x="-19" y="-15" width="38" height="43" rx="6" fill="#cc95af"/><path d="M-25-20h50M-8-26h16" stroke="#ad7e9b" stroke-width="6"/><path d="M-9-6v24M0-6v24M9-6v24" stroke="#f5d6e2" stroke-width="3"/>'),
  undo: svg('<path d="M-18-10A22 22 0 1 1-15 19" fill="none" stroke="#a28cb3" stroke-width="7"/><path d="M-29-17-9-25l-2 21z" fill="#a28cb3"/>'),
  rotate: svg('<path d="M18-10A22 22 0 1 0 15 19" fill="none" stroke="#a28cb3" stroke-width="7"/><path d="M29-17 9-25l2 21z" fill="#a28cb3"/><rect x="-7" y="-4" width="14" height="14" rx="3" fill="#e2bb84"/>'),
  cancel: svg('<path d="M-18-18 18 18M18-18-18 18" stroke="#cb8da8" stroke-width="8" stroke-linecap="round"/>'),
  prev: svg('<path d="M-18 0 12-21v42z" fill="#ac8cab"/>'),
  next: svg('<path d="M18 0-12-21v42z" fill="#ac8cab"/>'),
  moon: svg('<path d="M4-27A27 27 0 1 0 27 9 22 22 0 0 1 4-27z" fill="#bca6d4"/>'),
  sun: svg('<circle r="15" fill="#edca7f"/><path d="M0-30v9M0 21v9M-30 0h9M21 0h9M-21-21l6 6M15 15l6 6M21-21l-6 6M-15 15l-6 6" stroke="#edca7f" stroke-width="5"/>'),
  save: svg('<rect x="-25" y="-27" width="50" height="54" rx="5" fill="#a5bda9"/><rect x="-15" y="-27" width="30" height="18" fill="#f4e6cb"/><rect x="-16" y="1" width="32" height="26" fill="#fff4e2"/>'),
  load: svg('<path d="M-27-18h22l6 7h26v38h-54z" fill="#e4c797"/><path d="M8-29v34M-3-7 8 6 19-7" fill="none" stroke="#a58bbb" stroke-width="6"/>'),
  new: svg('<circle r="27" fill="#d7e8d4"/><path d="M-15 0h30M0-15v30" stroke="#8aa68f" stroke-width="7"/>'),
  palette: svg('<ellipse rx="29" ry="25" fill="#e6cfad"/><circle cx="13" cy="10" r="7" fill="#fffaf5"/><circle cx="-18" cy="2" r="6" fill="#d979a4"/><circle cx="-10" cy="-12" r="6" fill="#a69ada"/><circle cx="6" cy="-15" r="6" fill="#79b9bd"/><circle cx="18" cy="-5" r="6" fill="#edb65d"/>'),
  floor: svg('<rect x="-28" y="-26" width="56" height="52" rx="5" fill="#e7c9a0"/><path d="M-28-13h56M-28 0h56M-28 13h56M-6-26v13M12-13V0M-14 0v13M6 13v13" stroke="#ab8f68" stroke-width="2"/>'),
  wall: svg('<rect x="-28" y="-26" width="56" height="52" rx="5" fill="#cfc8c4"/><path d="M-28-9h56M-28 9h56M-8-26v17M12-9V9M-14 9v17" stroke="#8d8496" stroke-width="3"/>'),
  wallpaper: svg('<rect x="-28" y="-26" width="56" height="52" rx="5" fill="#f2dce6"/><path d="M-16-26v52M0-26v52M16-26v52" stroke="#dcb8cd" stroke-width="4"/><circle cx="-8" cy="-9" r="5" fill="#d88fac"/><circle cx="8" cy="9" r="5" fill="#d88fac"/>'),
  roof: svg('<path d="M0-28 30 14h-60z" fill="#ce8fa1"/><rect x="-20" y="14" width="40" height="13" fill="#e8ddd2"/>'),
  flag: svg('<path d="M-18 29v-58" stroke="#9c8a7a" stroke-width="5"/><path d="M-15-27 27-14-15 0z" fill="#d979a4"/>'),
  emblem: svg('<path d="M-25-24h50c0 30-12 42-25 52-13-10-25-22-25-52z" fill="#8294bd"/><path d="m0-15 5 11 12 1-9 8 3 12L0 11l-11 6 3-12-9-8 12-1z" fill="#fff1c9"/>'),
  door: svg('<path d="M-18 28V-8a18 18 0 0 1 36 0v36z" fill="#9c7258"/><circle cx="9" cy="6" r="4" fill="#e0b862"/>'),
  items: svg('<rect x="-28" y="-6" width="56" height="24" rx="8" fill="#d88fac"/><rect x="-22" y="-22" width="44" height="22" rx="8" fill="#b97194"/><path d="M-22 18v9M22 18v9" stroke="#a87e60" stroke-width="5"/>'),
  hangings: svg('<path d="M-24-24h48" stroke="#e0b862" stroke-width="5"/><path d="M-17-22h34V28L0 17l-17 11z" fill="#a69ada"/><circle cy="-4" r="8" fill="#fff1c9"/>'),
};

function element(tag, className, parent) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  parent?.append(node);
  return node;
}

export function button(parent, { title, icon, image, swatch, active = false, disabled = false, className = '' }, action) {
  const node = element('button', `picture ${className}`, parent);
  node.type = 'button';
  node.title = title;
  node.setAttribute('aria-label', title);
  node.disabled = disabled;
  if (active) {
    node.classList.add('active');
    node.setAttribute('aria-pressed', 'true');
  }
  if (icon) node.innerHTML = ICONS[icon];
  if (image) element('img', '', node).src = image;
  if (swatch) element('span', 'swatch', node).style.background = swatch;
  node.addEventListener('click', action);
  return node;
}

const itemImage = (id, color) => thumbnail(`item:${id}:${color}`, () => buildItem(id, color));
const hangingImage = (id, color, style) => thumbnail(`wall:${id}:${color}:${style.flag}:${style.emblem}`, () => buildHanging(id, color, style), [0.3, 0.2, 1]);
const emblemImage = (index) => thumbnail(`emblem:${index}`, () => {
  const b = new Builder();
  b.flat(EMBLEM_SHAPES[index], 1, 0.3, '#b96f9a', [0, 0, 0]);
  return b.group;
}, [0, 0, 1]);
const doorImage = (style) => thumbnail(`door:${style.door}:${style.stone}`, () => {
  const b = new Builder();
  door(b, style, 0, 0);
  return b.group;
}, [0.2, 0.15, 1]);
export const homeImage = (houseStyle) => houseStyle.kind === 'castle'
  ? thumbnail(`castle:${Object.values(houseStyle.castle).join()}`, () => buildCastleExterior(houseStyle.castle), [0.35, 0.45, 1])
  : thumbnail('cottage', buildCottageExterior, [0.35, 0.45, 1]);

export function createHeader(parent, game) {
  parent.replaceChildren();
  const style = game.state.house_style;
  const decorating = game.mode === 'decorate';
  button(parent, { title: 'Explore', icon: 'walk', active: game.mode === 'explore' }, () => game.setMode('explore'));
  button(parent, { title: 'Decorate (B)', icon: 'paint', active: decorating }, () => game.setMode('decorate'));
  const other = style.kind === 'castle' ? 'cottage' : 'castle';
  button(parent, {
    title: `Turn my home into a ${other}`,
    image: homeImage({ ...style, kind: other }),
    className: 'home',
  }, () => game.setKind(other));
  element('span', 'spacer', parent);
  button(parent, { title: 'Sunrise / Moonlight', icon: game.state.night ? 'sun' : 'moon' }, () => game.toggleNight());
  button(parent, { title: 'Save', icon: 'save', active: game.mode === 'saves' }, () => game.setMode('saves'));
  button(parent, { title: 'Load', icon: 'load' }, () => game.setMode('saves'));
}

function pages(parent, game, entries, draw) {
  const count = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  game.page %= count;
  const grid = element('div', 'grid', parent);
  entries.slice(game.page * PAGE_SIZE, (game.page + 1) * PAGE_SIZE).forEach((entry) => draw(grid, entry));
  if (count === 1) return;
  const row = element('div', 'row pages', parent);
  button(row, { title: 'Previous pictures', icon: 'prev' }, () => game.setPage((game.page + count - 1) % count));
  element('span', 'dots', row).textContent = Array.from({ length: count }, (_, i) => (i === game.page ? '●' : '○')).join(' ');
  button(row, { title: 'More pictures', icon: 'next' }, () => game.setPage((game.page + 1) % count));
}

const swatches = (parent, game, colors, current, name, choose) => pages(parent, game, colors.map((color, index) => ({ color, index })), (grid, { color, index }) => {
  button(grid, { title: `${name} ${index + 1}`, swatch: color, active: current === index }, () => choose(index));
});

function tabs(game) {
  const style = game.state.house_style;
  if (game.state.room === 'house') {
    return style.kind === 'castle'
      ? [['items', 'Furniture'], ['hangings', 'Wall hangings'], ['palette', 'Paint color'], ['floor', 'Floor color'], ['stone', 'Stone color', 'wall']]
      : [['items', 'Furniture'], ['palette', 'Paint color'], ['floor', 'Floor color'], ['wall', 'Wall color', 'wallpaper']];
  }
  return style.kind === 'castle'
    ? [['stone', 'Stone color', 'wall'], ['roof', 'Roof color'], ['flag', 'Flag color'], ['emblem', 'Flag emblem'], ['door', 'Door style']]
    : [];
}

function decoratePanel(panel, game) {
  const style = game.state.house_style;
  const available = tabs(game);
  if (!available.length) {
    // Outside the cottage there is nothing to choose; offer the castle.
    button(panel, { title: 'Turn my home into a castle', image: homeImage({ ...style, kind: 'castle' }), className: 'big' }, () => game.setKind('castle'));
    return;
  }
  if (!available.some(([id]) => id === game.tab)) game.tab = available[0][0];
  const row = element('div', 'row tabs', panel);
  for (const [id, title, icon] of available) button(row, { title, icon: icon ?? id, active: game.tab === id }, () => game.setTab(id));

  if (game.state.room === 'house') {
    const tools = element('div', 'row tools', panel);
    for (const tool of ['move', 'remove']) {
      button(tools, { title: tool === 'move' ? 'Move' : 'Remove', icon: tool, active: game.tool === tool }, () => game.chooseTool(tool));
    }
    button(tools, { title: 'Undo (Ctrl+Z)', icon: 'undo' }, () => game.undo());
    button(tools, { title: 'Rotate (R)', icon: 'rotate' }, () => game.rotate());
    button(tools, { title: 'Cancel (Esc)', icon: 'cancel' }, () => game.cancel());
  }

  const castle = style.castle;
  const selected = game.selected;
  switch (game.tab) {
    case 'items': {
      const ids = style.kind === 'castle'
        ? [...CASTLE_ITEMS, ...Object.keys(ITEMS).filter((id) => !CASTLE_ITEMS.includes(id))]
        : Object.keys(ITEMS);
      pages(panel, game, ids, (grid, id) => {
        button(grid, { title: ITEMS[id].name, image: itemImage(id, game.paint), active: selected?.kind === 'floor' && selected.id === id }, () => game.select('floor', id));
      });
      break;
    }
    case 'hangings':
      pages(panel, game, Object.keys(HANGINGS), (grid, id) => {
        button(grid, { title: HANGINGS[id].name, image: hangingImage(id, game.paint, castle), active: selected?.kind === 'wall' && selected.id === id }, () => game.select('wall', id));
      });
      break;
    case 'palette': {
      const colors = [-1, ...PAINT_COLORS.keys()];
      const grid = element('div', 'grid', panel);
      for (const index of colors) {
        button(grid, {
          title: index < 0 ? 'Original color' : `Color ${index + 1}`,
          swatch: index < 0 ? 'conic-gradient(#d88fac, #e0bd94, #a9c1b6, #a997c3, #d88fac)' : PAINT_COLORS[index],
          active: game.paint === index,
        }, () => game.choosePaint(index));
      }
      break;
    }
    case 'floor':
      swatches(panel, game, FLOOR_COLORS, style.floor, 'Floor', (i) => game.setStyle('floor', i));
      break;
    case 'wall':
      swatches(panel, game, WALL_COLORS, style.wall, 'Wall', (i) => game.setStyle('wall', i));
      break;
    case 'stone':
      swatches(panel, game, STONE_COLORS, castle.stone, 'Stone', (i) => game.setCastle('stone', i));
      break;
    case 'roof':
      swatches(panel, game, ROOF_COLORS, castle.roof, 'Roof', (i) => game.setCastle('roof', i));
      break;
    case 'flag':
      swatches(panel, game, PAINT_COLORS, castle.flag, 'Flag', (i) => game.setCastle('flag', i));
      break;
    case 'emblem':
      pages(panel, game, [...EMBLEMS.keys()], (grid, i) => {
        button(grid, { title: EMBLEMS[i], image: emblemImage(i), active: castle.emblem === i }, () => game.setCastle('emblem', i));
      });
      break;
    case 'door':
      pages(panel, game, [...DOORS.keys()], (grid, i) => {
        button(grid, { title: DOORS[i], image: doorImage({ ...castle, door: i }), active: castle.door === i }, () => game.setCastle('door', i));
      });
      break;
  }
}

function savesPanel(panel, game) {
  const marks = ['✿', '★', '☾'];
  for (let slot = 0; slot < SLOT_COUNT; slot++) {
    const { status, state } = game.slots.read(slot);
    const empty = status === 'empty';
    const card = element('div', `slot${slot === game.activeSlot ? ' current' : ''}`, panel);
    element('span', 'mark', card).textContent = marks[slot];
    const open = () => (empty ? game.newSlot(slot) : game.loadSlot(slot));
    button(card, {
      title: empty ? 'Start a new home' : status === 'ok' ? 'Open this home' : 'This save cannot be opened',
      image: state ? homeImage(state.house_style) : undefined,
      icon: state ? undefined : empty ? 'new' : 'cancel',
      disabled: status === 'corrupt',
      className: 'preview',
    }, open);
    button(card, { title: 'Save here', icon: 'save' }, () => game.saveTo(slot));
    button(card, { title: empty ? 'Start a new home' : 'Load this save', icon: empty ? 'new' : 'load', disabled: status === 'corrupt' }, open);
  }
  button(panel, { title: 'Back to playing', icon: 'walk', className: 'wide' }, () => game.setMode('explore'));
}

export function createPanel(panel, game) {
  panel.replaceChildren();
  if (game.mode === 'saves') savesPanel(panel, game);
  else if (game.mode === 'decorate') decoratePanel(panel, game);
  else {
    button(panel, { title: 'Decorate', icon: 'paint', className: 'big' }, () => game.setMode('decorate'));
  }
}
