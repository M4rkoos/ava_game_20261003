// The community pool: getting in, swimming, the water slide, and the pool toys.
// The layout here is shared with the drawing.
import { clamp, distance, hasPoint, moveToward, normalize, rect, v } from './geometry.js';
import { curve, startRide } from './rides.js';

export const WATER = rect(232, 300, 520, 250);
// Where a swimmer's middle may go, leaving room for the rest of her below.
export const SWIM = rect(260, 316, 464, 196);
export const DEEP_FROM = 490;
export const STEPS_DECK = v(208, 430);
const STEPS_IN = v(SWIM.x + 2, 430);
export const LADDER_DECK = v(778, 440);
const LADDER_IN = v(SWIM.x + SWIM.w - 2, 440);
export const SLIDE_FOOT = v(822, 318);
export const WATER_SLIDE = curve([v(800, 192), v(720, 184), v(790, 290), v(712, 318), v(668, 336), v(664, 352), v(660, 378)]);
const SLIDE_LANDING = v(660, 392);
export const CHAIRS = [v(330, 226), v(432, 226)];
export const FOUNTAIN = v(340, 352);
const RING_SPOTS = [v(530, 340), v(610, 500), v(700, 404)];
const SWIM_SPEED = 130;

export const POOL_OBSTACLES = [WATER, rect(760, 156, 124, 134), rect(294, 200, 176, 48), rect(136, 156, 92, 44)];

const swimsuit = (dress) => ({ dress_style: 9, dress, accessory: 0, crown: false });
const POOL_FRIENDS = [
  { name: 'Coral', role: 'lounge', chair: 0, look: { ...swimsuit(6), hair: 6, skin: 2, hairstyle: 1 } },
  { name: 'Pearl', role: 'lounge', chair: 1, look: { ...swimsuit(1), hair: 7, skin: 5, hairstyle: 2 } },
  { name: 'Marina', role: 'swim', start: v(380, 470), look: { ...swimsuit(10), hair: 10, skin: 4, hairstyle: 6 } },
  { name: 'Finn', role: 'swim', start: v(590, 420), look: { ...swimsuit(7), hair: 1, skin: 1, hairstyle: 8 } },
];

export const freshPoolToys = () => ({
  ball: { pos: v(390, 390), velocity: v(0, 0) }, float: v(560, 480), rings: RING_SPOTS.map((pos) => ({ pos, taken: false })), sparkle: 0, fountain: 0, splashes: [], time: 0,
});

const waterSlideRide = () => ({
  ...startRide('waterslide', [
    { points: [v(826, 306), v(826, 196), WATER_SLIDE[0]], speed: 90, pose: 'climb' },
    { points: WATER_SLIDE, speed: 120, gain: 190, pose: 'sit' },
    { points: [WATER_SLIDE.at(-1), SLIDE_LANDING], speed: 200, pose: 'sit' },
  ], STEPS_DECK, SLIDE_LANDING),
  intoWater: true,
});

