// Draws the kingdom each frame, and the little pictures on the buttons.
import { CATALOG } from './data.js';
import {
  artBounds, bindGame, drawFireflies, drawGarden, drawGrid, drawHouse, drawItem, drawPet, drawPetName, drawPlayground, drawPrincess, drawUiIcon, drawVillager, heart, setDrawingPicture,
} from './art.js';
import { drawGreatHall } from './castleArt.js';
import { drawPark2Ground, drawSmallSlide, drawSwing, drawTower, drawUseBubble } from './parkArt.js';
import { SWINGS, TOWER_GAMES } from './park.js';
import { drawChair, drawPoolGround, drawPoolToys, drawSplashes, drawSwimmer, drawWaterSlide } from './poolArt.js';
import { CHAIRS } from './pool.js';
import { SWIMSUIT } from './art.js';
import { distance, hasPoint, rect, v } from './geometry.js';
import {
  Batch, box, circle, createCamera, createRenderer, createView, ellipse, fillRect, line, resetTransform, setAlpha, setTransform, strokeRect, text, textVersion, textWidth,
} from './gfx.js';

export const STAGE = { w: 1280, h: 800 };
export const WORLD = rect(24, 116, 904, 596);
const SEATED = ['sitting', 'drinking', 'eating'];

export class KingdomView {
  constructor(game, canvas) {
    this.game = game;
    bindGame(game);
    this.renderer = createRenderer(canvas);
    this.camera = createCamera();
    this.camera.frame(0, 0, STAGE.w, STAGE.h);
    this.background = new Batch();
    this.foreground = new Batch();
    this.scene = createView(this.background, this.foreground);
    this.backgroundKey = '';
  }

  resize(pixelRatio) {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(STAGE.w, STAGE.h, false);
  }

  render() {
    const { game } = this;
    this.foreground.record(() => this.drawKingdom());
    // The room itself only changes with the location or palette.
    const style = game.currentStyle();
    const key = [game.room, style.floor, style.wall, ...Object.values(game.castle), textVersion()].join();
    if (key !== this.backgroundKey) {
      this.background.record(() => this.drawRoom());
      this.backgroundKey = key;
    }
    this.renderer.render(this.scene, this.camera);
  }

  drawRoom() {
    box(rect(20, 112, 912, 604), 'e0d9d6', 22);
    if (this.game.room === 'garden') drawGarden();
    else if (this.game.room === 'playground') drawPlayground();
    else if (this.game.room === 'park2') drawPark2Ground();
    else if (this.game.room === 'pool') drawPoolGround();
    else if (this.game.isCastleHall()) drawGreatHall(this.game.castle, this.game.houseStyle.floor);
    else drawHouse();
  }

  drawKingdom() {
    const { game } = this;
    const items = game.decorations[game.room];
    if (game.mode === 'decorate') drawGrid();
    const layers = items.filter((data) => game.isShown(data)).map((data) => ({ y: data.y, solid: CATALOG[data.id].solid, draw: () => drawItem(data), data }));
    const byDepth = (a, b) => a.y - b.y;
    // Rugs and small ground decorations sit beneath the princess and furniture.
    layers.filter((layer) => !layer.solid).sort(byDepth).forEach((layer) => layer.draw());
    const standing = layers.filter((layer) => layer.solid);
    // While she rides something, the equipment layer draws her.
    if (!game.isBusy()) standing.push({ y: game.playerPos.y, draw: () => drawPrincess(game.playerPos) });
    // A rainbow slide is a decoration, so its rider is layered just in front of it.
    if (game.ride?.kind === 'rainbowslide') standing.push({ y: game.ride.depth, draw: () => this.drawRidingPrincess() });
    if (game.room === 'park2') standing.push(...this.parkLayers());
    if (game.room === 'pool') standing.push(...this.poolLayers());
    for (const friend of game.friendsHere()) {
      if (!friend.ride && !friend.role) standing.push({ y: friend.pos.y, draw: () => this.drawFriend(friend) });
    }
    if (game.pet.enabled) standing.push({ y: game.petPos.y, draw: () => this.drawPetInWorld() });
    for (const guest of game.visitors) {
      if (guest.room !== game.room) continue;
      let depth = guest.pos.y;
      if (SEATED.includes(guest.activity) && items.includes(guest.seat)) depth = guest.seat.y + 0.5;
      if (guest.activity === 'bathing' && items.includes(guest.target)) depth = guest.target.y + 0.5;
      standing.push({ y: depth, draw: () => this.drawGuest(guest) });
    }
    standing.sort(byDepth).forEach((layer) => layer.draw());
    if (game.night && game.room === 'garden') this.drawNight(items);
    if (game.pet.enabled) drawPetName(v(game.petPos.x, game.petPos.y - 88), game.pet, 12);
    for (const friend of game.friendsHere()) this.drawFriendName(friend);
    const princess = game.princessPos();
    // Her name would cover the game she is playing.
    const playing = game.ride?.kind === 'tower' && game.nearestTowerGame();
    if (!playing) drawPetName(v(princess.x, princess.y - (game.swim ? 72 : 98)), { name: game.princessName, collar_color: game.outfit.dress }, 12);
    if (game.room === 'pool') drawSplashes(game.poolToys.splashes);
    this.drawUseHint();
    if (game.mode === 'decorate' && game.selected && hasPoint(WORLD, game.mouse)) this.drawPlacement();
    if (game.mode === 'dress') this.drawDressPreview();
    if (game.mode === 'pet') this.drawPetPreview();
    if (game.mode === 'villagers') this.drawVillagerPreview();
  }

