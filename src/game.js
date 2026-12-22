// The rules of the kingdom: walking, decorating, dressing up, and the pet.
// Nothing here touches the page, so the whole game can be checked without a browser.
import {
  CASTLE_ITEMS, CATALOG, COMMUNITY_ITEMS, DEFAULT_CASTLE, DEFAULT_OUTFIT, DEFAULT_PET, GAME_ITEMS, GRID, INDOOR_ITEMS, OUTDOOR_ITEMS, PET_TYPES, PLAYGROUND_ITEMS, ROOMS, SKIN_COLORS, VILLAGER_NAMES, WALL_ITEMS, WALL_Y,
} from './data.js';
import { castleMethods } from './castle.js';
import {
  add, distance, encloses, grow, hasPoint, intersects, moveToward, normalize, rect, v,
} from './geometry.js';
import { WalkGrid, cellOf } from './navigation.js';
import { OUTFIT_COUNTS, PET_COUNTS, cleanName, saveMethods } from './saves.js';
import { villagerMethods } from './villagers.js';
import { PARK_OBSTACLES, parkMethods } from './park.js';
import { playMethods } from './play.js';
import { POOL_OBSTACLES, poolMethods } from './pool.js';

const WORLD = rect(24, 116, 904, 596);
const COTTAGE_DOOR = v(448, 400);
const PATH_END = v(872, 512);
const PLAYGROUND_GATE = rect(420, 144, 88, 48);
const EXIT_DOOR = rect(416, 642, 96, 46);
const BOTTOM_GATE = rect(416, 624, 96, 64);
// Doorways added after people had already decorated: saved items there are moved, not lost.
const POOL_DOOR = rect(808, 344, 56, 64);
const POOL_GATE = rect(48, 184, 80, 96);
const NEW_DOORWAYS = { playground: BOTTOM_GATE, community: POOL_DOOR };
const TALL_ITEMS = ['tree', 'pinetree', 'appletree', 'palm', 'gazebo', 'arch', 'swing'];
const ROOM_NAMES = { garden: 'THE ROYAL GARDEN', house: 'PETAL COTTAGE', community: 'COMMUNITY CENTER', playground: 'COMMUNITY PLAYGROUND', park2: 'BLUEBELL PARK', pool: 'COMMUNITY POOL' };
const ROOM_ITEMS = { garden: OUTDOOR_ITEMS, house: [...INDOOR_ITEMS, ...CASTLE_ITEMS, ...WALL_ITEMS], community: COMMUNITY_ITEMS, playground: PLAYGROUND_ITEMS, park2: PLAYGROUND_ITEMS, pool: PLAYGROUND_ITEMS };
const WELCOMES = {
  garden: 'A little fresh air and a lot of possibility.',
  house: 'Home, sweet home.',
  community: 'Welcome to the community center! Make a space for everyone.',
  playground: 'Welcome to the community playground! Slide, swing, and play.',
  park2: 'Welcome to Bluebell Park! Climb, slide, and swing.',
  pool: "Welcome to the pool! Let's swim.",
};
const isOutdoors = (place) => ['garden', 'playground', 'park2', 'pool'].includes(place);

export class Game {
  // `ui` receives notify(message) and refresh(); isTyping() pauses the walking keys.
  constructor(storage, ui = {}) {
    this.storage = storage;
    this.ui = ui;
    this.keys = new Set();
    this.mouse = v(0, 0);
    this.visitors = [];
    this.heldOriginal = null;
    this.selected = '';
    this.activeSlot = 0;
    this.autosaveAllowed = true;
    this.mode = 'explore';
    this.gameTimes = new Map();
    this.resetKingdom();
  }

  start() {
    this.setupSaveSlots();
    const loaded = this.loadGame();
    this.autosaveAllowed = loaded || !this.slotExists(this.activeSlot);
    this.seedVisitors();
    if (!this.canWalk(this.playerPos)) this.playerPos = this.nearestOpenPoint(this.playerPos, this.room);
    this.resetPetPosition();
    if (this.autosaveAllowed) {
      this.refresh();
      this.notify('Welcome, Princess! Your little kingdom is yours to make.');
    } else {
      this.setMode('saves');
      this.notify("This save couldn't be opened. Choose another slot, or save a new kingdom.");
    }
  }

