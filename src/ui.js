// The panels around the kingdom. Every choice is a picture, so no reading is needed.
import { CASTLE_COUNTS, CATALOG, DOOR_STYLES, EMBLEMS, FLOOR_COLORS, DRESS_COLORS, PAGE_SIZE, PET_NAMES, PET_NAME_LIMIT, PET_TYPES, SLOT_ICONS, VILLAGER_PAGE_SIZE, WALL_COLORS } from './data.js';
import { SLOT_COUNT, validatedOutfit, validatedPet } from './saves.js';

const PANEL_WIDTH = 276;
const TOAST_SECONDS = 4.5;
const SAMPLES = { community: 'pingpong', house: 'sofa' };
const MODES = [['explore', 'walk', 'Explore'], ['decorate', 'paint', 'Decorate'], ['dress', 'dress', 'Dress up'], ['pet', 'paw', 'Pets'], ['villagers', 'people', 'Customize villagers']];
const LOOK_TABS = [['dress_style', 'gown'], ['dress', 'palette'], ['hairstyle', 'hair'], ['hair', 'hair_color'], ['skin', 'skin'], ['accessory', 'crown']];
const PET_TABS = [['type', 'paw'], ['color', 'palette'], ['pattern', 'spots'], ['collar_color', 'collar'], ['collar_style', 'bow'], ['name', 'name_tag']];

const find = (id) => document.getElementById(id);
const titled = (key) => key.split('_').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');