  // Each piece of fixed equipment, followed by whoever is riding it.
  parkLayers() {
    const { game } = this;
    const riders = (matches) => {
      for (const friend of game.friends) if (friend.room === game.room && friend.ride && matches(friend.ride)) this.drawFriend(friend);
      if (game.ride && matches(game.ride)) this.drawRidingPrincess();
    };
    return [
      ...SWINGS.map((spot, index) => ({ y: spot.y + 25, draw: () => { drawSwing(index, game.swingOffsetFor(index)); riders((ride) => ride.kind === 'swing' && ride.index === index); } })),
      { y: 540, draw: () => { drawSmallSlide(); riders((ride) => ride.kind === 'smallslide'); } },
      { y: 636, draw: () => { drawTower(game.parkToys, performance.now() * 0.001); riders((ride) => ['tower', 'climb', 'bigslide'].includes(ride.kind)); } },
    ];
  }

  // Chairs, the slide, the toys, and everyone in the water.
  poolLayers() {
    const { game } = this;
    const toys = game.poolToys;
    const suit = { ...game.outfit, dress_style: SWIMSUIT };
    const layers = CHAIRS.map((chair, index) => ({
      y: chair.y + 20,
      draw: () => {
        drawChair(chair);
        for (const friend of game.friends) if (friend.role === 'lounge' && friend.chair === index) drawPrincess(friend.pos, friend.look, 0, true);
      },
    }));
    layers.push({
      y: 292,
      draw: () => {
        drawWaterSlide();
        if (game.ride?.kind !== 'waterslide') return;
        const { pos, seated } = this.riderPose(game.ride);
        drawPrincess(pos, suit, seated ? 0 : -1, seated);
      },
    });
    layers.push(...drawPoolToys(toys, game.swim?.floating));
    for (const friend of game.friends) {
      if (friend.role === 'swim') layers.push({ y: friend.pos.y, draw: () => drawSwimmer(friend.pos, friend.look, toys.time + friend.look.hair) });
    }
    if (game.swim) layers.push({ y: game.playerPos.y + 1, draw: () => drawSwimmer(game.playerPos, suit, toys.time, game.swim.floating) });
    return layers;
  }

  // Where a rider is drawn, their pose, and how far through a step they are.
  riderPose(ride) {
    const swinging = ride.kind === 'swing' ? this.game.swingOffsetFor(ride.index) : v(0, 0);
    return { pos: v(ride.pos.x + swinging.x, ride.pos.y + swinging.y), seated: ride.pose === 'sit' };
  }

  drawRidingPrincess() {
    const { game } = this;
    const { pos, seated } = this.riderPose(game.ride);
    drawPrincess(pos, null, seated ? 0 : -1, seated);
    if (game.ride.kind === 'bigslide') text(v(pos.x + 18, pos.y - 34), 'wheee!', 15, '3f5f96');
  }

  drawFriend(friend) {
    if (friend.ride) {
      const { pos, seated } = this.riderPose(friend.ride);
      drawPrincess(pos, friend.look, seated ? 0 : friend.ride.time * 9, seated);
    } else {
      drawPrincess(friend.pos, friend.look, friend.state === 'walk' && friend.wave <= 0 ? friend.phase : 0);
    }
  }

  drawFriendName(friend) {
    const { game } = this;
    const pos = game.friendPos(friend);
    // Swimmers sit low in the water, so their labels do too.
    const lift = friend.role === 'swim' ? 26 : 0;
    if (friend.wave > 0) heart(v(pos.x, pos.y - 87 + lift + Math.sin(friend.wave * 5) * 3), 9, 'ef9cb9');
    else if (distance(game.princessPos(), pos) < 110) drawPetName(v(pos.x, pos.y - 98 + lift), { name: friend.name, collar_color: friend.look.dress }, 12);
  }

  drawUseHint() {
    const { game } = this;
    if (game.mode !== 'explore') return;
    if (game.ride?.kind === 'tower') {
      const play = game.nearestTowerGame();
      if (play && TOWER_GAMES.includes(play)) drawUseBubble(v(play.hit.x + play.hit.w / 2, Math.max(140, play.hit.y - 26)));
      return;
    }
    const spot = game.nearbySpot();
    if (spot) drawUseBubble(v(spot.at.x, spot.at.y - 130));
  }

  drawPetInWorld() {
    const { game } = this;
    drawPet(game.petPos, game.pet, game.petMoving ? game.petWalkTime : 0);
    if (game.petLove > 0) heart(v(game.petPos.x, game.petPos.y - 82), 8, 'ec9ebf');
  }