  notify(message) {
    this.ui.notify?.(message);
  }

  refresh() {
    this.ui.refresh?.();
  }

  resetKingdom() {
    this.cancelPlacement();
    this.seedDefaults();
    this.seedVillagerProfiles();
    Object.assign(this, {
      princessName: 'Princess Petal', outfit: { ...DEFAULT_OUTFIT }, pet: { ...DEFAULT_PET }, houseStyle: { floor: 0, wall: 0 }, communityStyle: { floor: 3, wall: 3 },
      castle: { ...DEFAULT_CASTLE }, night: false, room: 'garden', playerPos: v(448, 416), facing: 1, walkTime: 0, isWalking: false, undoItems: null, undoRoom: '',
      paintIndex: -1, catalogPage: 0, wardrobePage: 0, petPage: 0, villagerPage: 0, decorTab: 'items', wardrobeTab: 'dress_style', petTab: 'type', villagerTab: 'roster',
      petPos: v(480, 448), petPath: [], petRepath: 0, petWalkTime: 0, petMoving: false, petLove: 0,
      selectedVillager: 0, nextCupColor: 0, nextIcecreamFlavor: 0, autosaveTimer: 0,
    });
    this.gameTimes.clear();
    this.resetPlay();
  }

  seedDefaults() {
    const place = (list) => list.map(([id, x, y]) => this.item(id, x, y));
    this.decorations = {
      house: place([['rug', 464, 432], ['sofa', 464, 304], ['table', 464, 432], ['bed', 752, 288], ['shelf', 240, 240], ['plant', 816, 592], ['lamp', 656, 240], ['bathtub', 256, 560]]),
      garden: place([['flowers', 208, 432], ['flowers', 624, 432], ['bench', 240, 592], ['tree', 112, 544], ['lantern', 592, 336], ['mushrooms', 688, 592]]),
      community: place([
        ['pingpong', 304, 352], ['pool_table', 592, 400], ['pinball', 784, 304], ['snack_counter', 240, 240], ['jukebox', 704, 256], ['bulletin', 464, 272], ['game_rug', 560, 544],
        ['dartboard', 816, 432], ['balloons', 144, 256], ['sofa', 240, 560], ['table', 240, 464], ['plant', 816, 592], ['drink_station', 704, 544], ['chair', 400, 528],
        ['chair', 352, 608], ['chair', 800, 496], ['styling_station', 592, 272], ['icecream_cart', 144, 432],
      ]),
      playground: place([['slide', 320, 352], ['seesaw', 640, 352], ['merry_go_round', 464, 528], ['sandbox', 240, 592], ['swing', 704, 560], ['bench', 144, 432], ['tree', 800, 240], ['flags', 464, 240]]),
      park2: place([['tree', 92, 214], ['appletree', 368, 214], ['bench', 112, 640], ['flags', 384, 640]]),
      pool: place([['palm', 112, 600], ['palm', 848, 600], ['bench', 464, 640], ['flags', 304, 624]]),
    };
    this.navigationDirty = true;
  }

  seedVillagerProfiles() {
    this.villagerProfiles = VILLAGER_NAMES.map((name, index) => {
      const palette = index % 6;
      return {
        name,
        look: {
          dress: [2, 3, 8, 4, 1, 6][palette], hair: [2, 3, 6, 0, 8, 1][palette], skin: index % SKIN_COLORS.length, hairstyle: [4, 8, 6, 3, 2, 1][palette],
          dress_style: [1, 7, 8, 4, 3, 7][palette], accessory: [6, 0, 2, 4, 3, 0][palette], crown: false,
        },
      };
    });
  }

  item(id, x, y, turn = 0, color = -1) {
    return { id, x, y, turn, color };
  }

  /* ---------- Every frame ---------- */

  process(delta) {
    if (this.mode === 'saves') {
      this.isWalking = false;
      return;
    }
    const pressed = (...codes) => (codes.some((code) => this.keys.has(code)) ? 1 : 0);
    const direction = this.ui.isTyping?.() ? v(0, 0) : v(
      pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft'),
      pressed('KeyS', 'ArrowDown') - pressed('KeyW', 'ArrowUp'),
    );
    this.movePrincess(direction, delta);
    this.updateVisitors(delta);
    this.updatePlay(delta);
    this.updatePet(delta);
    this.autosaveTimer += delta;
    if (this.autosaveTimer >= 15) {
      this.saveGame();
      this.autosaveTimer = 0;
    }
  }

