// Bluebell Park: two swings, a small slide, and a tall play tower with games on
// the way up to the big blue slide. The layout here is shared with the drawing.
import { distance, hasPoint, rect, v } from './geometry.js';
import { curve, routeLength, routePoint, startRide, stepRide, swingSway } from './rides.js';
import { cellOf } from './navigation.js';

export const SWINGS = [v(186, 320), v(316, 320)];
const SWING_FRONT = SWINGS.map((spot) => v(spot.x, 374));
export const SMALL_SLIDE_FOOT = v(164, 562);
const SMALL_SLIDE_END = v(352, 556);
export const TOWER_FOOT = v(690, 660);
export const TOWER_ROUTE = [v(690, 646), v(690, 515), v(612, 505), v(560, 485), v(560, 385), v(652, 378), v(652, 250), v(708, 234)];
export const TOWER_LENGTH = routeLength(TOWER_ROUTE);
export const BIG_SLIDE = curve([v(708, 234), v(790, 232), v(826, 290), v(826, 350), v(826, 410), v(764, 428), v(744, 468), v(724, 508), v(768, 558), v(808, 598)]);
const BIG_SLIDE_END = v(808, 662);
export const TICTACTOE = v(642, 396);
export const ticTacToeCell = (i) => v(TICTACTOE.x + 18 + (i % 3) * 28, TICTACTOE.y + 20 + Math.floor(i / 3) * 29);
export const BEAD_STOPS = 5;
const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

// Each game: where she stands to use it, and the area that can be clicked.
export const TOWER_GAMES = [
  { id: 'tictactoe', at: v(625, 505), hit: rect(642, 396, 92, 98), hint: 'spin a tic-tac-toe block' },
  { id: 'spinners', at: v(560, 488), hit: rect(516, 440, 36, 74), hint: 'spin the color blocks' },
  { id: 'wheel', at: v(560, 388), hit: rect(530, 320, 60, 64), hint: "turn the ship's wheel" },
  { id: 'beads', at: v(625, 380), hit: rect(612, 328, 74, 48), hint: 'slide a bead' },
  { id: 'bell', at: v(652, 258), hit: rect(562, 170, 38, 46), hint: 'ring the bell' },
  { id: 'bigslide', at: v(708, 234), hit: rect(712, 190, 70, 70), hint: 'ride the big blue slide' },
];

export const PARK_OBSTACLES = [rect(132, 262, 240, 92), rect(136, 440, 200, 108), rect(516, 144, 364, 492)];

const PARK_FRIENDS = [
  { name: 'Pip', look: { dress: 3, hair: 2, skin: 1, hairstyle: 4, dress_style: 4, accessory: 0, crown: false }, plan: ['swing', 'smallslide', 'tower'], start: v(440, 400) },
  { name: 'Willow', look: { dress: 4, hair: 3, skin: 3, hairstyle: 6, dress_style: 1, accessory: 4, crown: false }, plan: ['tower', 'swing', 'smallslide'], start: v(420, 620) },
];

export const freshParkToys = () => ({
  tictactoe: Array(9).fill(''), nextBlock: 0, winning: [], spinners: [0, 1, 2], nextSpinner: 0, wheel: 0, wheelSpeed: 0, beads: [0, 2, 4], nextRow: 0, bell: 0, sparkle: {},
});

const smallSlideRide = () => startRide('smallslide', [
  { points: [v(164, 556), v(164, 452)], speed: 90, pose: 'climb' },
  { points: [v(164, 452), v(204, 456)], speed: 90, pose: 'climb' },
  { points: [v(204, 460), v(318, 534), v(SMALL_SLIDE_END.x, SMALL_SLIDE_END.y)], speed: 130, gain: 260, pose: 'sit' },
], SMALL_SLIDE_FOOT, SMALL_SLIDE_END);

const bigSlideRide = () => startRide('bigslide', [
  { points: BIG_SLIDE, speed: 120, gain: 130, pose: 'sit' },
  { points: [BIG_SLIDE.at(-1), BIG_SLIDE_END], speed: 140, pose: 'sit' },
], TOWER_FOOT, BIG_SLIDE_END);

