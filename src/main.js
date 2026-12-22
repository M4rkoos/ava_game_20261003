// Connects the game rules, the drawing, and the page.
import { Game } from './game.js';
import { FONT } from './gfx.js';
import { v } from './geometry.js';
import { KingdomView, PictureMaker, STAGE } from './scene.js';
import { Interface } from './ui.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('world');

function showProblem(message) {
  const problem = document.getElementById('problem');
  problem.textContent = message;
  problem.hidden = false;
}

// Private windows can turn storage off; the game still plays, but cannot be kept.
function openStorage() {
  try {
    window.localStorage.getItem('princess_petal_active_slot');
    return window.localStorage;
  } catch {
    showProblem('This browser is not letting the game save, so this kingdom will be gone when you close the page.');
    const memory = new Map();
    return { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
  }
}

async function start() {
  await document.fonts.load(FONT).catch(() => {});
  const pictures = new PictureMaker();
  const ui = new Interface(pictures);
  const game = new Game(openStorage(), ui);
  ui.attach(game);
  const view = new KingdomView(game, canvas);

  let ratio = 0;
  const fit = () => {
    const scale = Math.min(window.innerWidth / STAGE.w, window.innerHeight / STAGE.h);
    stage.style.transform = `translate(${(window.innerWidth - STAGE.w * scale) / 2}px, ${(window.innerHeight - STAGE.h * scale) / 2}px) scale(${scale})`;
    const next = Math.min(3, Math.max(1, scale * window.devicePixelRatio));
    if (next === ratio) return false;
    ratio = next;
    view.resize(ratio);
    pictures.resize(ratio);
    return true;
  };
  fit();
  game.start();

  let redraw = 0;
  window.addEventListener('resize', () => {
    // Repaint the button pictures once resizing settles, unless a name is being typed.
    if (!fit()) return;
    clearTimeout(redraw);
    redraw = setTimeout(() => ui.isTyping() || ui.refresh(), 150);
  });

  const toStage = (event) => {
    const bounds = canvas.getBoundingClientRect();
    return v(((event.clientX - bounds.left) * STAGE.w) / bounds.width, ((event.clientY - bounds.top) * STAGE.h) / bounds.height);
  };
  window.addEventListener('pointermove', (event) => {
    game.mouse = toStage(event);
  });
  canvas.addEventListener('pointerdown', (event) => {
    game.mouse = toStage(event);
    document.activeElement?.blur();
    if (event.button === 0) game.click(game.mouse);
    if (event.button === 2) game.rightClick();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (ui.isTyping()) return;
    const command = event.ctrlKey || event.metaKey;
    if (!command && !event.altKey) game.keys.add(event.code);
    if (event.code.startsWith('Arrow')) event.preventDefault();
    if (!event.repeat && !event.altKey && game.pressKey(event.code, command)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => game.keys.delete(event.code));
  window.addEventListener('blur', () => game.keys.clear());
  window.addEventListener('pagehide', () => game.saveGame());

  let last = performance.now();
  view.renderer.setAnimationLoop((time) => {
    // A sleeping tab should not make everyone leap across the room.
    const delta = Math.min(0.1, Math.max(0, (time - last) / 1000));
    last = time;
    game.process(delta);
    ui.update(delta);
    view.render();
  });
  // For peeking at the running game from the browser console.
  window.princessPetal = { game, view };
}

start().catch((error) => {
  console.error(error);
  showProblem('Princess Petal could not start. This browser may not support WebGL, or it may be turned off.');
});