  movePrincess(direction, delta) {
    if (this.swim) {
      this.moveSwimmer(direction, delta);
      return;
    }
    if (this.ride) {
      this.moveRide(direction, delta);
      return;
    }
    this.isWalking = direction.x !== 0 || direction.y !== 0;
    if (this.isWalking) {
      this.walkTime += delta * 9;
      if (direction.x) this.facing = direction.x > 0 ? 1 : -1;
      const heading = normalize(direction);
      const step = 185 * delta;
      // Try each axis alone so she slides along walls and furniture.
      for (const next of [v(heading.x * step, 0), v(0, heading.y * step)]) {
        const target = add(this.playerPos, next);
        if (this.canWalk(target)) this.playerPos = target;
      }
    } else {
      this.walkTime = 0;
    }
    if (this.mode !== 'explore' || this.tryBoard(direction)) return;
    const exit = this.roomExits().find((entry) => entry.walk(direction, this.playerPos));
    if (exit) this.switchRoom(exit.to);
  }

  roomExits(place = this.room) {
    const centered = (p, reach) => Math.abs(p.x - 464) < reach;
    const bottom = (to, hint, click = EXIT_DOOR) => ({
      to, hint, click,
      near: (p) => p.y > 610 && centered(p, 85),
      walk: (d, p) => d.y > 0 && p.y > 640 && centered(p, 44),
    });
    const top = (to, hint) => ({
      to, hint, click: PLAYGROUND_GATE,
      near: (p) => p.y < 220 && centered(p, 85),
      walk: (d, p) => d.y < 0 && hasPoint(PLAYGROUND_GATE, p),
    });
    return {
      garden: [
        {
          to: 'community', hint: 'Walk right along the path to the community center', click: rect(856, 444, 72, 116),
          near: (p) => distance(p, PATH_END) < 60, walk: (d, p) => d.x > 0 && p.x >= 876 && p.y >= 480 && p.y <= 544,
        },
        {
          to: 'house', hint: `Walk up into the door to enter your ${this.castle.on ? 'castle' : 'cottage'}`, click: rect(400, 326, 90, 85),
          near: (p) => distance(p, COTTAGE_DOOR) < 70, walk: (d, p) => d.y < 0 && hasPoint(rect(404, 376, 76, 40), p),
        },
      ],
      house: [bottom('garden', 'Walk down through the door to step into the garden')],
      community: [
        bottom('playground', 'Walk down through the door to the community playground'),
        {
          to: 'pool', hint: 'Walk right through the door to the pool', click: rect(856, 328, 32, 96),
          near: (p) => p.x > 790 && Math.abs(p.y - 376) < 60, walk: (d, p) => d.x > 0 && p.x >= 836 && Math.abs(p.y - 376) < 32,
        },
      ],
      pool: [{
        to: 'community', hint: 'Walk left through the gate to the community center', click: rect(24, 184, 72, 96),
        near: (p) => distance(p, v(64, 232)) < 70, walk: (d, p) => d.x < 0 && p.x <= 76 && Math.abs(p.y - 232) < 40,
      }],
      playground: [top('community', 'Walk up through the gate to the community center'), bottom('park2', 'Walk down through the gate to Bluebell Park')],
      park2: [top('playground', 'Walk up through the gate to the playground')],
    }[place];
  }

  // The door or path the princess is standing beside, if any.
  nearbyExit() {
    return this.isBusy() ? null : this.roomExits().find((exit) => exit.near(this.playerPos)) ?? null;
  }

  hint() {
    const play = this.playHint();
    if (play) return play;
    const exit = this.nearbyExit();
    return exit ? `${exit.hint}     •     WASD / arrows  Walk` : 'WASD / arrows  Walk     •     B  Decorate     •     C  Dress up     •     Esc  Cancel';
  }

  /* ---------- Input ---------- */