// Mixed into Game.
export const parkMethods = {
  /* ---------- What the princess can use here ---------- */

  parkSpots() {
    return [
      ...SWINGS.map((spot, index) => ({ id: `swing${index}`, at: SWING_FRONT[index], hit: rect(spot.x - 56, spot.y - 84, 112, 118), hint: 'swing', use: () => this.sitOnSwing(index) })),
      { id: 'smallslide', at: SMALL_SLIDE_FOOT, also: [v(260, 428), v(260, 566), SMALL_SLIDE_END], hit: rect(138, 436, 200, 116), hint: 'go down the slide', use: () => this.rideSmallSlide() },
      { id: 'tower', at: TOWER_FOOT, hit: rect(656, 540, 70, 136), hint: 'climb the stairs', use: () => this.climbTower() },
    ];
  },

  swingTaken(index, except = null) {
    if (except !== this && this.ride?.kind === 'swing' && this.ride.index === index) return true;
    return this.friends.some((friend) => friend !== except && friend.ride?.kind === 'swing' && friend.ride.index === index);
  },

  swingRide(index) {
    const ride = startRide('swing', [{ points: [SWINGS[index]], speed: 0, pose: 'sit' }], SWING_FRONT[index]);
    ride.index = index;
    ride.pos = v(SWINGS[index].x, SWINGS[index].y + 2);
    return ride;
  },

  sitOnSwing(index) {
    if (this.swingTaken(index)) {
      this.notify('A friend is on that swing. Try the other one!');
      return;
    }
    this.boardRide(this.swingRide(index));
    this.notify('Wheee! Press an arrow or E to hop off.');
  },

  rideSmallSlide() {
    this.boardRide(smallSlideRide());
  },

  climbTower() {
    this.boardRide({ kind: 'tower', along: 0, pos: v(TOWER_ROUTE[0].x, TOWER_ROUTE[0].y), pose: 'climb', safe: TOWER_FOOT, end: TOWER_FOOT, time: 0 });
    this.notify('Up we go! Hold the up arrow to climb.');
  },

  nearestTowerGame() {
    let best = null;
    let reach = 55;
    for (const game of TOWER_GAMES) {
      const away = distance(this.ride.pos, game.at);
      if (away < reach) {
        best = game;
        reach = away;
      }
    }
    return best;
  },

  // Climbing by hand. Up always goes higher; sideways works on the landings.
  moveTower(direction, delta) {
    const ride = this.ride;
    const { tangent } = routePoint(TOWER_ROUTE, ride.along);
    const amount = direction.y ? -direction.y : direction.x * tangent.x + direction.y * tangent.y;
    if (amount < 0 && ride.along <= 0) {
      this.leaveRide();
      return;
    }
    this.isWalking = amount !== 0;
    if (amount) {
      this.walkTime += delta * 9;
      if (direction.x) this.facing = direction.x > 0 ? 1 : -1;
      ride.along = Math.min(TOWER_LENGTH, Math.max(0, ride.along + Math.sign(amount) * 120 * delta));
      ride.pos = routePoint(TOWER_ROUTE, ride.along).pos;
      // The top of the stairs is the top of the slide: down she goes.
      if (ride.along >= TOWER_LENGTH) this.playGame('bigslide');
    } else {
      this.walkTime = 0;
    }
  },

  /* ---------- The games ---------- */

  playGame(id, block = null) {
    const toys = this.parkToys;
    if (id === 'bigslide') {
      this.ride = bigSlideRide();
      this.notify('Wheee!');
    } else if (id === 'tictactoe') {
      const cell = block ?? toys.nextBlock;
      toys.tictactoe[cell] = { '': 'X', X: 'O', O: '' }[toys.tictactoe[cell]];
      if (block === null) toys.nextBlock = (cell + 1) % 9;
      toys.winning = WINS.filter(([a, b, c]) => toys.tictactoe[a] && toys.tictactoe[a] === toys.tictactoe[b] && toys.tictactoe[a] === toys.tictactoe[c]);
      if (toys.winning.length) {
        toys.sparkle.tictactoe = 2.5;
        this.notify('Three in a row! Sparkles!');
      }
    } else if (id === 'spinners') {
      const which = block ?? toys.nextSpinner;
      toys.spinners[which] = (toys.spinners[which] + 1) % 4;
      if (block === null) toys.nextSpinner = (which + 1) % 3;
      if (toys.spinners.every((value) => value === toys.spinners[0])) {
        toys.sparkle.spinners = 2.5;
        this.notify('The colors match!');
      }
    } else if (id === 'wheel') {
      toys.wheelSpeed = 9;
    } else if (id === 'beads') {
      const row = block ?? toys.nextRow;
      toys.beads[row] = (toys.beads[row] + 1) % BEAD_STOPS;
      if (block === null) toys.nextRow = (row + 1) % 3;
    } else if (id === 'bell') {
      toys.bell = 1.5;
      this.notify('Ding, ding!');
    }
  },

  clickTower(pos) {
    const game = TOWER_GAMES.find((entry) => hasPoint(entry.hit, pos));
    if (!game) return false;
    if (this.ride?.kind !== 'tower') {
      this.notify('Climb the stairs to play up there!');
    } else if (distance(this.ride.pos, game.at) > 150) {
      this.notify('Climb a little closer!');
    } else {
      let block = null;
      if (game.id === 'tictactoe') {
        const cells = Array.from({ length: 9 }, (_, i) => distance(pos, ticTacToeCell(i)));
        block = cells.indexOf(Math.min(...cells));
      } else if (game.id === 'spinners') {
        block = Math.min(2, Math.max(0, Math.floor((pos.y - 440) / 24)));
      } else if (game.id === 'beads') {
        block = Math.min(2, Math.max(0, Math.floor((pos.y - 334) / 13)));
      }
      this.playGame(game.id, block);
    }
    return true;
  },

  updateParkToys(delta) {
    const toys = this.parkToys;
    toys.bell = Math.max(0, toys.bell - delta);
    toys.wheel += toys.wheelSpeed * delta;
    toys.wheelSpeed = Math.max(0, toys.wheelSpeed - 4 * delta);
    for (const key of Object.keys(toys.sparkle)) toys.sparkle[key] = Math.max(0, toys.sparkle[key] - delta);
  },

  /* ---------- Friends who play too ---------- */

  seedParkFriends() {
    return PARK_FRIENDS.map((friend, index) => ({
      ...friend, room: 'park2', pos: v(friend.start.x, friend.start.y), path: [], ride: null, choice: 0, wait: 1 + index * 3, wave: 0, phase: 0, state: 'rest',
    }));
  },

  friendGoal(friend, activity) {
    if (activity === 'swing') {
      const index = [1, 0].find((i) => !this.swingTaken(i, friend));
      return index === undefined ? null : { spot: SWING_FRONT[index], index };
    }
    return { spot: activity === 'smallslide' ? SMALL_SLIDE_FOOT : TOWER_FOOT };
  },

  startFriendRide(friend) {
    if (friend.activity === 'swing') {
      if (this.swingTaken(friend.index, friend)) return false;
      friend.ride = this.swingRide(friend.index);
    } else if (friend.activity === 'smallslide') {
      friend.ride = smallSlideRide();
    } else {
      const stairs = { points: TOWER_ROUTE, speed: 85, pose: 'climb' };
      const down = bigSlideRide();
      friend.ride = startRide('climb', [stairs, ...down.legs], TOWER_FOOT, BIG_SLIDE_END);
    }
    friend.state = 'ride';
    return true;
  },

  updateParkFriend(friend, delta) {
    if (friend.state === 'ride') {
      const done = friend.ride.kind === 'swing' ? (friend.ride.time += delta) > 9 : stepRide(friend.ride, delta);
      if (done) {
        friend.pos = v(friend.ride.end.x, friend.ride.end.y);
        Object.assign(friend, { ride: null, state: 'rest', wait: 2 });
      }
      return;
    }
    if (friend.state === 'walk') {
      if (this.walkFriend(friend, delta)) return;
      if (distance(friend.pos, friend.goal) < 20 && this.startFriendRide(friend)) return;
      Object.assign(friend, { state: 'rest', wait: 2 });
      return;
    }
    friend.wait -= delta;
    if (friend.wait > 0) return;
    friend.activity = friend.plan[friend.choice % friend.plan.length];
    friend.choice += 1;
    const goal = this.friendGoal(friend, friend.activity);
    const grid = this.navigation[friend.room];
    if (!grid.isOpen(cellOf(friend.pos))) friend.pos = this.nearestOpenPoint(friend.pos, friend.room);
    const path = goal ? grid.path(cellOf(friend.pos), cellOf(goal.spot)) : [];
    if (path.length) Object.assign(friend, { goal: goal.spot, index: goal.index, path: [...path.slice(1), goal.spot], state: 'walk' });
    else friend.wait = 2;
  },

  swingOffsetFor(index) {
    const rider = this.ride?.kind === 'swing' && this.ride.index === index ? this.ride : this.friends.find((friend) => friend.ride?.kind === 'swing' && friend.ride.index === index)?.ride;
    return rider ? swingSway(rider.time) : v(0, 0);
  },
};
