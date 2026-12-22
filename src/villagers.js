// What the ten villagers do: wander, sit, play, bathe, and fetch treats.
import { CATALOG, CUP_COLORS, GAME_ITEMS, ICECREAM_COLORS, SEATS } from './data.js';
import { add, distance, moveToward, quarterTurn, v } from './geometry.js';
import { cellCenter, cellOf } from './navigation.js';

const STARTS = [v(328, 552), v(632, 504), v(568, 264), v(824, 488), v(328, 520), v(600, 360), v(176, 416), v(464, 304), v(720, 528), v(336, 496)];
const BUSY = ['sitting', 'playing', 'serving', 'drinking', 'bathing', 'serving_icecream', 'eating'];
const SEATED = ['sitting', 'drinking', 'eating'];
const between = (low, high) => low + Math.random() * (high - low);

function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Mixed into Game, which owns the decorations, walking grids, and visitors.
export const villagerMethods = {
  seedVisitors() {
    this.visitors = [];
    this.rebuildNavigation();
    this.visitors = STARTS.map((start, index) => {
      const room = index < 4 ? 'garden' : index < 6 ? 'house' : 'community';
      return {
        profile: index, room, pos: this.nearestOpenPoint(start, room), path: [], wait: index * 0.3, phase: index * 2, speed: 60 + (index % 6) * 4,
        look: { ...this.villagerProfiles[index].look }, wave: 0, activity: 'idle', task: 'wander', target: null, targetSlot: 0, seat: null, seatIndex: 0,
        cup: -1, icecream: -1, elapsed: 0, choice: index % 3,
      };
    });
  },

  clearGuestActivity(guest) {
    Object.assign(guest, { path: [], activity: 'idle', task: 'wander', target: null, seat: null, elapsed: 0, wait: 0.5 });
  },

  resourceBusy(guest, data, slot, seat) {
    return this.visitors.some((other) => other !== guest && other.room === guest.room
      && (seat ? other.seat === data && other.seatIndex === slot : other.target === data && other.targetSlot === slot));
  },

  // The open spot beside an object where a villager stands to use it, or null.
  interactionPoint(data, slot, task, place) {
    const { size } = CATALOG[data.id];
    const local = v(0, size.y * 0.5 + 22);
    if (SEATS[data.id]) local.x = ((slot + 0.5) * size.x) / SEATS[data.id] - size.x * 0.5;
    else if (task === 'play' && data.id !== 'pinball') Object.assign(local, v((size.x * 0.5 + 24) * (slot === 1 ? -1 : 1), 0));
    const grid = this.navigation[place];
    const sides = [local, v(-size.x * 0.5 - 22, 0), v(size.x * 0.5 + 22, 0), v(0, -size.y * 0.5 - 22)];
    for (const side of sides) {
      const candidate = add(data, quarterTurn(side, data.turn));
      const cell = cellOf(candidate);
      let closest = null;
      let best = 26;
      for (let x = cell.x - 2; x < cell.x + 3; x++) {
        for (let y = cell.y - 2; y < cell.y + 3; y++) {
          if (!grid.isOpen(v(x, y))) continue;
          const point = cellCenter(v(x, y));
          const away = distance(point, candidate);
          if (away <= best) {
            closest = point;
            best = away;
          }
        }
      }
      if (closest) return closest;
    }
    return null;
  },

  availableSeats(guest) {
    const choices = [];
    for (const data of this.decorations[guest.room]) {
      for (let slot = 0; slot < (SEATS[data.id] ?? 0); slot++) {
        if (!this.resourceBusy(guest, data, slot, true) && this.interactionPoint(data, slot, 'sit', guest.room)) choices.push({ data, slot });
      }
    }
    return shuffled(choices);
  },

  startGuestRoute(guest, data, task, slot = 0) {
    const goal = this.interactionPoint(data, slot, task, guest.room);
    if (!goal) return false;
    const grid = this.navigation[guest.room];
    if (!grid.isOpen(cellOf(guest.pos))) guest.pos = this.nearestOpenPoint(guest.pos, guest.room);
    const path = grid.path(cellOf(guest.pos), cellOf(goal));
    if (!path.length) return false;
    Object.assign(guest, { target: data, targetSlot: slot, task, activity: 'walking', elapsed: 0 });
    if (['sit', 'drink', 'eat'].includes(task)) Object.assign(guest, { seat: data, seatIndex: slot });
    guest.path = path.slice(1);
    if (!guest.path.length) {
      guest.pos = goal;
      this.arriveGuest(guest);
    }
    return true;
  },

  chooseGuestTask(guest, task) {
    const items = this.decorations[guest.room];
    if (['sit', 'drink', 'eat'].includes(task)) {
      return this.availableSeats(guest).some((seat) => this.startGuestRoute(guest, seat.data, task, seat.slot));
    }
    if (task === 'play') {
      for (const machine of shuffled(items.filter((data) => GAME_ITEMS.includes(data.id)))) {
        for (let slot = 0; slot < (machine.id === 'pingpong' ? 2 : 1); slot++) {
          if (!this.resourceBusy(guest, machine, slot, false) && this.startGuestRoute(guest, machine, 'play', slot)) return true;
        }
      }
      return false;
    }
    if (task === 'bath') {
      return items.some((tub) => tub.id === 'bathtub' && !this.resourceBusy(guest, tub, 0, false) && this.startGuestRoute(guest, tub, 'bath'));
    }
    // Reserve a reachable seat before collecting a treat, so nobody drinks standing up.
    const stationId = task === 'fetch' ? 'drink_station' : 'icecream_cart';
    for (const seat of this.availableSeats(guest)) {
      if (!this.startGuestRoute(guest, seat.data, 'drink', seat.slot)) continue;
      if (items.some((station) => station.id === stationId && !this.resourceBusy(guest, station, 0, false) && this.startGuestRoute(guest, station, task))) return true;
      this.clearGuestActivity(guest);
    }
    return false;
  },

  arriveGuest(guest) {
    guest.elapsed = 0;
    const [activity, low, high] = {
      sit: ['sitting', 7, 12], play: ['playing', 9, 15], fetch: ['serving', 1, 1], drink: ['drinking', 12, 18],
      bath: ['bathing', 14, 20], icecream: ['serving_icecream', 1, 1], eat: ['eating', 12, 18],
    }[guest.task] ?? ['idle', 1, 3];
    guest.activity = activity;
    guest.wait = between(low, high);
  },

  guestDrawPosition(guest) {
    const items = this.decorations[guest.room];
    if (guest.activity === 'bathing' && items.includes(guest.target)) return v(guest.target.x, guest.target.y);
    if (!SEATED.includes(guest.activity) || !items.includes(guest.seat)) return guest.pos;
    const { seat } = guest;
    const { size } = CATALOG[seat.id];
    let local = v(((guest.seatIndex + 0.5) * size.x) / SEATS[seat.id] - size.x * 0.5, seat.id === 'bed' ? 35 : 8);
    if (seat.id === 'swing') local = add(local, this.swingOffset(seat, guest.room));
    return add(seat, quarterTurn(local, seat.turn));
  },

  /* Machines and swings only move while somebody is using them. */

  gameKey(data, place) {
    return [place, data.id, data.x, data.y, data.turn].join(':');
  },

  gameAnimation(data, place = this.room) {
    return this.gameTimes.get(this.gameKey(data, place)) ?? 0;
  },

  swingOffset(data, place = this.room) {
    const sway = Math.sin(this.gameAnimation(data, place) * 1.8);
    return v(sway * 8, -Math.abs(sway) * 3);
  },

  gameIsPlaying(data) {
    return this.decorations[this.room].includes(data)
      && this.visitors.some((guest) => guest.room === this.room && guest.activity === 'playing' && guest.wave <= 0 && guest.target === data);
  },

  updateVisitors(delta) {
    if (this.navigationDirty) this.rebuildNavigation();
    for (const guest of this.visitors) this.updateGuest(guest, delta);
    const inUse = new Set();
    for (const guest of this.visitors) {
      if (guest.wave > 0) continue;
      const items = this.decorations[guest.room];
      if (guest.activity === 'playing' && items.includes(guest.target)) inUse.add(this.gameKey(guest.target, guest.room));
      else if (SEATED.includes(guest.activity) && guest.seat?.id === 'swing' && items.includes(guest.seat)) inUse.add(this.gameKey(guest.seat, guest.room));
    }
    for (const key of inUse) this.gameTimes.set(key, (this.gameTimes.get(key) ?? 0) + delta);
  },

  updateGuest(guest, delta) {
    guest.wave = Math.max(0, guest.wave - delta);
    if (guest.wave > 0) return;
    const items = this.decorations[guest.room];
    if (guest.target && (!items.includes(guest.target) || (guest.seat && !items.includes(guest.seat)))) this.clearGuestActivity(guest);
    if (BUSY.includes(guest.activity)) {
      guest.elapsed += delta;
      guest.wait -= delta;
      if (guest.wait <= 0) this.finishGuestActivity(guest);
      return;
    }
    if (guest.path.length) {
      const next = moveToward(guest.pos, guest.path[0], guest.speed * delta);
      if (!this.canWalk(next, guest.room)) {
        this.clearGuestActivity(guest);
        return;
      }
      guest.pos = next;
      guest.phase += delta * 7;
      if (distance(guest.pos, guest.path[0]) < 1) {
        guest.path.shift();
        if (!guest.path.length) this.arriveGuest(guest);
      }
      return;
    }
    guest.wait -= delta;
    if (guest.wait > 0) return;
    if (guest.cup >= 0 && this.chooseGuestTask(guest, 'drink')) return;
    if (guest.icecream >= 0 && this.chooseGuestTask(guest, 'eat')) return;
    const tasks = guest.room === 'community' ? ['sit', 'play', 'fetch', 'bath', 'icecream'] : ['sit', 'bath'];
    for (let offset = 0; offset < tasks.length; offset++) {
      const choice = (guest.choice + offset) % tasks.length;
      if (this.chooseGuestTask(guest, tasks[choice])) {
        guest.choice = (choice + 1) % tasks.length;
        return;
      }
    }
    this.wanderGuest(guest);
  },

  finishGuestActivity(guest) {
    if (guest.activity === 'serving' || guest.activity === 'serving_icecream') {
      const drink = guest.activity === 'serving';
      if (drink) {
        guest.cup = this.nextCupColor;
        this.nextCupColor = (this.nextCupColor + 1) % CUP_COLORS.length;
      } else {
        guest.icecream = this.nextIcecreamFlavor;
        this.nextIcecreamFlavor = (this.nextIcecreamFlavor + 1) % ICECREAM_COLORS.length;
      }
      if (!this.startGuestRoute(guest, guest.seat, drink ? 'drink' : 'eat', guest.seatIndex)) this.clearGuestActivity(guest);
      return;
    }
    if (guest.activity === 'drinking') guest.cup = -1;
    if (guest.activity === 'eating') guest.icecream = -1;
    this.clearGuestActivity(guest);
  },

  wanderGuest(guest) {
    const grid = this.navigation[guest.room];
    if (!grid.isOpen(cellOf(guest.pos))) guest.pos = this.nearestOpenPoint(guest.pos, guest.room);
    for (let attempt = 0; attempt < 12; attempt++) {
      const goal = v(Math.floor(between(4, 55)), Math.floor(between(14, 41)));
      const path = grid.path(cellOf(guest.pos), goal);
      if (path.length > 3) {
        Object.assign(guest, { path: path.slice(1), activity: 'walking', task: 'wander' });
        break;
      }
    }
    guest.wait = 1;
  },
};