  // Returns true when the key did something, so the page can ignore it.
  pressKey(code, command = false) {
    if (command) {
      if (code !== 'KeyZ') return false;
      this.undoEdit();
      return true;
    }
    const toggle = (mode) => this.setMode(this.mode === mode ? 'explore' : mode);
    const actions = {
      KeyE: () => this.useNearby(),
      KeyB: () => toggle('decorate'),
      KeyC: () => toggle('dress'),
      KeyP: () => toggle('pet'),
      KeyV: () => this.openVillagerStyling(),
      KeyR: () => this.rotateSelection(),
      Escape: () => {
        if (this.ride?.kind === 'swing') this.leaveRide();
        this.setMode('explore');
      },
      F5: () => this.saveToSlot(this.activeSlot),
      F6: () => toggle('saves'),
      F9: () => this.loadSlot(this.activeSlot),
    };
    actions[code]?.();
    return code in actions;
  }

  useNearby() {
    if (this.useWhileBusy()) return;
    const spot = this.nearbySpot();
    if (spot) {
      spot.use();
      return;
    }
    if (this.decorations[this.room].some((data) => data.id === 'styling_station' && distance(this.playerPos, data) < 80)) {
      this.openVillagerStyling();
      return;
    }
    const exit = this.nearbyExit();
    if (exit) this.switchRoom(exit.to);
  }

  click(pos) {
    if (this.mode === 'saves' || !hasPoint(WORLD, pos)) return;
    if (this.mode === 'decorate') {
      this.editAt(pos);
      return;
    }
    if (this.clickPlay(pos)) return;
    const exit = !this.isBusy() && this.roomExits().find((entry) => hasPoint(entry.click, pos));
    if (exit) return this.switchRoom(exit.to);
    if (this.decorations[this.room].some((data) => data.id === 'styling_station' && hasPoint(rect(data.x - 44, data.y - 75, 88, 110), pos))) return this.openVillagerStyling();
    if (this.pet.enabled && distance(pos, add(this.petPos, v(0, -18))) < 30) this.petLove = 3;
    for (const guest of this.visitors) {
      if (guest.room === this.room && distance(pos, add(this.guestDrawPosition(guest), v(0, -25))) < 30) guest.wave = 3;
    }
    for (const friend of this.friendsHere()) {
      if (distance(pos, add(this.friendPos(friend), v(0, -25))) < 30) friend.wave = 3;
    }
  }

  rightClick() {
    if (this.mode === 'saves') return;
    this.cancelPlacement();
    this.refresh();
  }

  greetEveryone() {
    for (const guest of this.visitors) if (guest.room === this.room) guest.wave = 3;
    for (const friend of this.friendsHere()) friend.wave = 3;
  }

  /* ---------- Space ---------- */

  roomBounds(place = this.room) {
    return isOutdoors(place) ? rect(48, 144, 848, 544) : rect(96, 216, 768, 448);
  }

  fixedObstacles(place = this.room) {
    if (place === 'garden') return [rect(112, 165, 384, 218), rect(704, 144, 192, 192)];
    if (place === 'pool') return POOL_OBSTACLES;
    return place === 'park2' ? PARK_OBSTACLES : [];
  }

  protectedPaths(place = this.room) {
    if (place === 'garden') return [rect(400, 376, 96, 64), rect(864, 472, 32, 80)];
    if (place === 'playground') return [PLAYGROUND_GATE, BOTTOM_GATE];
    if (place === 'community') return [rect(416, 600, 96, 64), POOL_DOOR];
    if (place === 'pool') return [POOL_GATE];
    return [place === 'park2' ? PLAYGROUND_GATE : rect(416, 600, 96, 64)];
  }

  roomItems(place = this.room) {
    return ROOM_ITEMS[place];
  }

  roomName() {
    return this.isCastleHall() ? 'PETAL CASTLE' : ROOM_NAMES[this.room];
  }

  currentStyle() {
    return this.room === 'community' ? this.communityStyle : this.houseStyle;
  }

  entrance(place) {
    return { garden: v(448, 416), playground: v(464, 200), park2: v(464, 200), pool: v(96, 232) }[place] ?? v(464, 632);
  }

  // Where she appears, given the door she came through.
  arrival(place, previous) {
    if (place === 'garden' && previous === 'community') return PATH_END;
    if (place === 'playground' && previous === 'park2') return v(464, 632);
    if (place === 'community' && previous === 'pool') return v(824, 376);
    return this.entrance(place);
  }

  blocksNewDoorway(data, place) {
    return Boolean(NEW_DOORWAYS[place]) && intersects(NEW_DOORWAYS[place], grow(this.itemRect(data), -2));
  }