  drawGuest(guest) {
    const { game } = this;
    const pos = game.guestDrawPosition(guest);
    drawVillager(guest);
    if (guest.wave > 0) {
      heart(v(pos.x, pos.y - 87 + Math.sin(guest.wave * 5) * 3), 9, 'ef9cb9');
    } else if (distance(game.playerPos, pos) < 110 || (game.mode === 'villagers' && guest.profile === game.selectedVillager)) {
      drawPetName(v(pos.x, pos.y - 98), { name: game.villagerProfiles[guest.profile].name, collar_color: guest.look.dress }, 12);
    }
  }

  drawNight(items) {
    box(WORLD, '#4944672e', 20);
    for (const data of items) {
      if (!['lantern', 'campfire'].includes(data.id)) continue;
      const pos = v(data.x, data.y - 13);
      ellipse(pos, v(45, 43), '#ffe7a31a');
      ellipse(pos, v(24, 22), '#ffe7a32e');
      circle(pos, 6, 'fff1bd');
    }
    drawFireflies();
  }

  drawPlacement() {
    const preview = this.game.previewItem();
    const valid = this.game.canPlace(preview);
    const area = this.game.itemRect(preview);
    fillRect(area, valid ? '#89bd8860' : '#da7a8860');
    strokeRect(area, valid ? '82ae82' : 'c56680', 2);
    setAlpha(0.65);
    drawItem(preview);
    setAlpha(1);
  }

  drawDressPreview() {
    box(rect(58, 478, 156, 204), 'fff7ee', 18, 'e5ccd8');
    text(v(72, 506), this.game.princessName, 12, 'a17f94');
    setTransform(v(136, 646), 0, 2);
    drawPrincess(v(0, 0));
    resetTransform();
  }

  drawPetPreview() {
    box(rect(58, 448, 224, 234), 'fff7ee', 18, 'e5ccd8');
    setTransform(v(170, 612), 0, 2.25);
    drawPet(v(0, 0), this.game.pet);
    resetTransform();
    drawPetName(v(170, 648), this.game.pet, 18);
  }

  drawVillagerPreview() {
    const profile = this.game.villagerProfiles[this.game.selectedVillager];
    box(rect(58, 448, 224, 234), 'fff7ee', 18, 'e5ccd8');
    setTransform(v(170, 642), 0, 2);
    drawPrincess(v(0, 0), profile.look, 0);
    resetTransform();
    text(v(170 - textWidth(profile.name, 16) * 0.5, 671), profile.name, 16, '805276');
  }
}

const PICTURE_MAX = { w: 300, h: 160 };
const PICTURE_BOUNDS = { princess: rect(-28, -83, 56, 98), pet: rect(-42, -75, 84, 92), slot: rect(-72, -84, 144, 108) };

// One small off-screen renderer paints every button picture, then copies it out.
export class PictureMaker {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.renderer = createRenderer(this.canvas, true);
    this.camera = createCamera();
    this.batch = new Batch();
    this.scene = createView(this.batch);
    this.resize(1);
  }

  resize(pixelRatio) {
    this.pixelRatio = pixelRatio;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(PICTURE_MAX.w, PICTURE_MAX.h, false);
    this.renderer.setScissorTest(true);
  }

  paint(target, kind, value, look, width, height) {
    const bounds = kind === 'item' ? artBounds(value) : PICTURE_BOUNDS[kind] ?? rect(-32, -32, 64, 64);
    const scale = Math.min((width - 12) / bounds.w, (height - 12) / bounds.h);
    const w = width / scale;
    const h = height / scale;
    this.camera.frame(bounds.x + bounds.w / 2 - w / 2, bounds.y + bounds.h / 2 - h / 2, w, h);
    setDrawingPicture(true);
    try {
      this.batch.record(() => this.draw(kind, value, look));
    } finally {
      setDrawingPicture(false);
    }
    // Viewports are measured from the bottom, so this fills the top-left corner.
    this.renderer.setViewport(0, PICTURE_MAX.h - height, width, height);
    this.renderer.setScissor(0, PICTURE_MAX.h - height, width, height);
    this.renderer.render(this.scene, this.camera);
    target.width = Math.round(width * this.pixelRatio);
    target.height = Math.round(height * this.pixelRatio);
    target.getContext('2d').drawImage(this.canvas, 0, 0, target.width, target.height, 0, 0, target.width, target.height);
  }

  draw(kind, value, look) {
    if (kind === 'item') {
      drawItem({ id: value, x: 0, y: 0, turn: 0, color: look?.color ?? -1 });
    } else if (kind === 'princess') {
      drawPrincess(v(0, 0), look, 0);
    } else if (kind === 'pet') {
      drawPet(v(0, 0), look);
    } else if (kind === 'icon') {
      drawUiIcon(value, look);
    } else if (look.empty) {
      drawUiIcon('house');
      line(v(34, -24), v(34, 0), '9ebaa4', 4);
      line(v(22, -12), v(46, -12), '9ebaa4', 4);
    } else {
      drawPrincess(v(look.pet.enabled ? -22 : 0, 8), look.outfit, 0);
      if (look.pet.enabled) drawPet(v(32, 8), look.pet);
    }
  }
}