function element(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

export class Interface {
  constructor(pictures) {
    this.pictures = pictures;
    this.sidebar = find('sidebar');
    this.toast = find('toast');
    this.toastTime = 0;
  }

  attach(game) {
    this.game = game;
  }

  isTyping() {
    return document.activeElement?.tagName === 'INPUT';
  }

  notify(message) {
    this.toast.textContent = message;
    this.toast.hidden = false;
    this.toastTime = TOAST_SECONDS;
  }

  update(delta) {
    if (this.toastTime > 0) {
      this.toastTime -= delta;
      this.toast.hidden = this.toastTime <= 0;
    }
    const hint = this.game.hint();
    if (hint !== this.hint) find('hint').textContent = this.hint = hint;
  }

  refresh() {
    const { game } = this;
    // Panels are rebuilt after each choice; keep keyboard users where they were.
    const buttons = () => [...document.querySelectorAll('button')];
    const focused = document.activeElement?.matches('button:focus-visible') ? buttons().indexOf(document.activeElement) : -1;
    const scroll = this.panelKey === this.currentPanel() ? this.sidebar.scrollTop : 0;
    this.panelKey = this.currentPanel();

    find('modes').replaceChildren(...MODES.map(([mode, icon, title]) => this.picture({
      value: icon, title, size: [92, 58], active: game.mode === mode, check: false,
      action: () => (mode === 'villagers' ? game.openVillagerStyling() : game.setMode(mode)),
    })));
    find('tools').replaceChildren(
      this.icon(game.castle.on ? 'house' : 'castle', game.castle.on ? 'Turn my castle back into a cottage' : 'Turn my home into a castle', [66, 58], () => game.toggleCastle()),
      this.icon(game.night ? 'sun' : 'moon', 'Sunrise / Moonlight', [66, 58], () => game.toggleNight()),
      this.icon('save', 'Save: choose one of three slots', [66, 58], () => game.setMode('saves')),
      this.icon('load', 'Load: open a saved kingdom', [66, 58], () => game.setMode('saves')),
    );
    const panels = { explore: 'explorePanel', decorate: 'decoratePanel', dress: 'dressPanel', pet: 'petPanel', villagers: 'villagerPanel', saves: 'savesPanel' };
    this.sidebar.replaceChildren(this.travelRow(), ...this[panels[game.mode]]());
    this.sidebar.scrollTop = scroll;
    find('location').textContent = game.roomName();
    find('save-status').textContent = `Auto-save · ${game.activeSlot + 1}`;
    if (focused >= 0) buttons()[focused]?.focus();
  }

  currentPanel() {
    const { game } = this;
    return [game.mode, game.room, game.decorTab, game.wardrobeTab, game.petTab, game.villagerTab].join();
  }

  /* ---------- Building blocks ---------- */

  picture({ kind = 'icon', value, look = null, title, size: [width, height], action, active = false, check = active }) {
    const canvas = document.createElement('canvas');
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    this.pictures.paint(canvas, kind, value, look, width, height);
    const button = element('button', [active && 'active', check && 'check'].filter(Boolean).join(' '), canvas);
    button.type = 'button';
    button.title = title;
    button.setAttribute('aria-label', title);
    button.setAttribute('aria-pressed', active);
    button.dataset.picture = kind;
    button.style.width = `${width}px`;
    button.style.height = `${height}px`;
    button.addEventListener('click', action);
    return button;
  }

  icon(value, title, size, action, active = false) {
    return this.picture({ value, title, size, action, active });
  }

  // Equal-width icon buttons that fill the panel.
  tabRow(entries, height) {
    const width = Math.floor((PANEL_WIDTH - 6 * (entries.length - 1)) / entries.length);
    return element('div', 'row', ...entries.map((entry) => this.picture({ size: [width, height], ...entry })));
  }

  pages(category, current, count) {
    const { game } = this;
    const go = (page) => () => game.changePage(category, (page + count) % count);
    const dots = Array.from({ length: count }, (_, index) => {
      const dot = element('button', index === current ? 'dot active' : 'dot', index === current ? '●' : '○');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Page ${index + 1}`);
      dot.style.cssText = 'width: 32px; height: 38px';
      dot.addEventListener('click', go(index));
      return dot;
    });
    return element('div', 'row tight center', this.icon('prev', 'Previous pictures', [44, 38], go(current - 1)), ...dots, this.icon('next', 'More pictures', [44, 38], go(current + 1)));
  }

  gallery(category, page, count, pageSize, build) {
    const start = page * pageSize;
    const indexes = Array.from({ length: Math.min(pageSize, count - start) }, (_, i) => start + i);
    return [element('div', 'grid', ...indexes.map(build)), this.pages(category, page, Math.ceil(count / pageSize))];
  }

  nameRow(icon, iconTitle, value, title, change, iconAction) {
    const input = element('input');
    Object.assign(input, { type: 'text', value, maxLength: PET_NAME_LIMIT, placeholder: title, title, autocomplete: 'off', spellcheck: false });
    input.setAttribute('aria-label', title);
    input.addEventListener('input', () => change(input.value));
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === 'Escape') input.blur();
      event.stopPropagation();
    });
    return element('div', 'row', this.icon(icon, iconTitle, [44, 44], iconAction ?? (() => input.focus())), input);
  }

  /* ---------- Panels ---------- */

  travelRow() {
    const { game } = this;
    const { room } = game;
    const go = (value, title, destination) => ({ value, title, action: () => game.switchRoom(destination) });
    // Every place except the one you are already in.
    return this.tabRow([
      go('house', 'My cottage', 'house'),
      go('garden', 'Garden', 'garden'),
      go('community', 'Community center', 'community'),
      go('playground', 'Community playground (under the center)', 'playground'),
      go('park2', 'Bluebell Park', 'park2'),
      go('pool', 'Community pool', 'pool'),
    ].filter((entry) => entry.value !== room)
      .map((entry) => (entry.value === 'house' && game.castle.on ? { ...entry, value: 'castle', title: 'My castle' } : entry)), 48);
  }

  explorePanel() {
    const { game } = this;
    return [
      this.icon('paint', 'Decorate', [PANEL_WIDTH, 116], () => game.setMode('decorate')),
      this.picture({ kind: 'princess', look: game.outfit, title: 'Dress up', size: [PANEL_WIDTH, 140], action: () => game.setMode('dress') }),
      this.picture({ kind: 'pet', look: game.pet, title: 'Choose and customize a pet', size: [PANEL_WIDTH, 112], action: () => game.setMode('pet') }),
      this.icon('heart', 'Say hello to a friend! Click someone walking around.', [PANEL_WIDTH, 70], () => game.greetEveryone()),
    ];
  }

  decoratePanel() {
    const { game } = this;
    const sample = SAMPLES[game.room] ?? 'flowers';
    const tab = (id, value, kind = 'icon') => ({ kind, value, title: titled(id), active: game.decorTab === id, action: () => game.setTab('decor', id) });
    const tabs = [tab('items', sample, 'item'), tab('color', 'palette')];
    if (game.isCastleHall()) tabs.splice(1, 0, tab('hangings', 'banner', 'item'));
    if (game.room === 'house' || game.room === 'community') tabs.push(tab('floor', 'floor'));
    if ((game.room === 'house' && !game.castle.on) || game.room === 'community') tabs.push(tab('wall', 'wall'));
    if (game.castle.on && (game.room === 'house' || game.room === 'garden')) tabs.push(tab('castle', 'castle'));
    const tool = (id, action) => this.icon(id, titled(id), [51, 42], action, game.tool === id);
    const tools = element(
      'div', 'row tight',
      tool('move', () => game.chooseTool('move')), tool('remove', () => game.chooseTool('remove')), tool('undo', () => game.undoEdit()),
      tool('rotate', () => game.rotateSelection()), tool('cancel', () => game.rightClick()),
    );
    return [this.tabRow(tabs, 44), tools, ...this.decorOptions(sample)];
  }

  decorOptions(sample) {
    const { game } = this;
    if (game.decorTab === 'items') {
      const ids = game.catalogIds();
      return this.gallery('decor', game.catalogPage, ids.length, PAGE_SIZE, (index) => {
        const id = ids[index];
        return this.picture({ kind: 'item', value: id, look: { color: game.paintIndex }, title: CATALOG[id].name, size: [86, 88], active: game.selected === id, action: () => game.selectItem(id) });
      });
    }
    if (game.decorTab === 'hangings') {
      return [element('div', 'grid', ...game.hangingIds().map((id) => this.picture({ kind: 'item', value: id, look: { color: game.paintIndex }, title: CATALOG[id].name, size: [86, 88], active: game.selected === id, action: () => game.selectItem(id) })))];
    }
    if (game.decorTab === 'castle') return this.castleOptions();
    if (game.decorTab === 'color') {
      const colors = [-1, ...DRESS_COLORS.keys()];
      return [element('div', 'grid', ...colors.map((index) => this.picture({
        kind: 'item', value: game.selected || sample, look: { color: index }, title: index < 0 ? 'Original color' : `Color ${index + 1}`, size: [86, 72], active: game.paintIndex === index, action: () => game.choosePaint(index),
      })))];
    }
    const surface = game.decorTab;
    const colors = surface === 'floor' ? FLOOR_COLORS : WALL_COLORS;
    return [element('div', 'grid', ...colors.map((_, index) => this.picture({
      value: surface, look: { index }, title: `Color ${index + 1}`, size: [86, 84], active: game.currentStyle()[surface] === index, action: () => game.updateStyle(surface, index),
    })))];
  }

  // Everything about how the castle looks, one group of pictures after another.
  castleOptions() {
    const { game } = this;
    const groups = [
      ['stone', (i) => `Stone color ${i + 1}`], ['roof', (i) => `Roof color ${i + 1}`], ['flag', (i) => `Flag color ${i + 1}`],
      ['emblem', (i) => EMBLEMS[i]], ['door', (i) => DOOR_STYLES[i]],
    ];
    return groups.map(([key, title]) => element('div', 'grid', ...Array.from({ length: CASTLE_COUNTS[key] }, (_, index) => this.picture({
      value: key, look: { index }, title: title(index), size: [86, 64], active: game.castle[key] === index, action: () => game.updateCastle(key, index),
    }))));
  }

  // Shared by the princess and her villagers.
  wardrobe(category, tab, page, pageSize, height, look, choose) {
    const { game } = this;
    const tabs = LOOK_TABS.map(([id, icon]) => this.icon(icon, titled(id), [86, 44], () => game.setTab(category, id), tab === id));
    return [
      element('div', 'grid', ...tabs),
      ...this.gallery(category, page, game.optionCount(category), pageSize, (index) => this.picture({
        kind: 'princess', look: { ...look, [tab]: index }, title: `${titled(tab)} ${index + 1}`, size: [86, height], active: look[tab] === index, action: () => choose(tab, index),
      })),
    ];
  }

  dressPanel() {
    const { game } = this;
    return [
      this.nameRow('name_tag', 'Your name', game.princessName, 'Your name', (value) => game.updatePrincessName(value)),
      ...this.wardrobe('dress', game.wardrobeTab, game.wardrobePage, PAGE_SIZE, 92, game.outfit, (key, value) => game.updateOutfit(key, value)),
    ];
  }

  villagerPanel() {
    const { game } = this;
    if (game.villagerTab === 'roster') {
      return [element('div', 'grid', ...game.villagerProfiles.map((profile, index) => this.picture({
        kind: 'princess', look: profile.look, title: profile.name, size: [132, 84], action: () => game.chooseVillager(index),
      })))];
    }
    const profile = game.villagerProfiles[game.selectedVillager];
    return [
      this.nameRow('people', 'Choose a different villager', profile.name, 'Villager name', (value) => game.updateVillagerName(value), () => game.openVillagerStyling()),
      ...this.wardrobe('villagers', game.villagerTab, game.villagerPage, VILLAGER_PAGE_SIZE, 100, profile.look, (key, value) => game.updateVillagerLook(key, value)),
    ];
  }

  petPanel() {
    const { game } = this;
    const { pet, petTab } = game;
    const tabs = PET_TABS.map(([id, icon]) => this.icon(icon, titled(id), [64, 44], () => game.setTab('pet', id), petTab === id));
    const heading = element('div', 'grid', ...tabs, this.icon('call_pet', 'Bring my pet here', [64, 44], () => game.callPet()));
    if (petTab === 'name') {
      const names = PET_NAMES.map(({ name, icon }) => this.icon(icon, name, [86, 92], () => game.choosePetName(name), pet.name === name));
      return [heading, this.nameRow('name_tag', 'Pet name', pet.name, 'Pet name', (value) => game.updatePetName(value)), element('div', 'grid', ...names)];
    }
    return [heading, ...this.gallery('pet', game.petPage, game.optionCount('pet'), PAGE_SIZE, (index) => {
      const look = { ...pet, [petTab]: index };
      if (petTab === 'type') look.color = PET_TYPES[index].color;
      return this.picture({
        kind: 'pet', look, title: petTab === 'type' ? PET_TYPES[index].name : `${titled(petTab)} ${index + 1}`, size: [86, 82], active: pet.enabled && pet[petTab] === index, action: () => game.choosePetOption(petTab, index),
      });
    })];
  }

  savesPanel() {
    const { game } = this;
    const cards = Array.from({ length: SLOT_COUNT }, (_, slot) => this.slotCard(slot));
    return [...cards, this.icon('walk', 'Back to playing', [PANEL_WIDTH, 40], () => game.setMode('explore'))];
  }

  slotCard(slot) {
    const { game } = this;
    const data = game.readSlot(slot);
    const exists = game.slotExists(slot);
    const open = () => (exists ? game.loadSlot(slot) : game.newSlot(slot));
    const title = exists ? 'Open this kingdom' : 'Start a new kingdom';
    const preview = { empty: !data, outfit: validatedOutfit(data?.outfit), pet: validatedPet(data?.pet) };
    const openButton = this.icon(exists ? 'load' : 'new', title, [62, 92], open);
    openButton.disabled = exists && !data;
    const card = element(
      'section', slot === game.activeSlot ? 'slot active' : 'slot',
      element('div', 'row', this.icon(SLOT_ICONS[slot], `Slot ${slot + 1}`, [38, 32], () => {}, slot === game.activeSlot), element('span', 'dots', '●'.repeat(slot + 1)), this.importButton(slot, exists)),
      element('div', 'row', this.picture({ kind: 'slot', look: preview, title, size: [110, 92], action: open }), this.icon('save', 'Save here', [62, 92], () => game.saveToSlot(slot)), openButton),
    );
    card.style.background = ['#faedf1', '#f8f0df', '#eee9f7'][slot];
    return card;
  }

  importButton(slot, exists) {
    return this.icon('load', 'Bring in a kingdom from a save file', [38, 32], () => {
      if (exists && !window.confirm(`Replace the kingdom in slot ${slot + 1} with one from a file? This can't be undone.`)) return;
      const picker = element('input');
      Object.assign(picker, { type: 'file', accept: '.json,application/json' });
      picker.addEventListener('change', async () => {
        if (picker.files.length) this.game.importSave(slot, await picker.files[0].text());
      });
      picker.click();
    });
  }
}