  itemRect(data) {
    const { size } = CATALOG[data.id];
    const [w, h] = data.turn % 2 ? [size.y, size.x] : [size.x, size.y];
    return rect(data.x - w / 2, data.y - h / 2, w, h);
  }

  canWalk(pos, place = this.room) {
    return hasPoint(grow(this.roomBounds(place), -12), pos)
      && !this.fixedObstacles(place).some((obstacle) => hasPoint(grow(obstacle, 12), pos))
      && !this.decorations[place].some((data) => CATALOG[data.id].solid && hasPoint(grow(this.itemRect(data), 10), pos));
  }

  // avoidPeople is off while loading, when nobody has been positioned yet.
  canPlace(data, avoidPeople = true, place = this.room) {
    if (CATALOG[data.id].wall) return this.canHang(data, avoidPeople, place);
    const area = grow(this.itemRect(data), -2);
    if (!encloses(this.roomBounds(place), area)) return false;
    if (TALL_ITEMS.includes(data.id) && !encloses(WORLD, rect(data.x - 60, data.y - 96, 120, 144))) return false;
    if (this.fixedObstacles(place).some((obstacle) => intersects(obstacle, area))) return false;
    // Keep the doorway clear so decorating never locks the princess inside.
    if (this.protectedPaths(place).some((doorway) => intersects(doorway, area))) return false;
    if (!CATALOG[data.id].solid) return true;
    if (avoidPeople) {
      if (hasPoint(grow(area, 14), this.playerPos)) return false;
      const near = grow(area, 12);
      if (this.pet.enabled && hasPoint(near, this.petPos)) return false;
      if (this.visitors.some((guest) => guest.room === place && (hasPoint(near, guest.pos) || hasPoint(near, this.guestDrawPosition(guest))))) return false;
      if (this.friends.some((friend) => friend.room === place && hasPoint(near, friend.pos))) return false;
    }
    return !this.decorations[place].some((other) => CATALOG[other.id].solid && intersects(grow(this.itemRect(other), -2), area));
  }

  rebuildNavigation() {
    this.navigation = Object.fromEntries(ROOMS.map((place) => [place, new WalkGrid((pos) => this.canWalk(pos, place))]));
    for (const friend of this.friends) {
      // Pool friends are on chairs or in the water, not on the walking grid.
      if (friend.ride || friend.role) continue;
      Object.assign(friend, { path: [], state: 'rest' });
      if (!this.canWalk(friend.pos, friend.room)) friend.pos = this.nearestOpenPoint(friend.pos, friend.room);
    }
    for (const guest of this.visitors) {
      this.clearGuestActivity(guest);
      if (!this.canWalk(guest.pos, guest.room)) guest.pos = this.nearestOpenPoint(guest.pos, guest.room);
    }
    const live = new Set();
    for (const place of ROOMS) {
      for (const data of this.decorations[place]) if (GAME_ITEMS.includes(data.id) || data.id === 'swing') live.add(this.gameKey(data, place));
    }
    for (const key of [...this.gameTimes.keys()]) if (!live.has(key)) this.gameTimes.delete(key);
    this.petPath = [];
    this.petRepath = 0;
    if (this.pet.enabled && !this.canWalk(this.petPos)) this.petPos = this.nearestOpenPoint(this.petPos, this.room);
    this.navigationDirty = false;
  }

  nearestOpenPoint(pos, place) {
    return this.navigation[place].nearestOpen(pos);
  }

  switchRoom(destination = this.room === 'garden' ? 'house' : 'garden') {
    if (!ROOMS.includes(destination)) return;
    this.cancelPlacement();
    const previous = this.room;
    this.room = destination;
    this.catalogPage = 0;
    this.decorTab = 'items';
    this.ride = null;
    this.swim = null;
    this.playerPos = this.arrival(destination, previous);
    this.resetPetPosition();
    this.refresh();
    this.notify(WELCOMES[destination]);
    this.saveGame();
  }

  /* ---------- Decorating ---------- */

  snapToGrid(pos) {
    return v((Math.floor(pos.x / GRID) + 0.5) * GRID, (Math.floor(pos.y / GRID) + 0.5) * GRID);
  }