// Mixed into Game. `this.swim` is null on dry land.
export const poolMethods = {
  seedPoolFriends() {
    return POOL_FRIENDS.map((friend, index) => ({
      ...friend, room: 'pool', pos: friend.role === 'swim' ? v(friend.start.x, friend.start.y) : v(CHAIRS[friend.chair].x, CHAIRS[friend.chair].y + 4),
      goal: null, ride: null, wait: index, wave: 0,
    }));
  },

  poolSpots() {
    return [
      { id: 'steps', at: STEPS_DECK, hit: rect(196, 396, 76, 70), hint: 'get in the water', use: () => this.getIn(STEPS_IN) },
      { id: 'ladder', at: LADDER_DECK, hit: rect(732, 404, 56, 70), hint: 'get in the water', use: () => this.getIn(LADDER_IN) },
      { id: 'waterslide', at: SLIDE_FOOT, also: [v(730, 280)], hit: rect(760, 156, 124, 176), moreHits: [rect(650, 170, 110, 220)], hint: 'go down the water slide', use: () => this.rideWaterSlide() },
    ];
  },

  splash(pos) {
    this.poolToys.splashes.push({ pos: v(pos.x, pos.y), age: 0 });
  },

  getIn(spot) {
    this.swim = { velocity: v(0, 0), floating: false };
    this.playerPos = v(spot.x, spot.y);
    this.petPath = [];
    this.petRepath = 0;
    this.splash(spot);
    this.notify('Splash! Swim with the arrows. Steps or ladder to get out.');
  },

  getOut(spot) {
    this.splash(this.playerPos);
    this.swim = null;
    this.playerPos = v(spot.x, spot.y);
    this.isWalking = false;
  },

  rideWaterSlide() {
    this.boardRide(waterSlideRide());
  },

  // The way out the swimmer is beside, if any.
  wayOut(reach = 40) {
    return [[STEPS_IN, STEPS_DECK], [LADDER_IN, LADDER_DECK]].find(([inside]) => distance(this.playerPos, inside) < reach)?.[1] ?? null;
  },

  floatNearby() {
    return distance(this.playerPos, this.poolToys.float) < 60;
  },

  toggleFloat() {
    const { swim, poolToys } = this;
    swim.floating = !swim.floating;
    swim.velocity = v(0, 0);
    if (swim.floating) {
      this.playerPos = v(poolToys.float.x, poolToys.float.y);
      this.notify('Float and drift. Press an arrow to hop off.');
    }
  },

  moveSwimmer(direction, delta) {
    const { swim } = this;
    const moving = direction.x !== 0 || direction.y !== 0;
    this.isWalking = moving;
    this.walkTime += delta * (moving ? 9 : 2);
    if (swim.floating) {
      if (!moving) return;
      swim.floating = false;
    }
    if (direction.x) this.facing = direction.x > 0 ? 1 : -1;
    // Ease toward the pressed direction, so letting go leaves a little glide.
    const heading = normalize(direction);
    const ease = Math.min(1, delta * 6);
    const { velocity } = swim;
    swim.velocity = v(velocity.x + (heading.x * SWIM_SPEED - velocity.x) * ease, velocity.y + (heading.y * SWIM_SPEED - velocity.y) * ease);
    this.playerPos = v(
      clamp(this.playerPos.x + swim.velocity.x * delta, SWIM.x, SWIM.x + SWIM.w),
      clamp(this.playerPos.y + swim.velocity.y * delta, SWIM.y, SWIM.y + SWIM.h),
    );
    const { x, y } = this.playerPos;
    if (direction.x < 0 && x <= SWIM.x + 2 && Math.abs(y - STEPS_IN.y) < 36) this.getOut(STEPS_DECK);
    else if (direction.x > 0 && x >= SWIM.x + SWIM.w - 2 && Math.abs(y - LADDER_IN.y) < 36) this.getOut(LADDER_DECK);
  },

  updatePoolToys(delta) {
    const toys = this.poolToys;
    toys.time += delta;
    toys.splashes = toys.splashes.filter((splash) => (splash.age += delta) < 0.7);

    const swimmers = this.friends.filter((friend) => friend.role === 'swim').map((friend) => friend.pos);
    if (this.swim) swimmers.push(this.playerPos);
    const { ball } = toys;
    for (const swimmer of swimmers) {
      if (distance(swimmer, ball.pos) >= 34) continue;
      const away = normalize(v(ball.pos.x - swimmer.x || 1, ball.pos.y - swimmer.y));
      ball.velocity = v(away.x * 150, away.y * 150);
    }
    const next = v(ball.pos.x + ball.velocity.x * delta, ball.pos.y + ball.velocity.y * delta);
    for (const [axis, low, high] of [['x', WATER.x + 16, WATER.x + WATER.w - 16], ['y', WATER.y + 16, WATER.y + WATER.h - 16]]) {
      if (next[axis] < low || next[axis] > high) ball.velocity[axis] *= -1;
      next[axis] = clamp(next[axis], low, high);
    }
    ball.pos = next;
    const slowing = Math.max(0, 1 - delta * 1.2);
    ball.velocity = v(ball.velocity.x * slowing, ball.velocity.y * slowing);

    if (this.swim?.floating) {
      toys.float = v(
        clamp(toys.float.x + Math.cos(toys.time * 0.5) * 16 * delta, SWIM.x, SWIM.x + SWIM.w),
        clamp(toys.float.y + Math.sin(toys.time * 0.7) * 10 * delta, SWIM.y, SWIM.y + SWIM.h),
      );
      this.playerPos = v(toys.float.x, toys.float.y);
    }

    if (toys.sparkle > 0) {
      toys.sparkle -= delta;
      if (toys.sparkle <= 0) for (const ring of toys.rings) ring.taken = false;
    } else if (this.swim) {
      for (const ring of toys.rings) {
        if (ring.taken || distance(this.playerPos, ring.pos) >= 30) continue;
        ring.taken = true;
        if (toys.rings.every((entry) => entry.taken)) {
          toys.sparkle = 2.5;
          this.notify('You found all three rings!');
        }
      }
    }

    toys.fountain = swimmers.some((swimmer) => distance(swimmer, FOUNTAIN) < 56) ? Math.min(1, toys.fountain + delta * 4) : Math.max(0, toys.fountain - delta * 2);
  },

  updatePoolFriend(friend, delta) {
    if (friend.role !== 'swim') return;
    if (!friend.goal) {
      friend.wait -= delta;
      if (friend.wait <= 0) friend.goal = v(SWIM.x + Math.random() * SWIM.w, SWIM.y + Math.random() * SWIM.h);
      return;
    }
    friend.pos = moveToward(friend.pos, friend.goal, 45 * delta);
    if (distance(friend.pos, friend.goal) < 1) Object.assign(friend, { goal: null, wait: 1 + Math.random() * 2 });
  },

  clickPool(pos) {
    if (this.swim) {
      // In the water, only the float ring and the ways out respond to clicks.
      if (hasPoint(rect(this.poolToys.float.x - 36, this.poolToys.float.y - 24, 72, 48), pos) && this.floatNearby()) this.toggleFloat();
      else {
        const spot = this.poolSpots().find((entry) => entry.id !== 'waterslide' && hasPoint(entry.hit, pos));
        if (!spot || !this.wayOut(60)) return false;
        this.getOut(this.wayOut(60));
      }
      return true;
    }
    return false;
  },
};
