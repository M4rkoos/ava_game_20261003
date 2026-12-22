// Using the things in the parks and pool: rides, swimming, and the friends there.
// Mixed into Game. Nothing here touches the page.
import { add, distance, grow, hasPoint, moveToward, rect, v } from './geometry.js';
import { TOWER_FOOT, TOWER_LENGTH, freshParkToys } from './park.js';
import { LADDER_DECK, STEPS_DECK, freshPoolToys } from './pool.js';
import { startRide, stepRide } from './rides.js';

const REACH = 60;

// A spot works from where she stands to use it, or from anywhere else around its equipment.
const inReach = (pos, spot, reach) => [spot.at, ...(spot.also ?? [])].some((at) => distance(pos, at) < reach) || Boolean(spot.beside?.(pos));

export const playMethods = {
  resetPlay() {
    this.ride = null;
    this.parkToys = freshParkToys();
    this.swim = null;
    this.poolToys = freshPoolToys();
    this.friends = [...this.seedParkFriends(), ...this.seedPoolFriends()];
  },

  // True while she cannot decorate, dress up, or use a door.
  isBusy() {
    return this.ride !== null || this.swim !== null;
  },

  // Where she is drawn, which differs from where she stands while on a ride.
  princessPos() {
    return this.ride ? this.ride.pos : this.playerPos;
  },

  playSpots() {
    const fixed = this.room === 'park2' ? this.parkSpots() : this.room === 'pool' ? this.poolSpots() : [];
    return [...fixed, ...this.rainbowSlideSpots()];
  },

  // Every rainbow slide she has placed can be ridden, wherever it is.
  rainbowSlideSpots() {
    return this.decorations[this.room].filter((data) => data.id === 'slide').map((data) => {
      const area = grow(this.itemRect(data), 40);
      return {
        id: 'rainbowslide', at: v(data.x, data.y + 40), hit: rect(data.x - 50, data.y - 50, 100, 100),
        beside: (pos) => hasPoint(area, pos), hint: 'go down the slide', use: () => this.rideRainbowSlide(data),
      };
    });
  },

  rideRainbowSlide(data) {
    if (this.navigationDirty) this.rebuildNavigation();
    // A point on the drawing of the slide, turned the same way the slide is.
    const on = (x, y) => {
      const [dx, dy] = [[x, y], [-y, x], [-x, -y], [y, -x]][data.turn % 4];
      return v(data.x + dx, data.y + dy);
    };
    const from = v(this.playerPos.x, this.playerPos.y);
    const ride = startRide('rainbowslide', [
      { points: [on(-30, 28), on(-30, -34), on(0, -34)], speed: 90, pose: 'climb' },
      { points: [on(0, -34), on(5, 30)], speed: 70, gain: 190, pose: 'sit' },
    ], from, this.nearestOpenPoint(on(5, 56), this.room));
    ride.depth = data.y + 0.5;
    this.boardRide(ride);
    this.notify('Wheee!');
  },

  nearbySpot() {
    if (this.isBusy() || this.mode !== 'explore') return null;
    return this.playSpots().find((spot) => inReach(this.playerPos, spot, REACH)) ?? null;
  },

  boardRide(ride) {
    this.ride = ride;
    this.playerPos = v(ride.safe.x, ride.safe.y);
    this.isWalking = false;
    this.walkTime = 0;
    this.petPath = [];
    this.petRepath = 0;
  },

  leaveRide(spot = this.ride.safe) {
    this.playerPos = v(spot.x, spot.y);
    this.ride = null;
    this.isWalking = false;
  },

  moveRide(direction, delta) {
    const { ride } = this;
    if (ride.kind === 'swing') {
      ride.time += delta;
      if (direction.x || direction.y) this.leaveRide();
    } else if (ride.kind === 'tower') {
      ride.time += delta;
      this.moveTower(direction, delta);
    } else {
      this.isWalking = ride.pose === 'climb';
      if (this.isWalking) this.walkTime += delta * 9;
      if (!stepRide(ride, delta)) return;
      this.leaveRide(ride.end);
      if (ride.intoWater) this.getIn(ride.end);
    }
  },

  // Walking onto the foot of the stairs starts the climb, like walking into a door.
  tryBoard(direction) {
    if (this.room === 'pool') {
      // Walking into the steps or ladder gets her into the water.
      const beside = (spot) => Math.abs(this.playerPos.x - spot.x) < 16 && Math.abs(this.playerPos.y - spot.y) < 30;
      const spot = this.poolSpots().find((entry) => (entry.id === 'steps' && direction.x > 0 && beside(STEPS_DECK)) || (entry.id === 'ladder' && direction.x < 0 && beside(LADDER_DECK)));
      spot?.use();
      return Boolean(spot);
    }
    if (this.room !== 'park2' || direction.y >= 0 || Math.abs(this.playerPos.x - TOWER_FOOT.x) > 30 || this.playerPos.y > 668 || this.playerPos.y < 630) return false;
    this.climbTower();
    return true;
  },

  // E while on something. Returns true when it did something.
  useWhileBusy() {
    if (this.swim) {
      const out = this.wayOut();
      if (this.swim.floating || (!out && this.floatNearby())) this.toggleFloat();
      else if (out) this.getOut(out);
      return true;
    }
    if (!this.ride) return false;
    if (this.ride.kind === 'swing') this.leaveRide();
    else if (this.ride.kind === 'tower') {
      const game = this.nearestTowerGame();
      if (game) this.playGame(game.id);
    }
    return true;
  },

  clickPlay(pos) {
    if (this.room === 'pool' && this.swim) return this.clickPool(pos);
    if (this.room === 'park2' && this.clickTower(pos)) return true;
    const spot = this.playSpots().find((entry) => [entry.hit, ...(entry.moreHits ?? [])].some((hit) => hasPoint(hit, pos)));
    if (!spot) return false;
    if (this.ride?.kind === 'swing') this.leaveRide();
    else if (this.isBusy()) return true;
    else if (!inReach(this.playerPos, spot, 130)) this.notify('Walk a little closer!');
    else spot.use();
    return true;
  },

  playHint() {
    if (this.ride?.kind === 'swing') return 'Press an arrow or E to hop off';
    if (this.ride?.kind === 'tower') {
      const game = this.nearestTowerGame();
      if (game) return `Press E to ${game.hint}`;
      return this.ride.along < TOWER_LENGTH ? 'Up arrow climbs     •     Down arrow goes back' : 'You reached the top!';
    }
    if (this.ride) return 'Wheee!';
    if (this.swim) {
      if (this.swim.floating) return 'Drifting     •     Press an arrow or E to hop off';
      if (this.wayOut()) return 'Press E to get out';
      return this.floatNearby() ? 'Press E to sit in the float ring' : 'WASD / arrows  Swim     •     Steps or ladder to get out';
    }
    const spot = this.nearbySpot();
    return spot ? `Press E to ${spot.hint}` : '';
  },

  // The pet waits beside whatever she is playing on.
  petTarget() {
    if (!this.isBusy()) return this.playerPos;
    return this.nearestOpenPoint(add(this.ride?.safe ?? STEPS_DECK, v(-40, 40)), this.room);
  },

  friendsHere() {
    return this.friends.filter((friend) => friend.room === this.room);
  },

  friendPos(friend) {
    return friend.ride ? friend.ride.pos : friend.pos;
  },

  walkFriend(friend, delta) {
    if (!friend.path.length) return false;
    const next = moveToward(friend.pos, friend.path[0], 70 * delta);
    if (!this.canWalk(next, friend.room)) return false;
    friend.pos = next;
    friend.phase += delta * 7;
    if (distance(next, friend.path[0]) < 1) friend.path.shift();
    return friend.path.length > 0;
  },

  updatePlay(delta) {
    this.updateParkToys(delta);
    this.updatePoolToys(delta);
    if (this.navigationDirty) this.rebuildNavigation();
    for (const friend of this.friends) {
      friend.wave = Math.max(0, friend.wave - delta);
      if (friend.wave > 0 && !friend.ride) continue;
      if (friend.role) this.updatePoolFriend(friend, delta);
      else this.updateParkFriend(friend, delta);
    }
  },
};