  previewItem(pos = this.mouse) {
    const spot = this.snapToGrid(pos);
    // Hangings slide along the back wall in half steps, so they fit between windows, and never turn.
    if (CATALOG[this.selected].wall) return this.item(this.selected, Math.round(pos.x / 16) * 16, pos.y < 250 ? WALL_Y : spot.y, 0, this.paintIndex);
    return this.item(this.selected, spot.x, spot.y, this.turn, this.paintIndex);
  }

  rememberEdit() {
    this.undoItems = structuredClone(this.decorations[this.room]);
    this.undoRoom = this.room;
  }

  editAt(pos) {
    if (this.selected && this.tool === 'place') this.placeAt(pos);
    else if (this.tool === 'move' || this.tool === 'remove') this.pickAt(pos);
  }

  placeAt(pos) {
    const data = this.previewItem(pos);
    if (!this.canPlace(data)) {
      this.notify(CATALOG[data.id].wall ? 'Hang it on a clear bit of the back wall.' : 'Try a clear space. Keep the doorway open!');
      return;
    }
    if (!this.heldOriginal) this.rememberEdit();
    this.decorations[this.room].push(data);
    this.navigationDirty = true;
    if (this.heldOriginal) {
      this.heldOriginal = null;
      this.selected = '';
      this.tool = 'move';
      this.refresh();
    }
    this.notify('A lovely touch! Keep decorating, or right-click to finish.');
    this.saveGame();
  }

  pickAt(pos) {
    const items = this.decorations[this.room];
    const index = items.findLastIndex((data) => this.isShown(data) && hasPoint(this.itemRect(data), pos));
    if (index < 0) return;
    this.rememberEdit();
    const [data] = items.splice(index, 1);
    this.navigationDirty = true;
    if (this.tool === 'move') {
      Object.assign(this, { heldOriginal: data, selected: data.id, turn: data.turn, paintIndex: data.color, tool: 'place' });
      this.notify('Click a new spot. R rotates; right-click puts it back.');
    } else {
      this.notify('Removed. You can always add it again.');
      this.saveGame();
    }
    this.refresh();
  }

  cancelPlacement() {
    if (this.heldOriginal) {
      this.decorations[this.room].push({ ...this.heldOriginal });
      this.navigationDirty = true;
      this.heldOriginal = null;
    }
    this.selected = '';
    this.turn = 0;
    this.tool = 'place';
  }

  undoEdit() {
    this.cancelPlacement();
    if (!this.undoRoom) {
      this.notify('Decorate something first, then undo your last edit.');
      return;
    }
    this.decorations[this.undoRoom] = this.undoItems;
    this.navigationDirty = true;
    this.undoRoom = '';
    this.undoItems = null;
    this.refresh();
    this.notify('Last decoration edit undone.');
    this.saveGame();
  }

  rotateSelection() {
    if (this.mode !== 'decorate' || !this.selected) return;
    if (CATALOG[this.selected].wall) {
      this.notify('Wall hangings stay the right way up.');
      return;
    }
    this.turn = (this.turn + 1) % 4;
    this.notify('Rotated a quarter turn.');
  }

  selectItem(id) {
    this.cancelPlacement();
    this.selected = id;
    this.decorTab = CATALOG[id].wall ? 'hangings' : 'items';
    this.refresh();
  }

  chooseTool(tool) {
    this.cancelPlacement();
    this.tool = tool;
    this.refresh();
  }

  choosePaint(index) {
    this.paintIndex = index;
    this.decorTab = CATALOG[this.selected]?.wall ? 'hangings' : 'items';
    this.refresh();
  }

  updateStyle(key, value) {
    this.currentStyle()[key] = value;
    this.saveGame();
    this.refresh();
  }

  /* ---------- Menus ---------- */

  setMode(mode) {
    if (this.isBusy() && !['explore', 'saves'].includes(mode)) {
      this.notify(this.swim ? 'Get out of the water first!' : 'Hop off first, then you can do that!');
      return;
    }
    this.cancelPlacement();
    this.mode = mode;
    if (mode === 'pet' && !this.pet.enabled) this.callPet();
    else this.refresh();
  }

  toggleNight() {
    this.night = !this.night;
    this.saveGame();
    this.refresh();
  }

  setTab(category, tab) {
    this[{ decor: 'decorTab', dress: 'wardrobeTab', pet: 'petTab', villagers: 'villagerTab' }[category]] = tab;
    // Colors return to the same catalog page; the other menus start over.
    if (category !== 'decor') this.changePage(category, 0);
    else this.refresh();
  }

  changePage(category, page) {
    this[{ decor: 'catalogPage', dress: 'wardrobePage', pet: 'petPage', villagers: 'villagerPage' }[category]] = page;
    this.refresh();
  }

  /* ---------- Dressing up ---------- */

  optionCount(category) {
    return category === 'pet' ? PET_COUNTS[this.petTab] : OUTFIT_COUNTS[category === 'dress' ? this.wardrobeTab : this.villagerTab];
  }

  updateOutfit(key, value) {
    this.outfit[key] = value;
    if (key === 'accessory') this.outfit.crown = value === 1;
    this.saveGame();
    this.refresh();
  }

  updatePrincessName(value) {
    this.princessName = cleanName(value, 'Princess Petal');
    this.saveGame();
  }

  openVillagerStyling() {
    this.villagerTab = 'roster';
    this.villagerPage = 0;
    this.setMode('villagers');
  }

  chooseVillager(index) {
    this.selectedVillager = index;
    this.setTab('villagers', 'dress_style');
  }

  updateVillagerLook(key, value) {
    const { look } = this.villagerProfiles[this.selectedVillager];
    look[key] = value;
    if (key === 'accessory') look.crown = value === 1;
    for (const guest of this.visitors) if (guest.profile === this.selectedVillager) guest.look = { ...look };
    this.saveGame();
    this.refresh();
  }

  updateVillagerName(value) {
    this.villagerProfiles[this.selectedVillager].name = cleanName(value, VILLAGER_NAMES[this.selectedVillager]);
    this.saveGame();
  }

  /* ---------- The pet ---------- */

  callPet() {
    this.pet.enabled = true;
    this.resetPetPosition();
    this.petLove = 3;
    this.notify("Your pet is here! Walk and they'll follow you.");
    this.saveGame();
    this.refresh();
  }

  choosePetOption(key, value) {
    const wasEnabled = this.pet.enabled;
    this.pet[key] = value;
    if (key !== 'enabled') this.pet.enabled = true;
    if (key === 'type') this.pet.color = PET_TYPES[value].color;
    if (!wasEnabled || key === 'type') this.resetPetPosition();
    this.petLove = this.pet.enabled ? 2 : 0;
    this.saveGame();
    this.refresh();
  }

  updatePetName(value) {
    this.pet.name = cleanName(value);
    this.saveGame();
  }

  choosePetName(value) {
    this.updatePetName(value);
    this.refresh();
  }

  resetPetPosition() {
    if (this.navigationDirty) this.rebuildNavigation();
    this.petPos = this.nearestOpenPoint(add(this.playerPos, v(36, 24)), this.room);
    this.petPath = [];
    this.petRepath = 0;
    this.petMoving = false;
  }

  updatePet(delta) {
    this.petMoving = false;
    this.petLove = Math.max(0, this.petLove - delta);
    if (!this.pet.enabled) return;
    if (this.navigationDirty) this.rebuildNavigation();
    const target = this.petTarget();
    if (distance(this.petPos, target) <= 44) {
      this.petPath = [];
      return;
    }
    this.petRepath -= delta;
    if (this.petRepath <= 0) {
      this.petRepath = 0.35;
      const grid = this.navigation[this.room];
      if (!grid.isOpen(cellOf(this.petPos))) this.petPos = this.nearestOpenPoint(this.petPos, this.room);
      const goal = grid.isOpen(cellOf(target)) ? target : this.nearestOpenPoint(target, this.room);
      this.petPath = grid.path(cellOf(this.petPos), cellOf(goal)).slice(1);
    }
    if (!this.petPath.length) return;
    const next = moveToward(this.petPos, this.petPath[0], 220 * delta);
    if (!this.canWalk(next)) {
      this.petRepath = 0;
      return;
    }
    this.petMoving = true;
    this.petWalkTime += delta * 10;
    this.petPos = next;
    if (distance(next, this.petPath[0]) < 1) this.petPath.shift();
  }
}

Object.assign(Game.prototype, castleMethods, villagerMethods, saveMethods, parkMethods, poolMethods, playMethods);
