// The catalog, palettes, and starting choices. Names and ids are stored in saves.
import { v } from './geometry.js';

export const GRID = 32;
export const CATALOG = {
  sofa: { name: 'Rose sofa', size: v(96, 48), solid: true },
  bed: { name: 'Royal bed', size: v(80, 112), solid: true },
  table: { name: 'Tea table', size: v(64, 64), solid: true },
  chair: { name: 'Velvet chair', size: v(40, 48), solid: true },
  shelf: { name: 'Story shelf', size: v(80, 40), solid: true },
  plant: { name: 'Potted friend', size: v(40, 40), solid: true },
  rug: { name: 'Petal rug', size: v(112, 80), solid: false },
  lamp: { name: 'Golden lamp', size: v(32, 32), solid: true },
  flowers: { name: 'Flower patch', size: v(64, 32), solid: false },
  tree: { name: 'Blossom tree', size: v(64, 64), solid: true },
  bench: { name: 'Garden bench', size: v(96, 40), solid: true },
  fountain: { name: 'Wish fountain', size: v(80, 80), solid: true },
  lantern: { name: 'Little lantern', size: v(32, 32), solid: true },
  mushrooms: { name: 'Fairy mushrooms', size: v(48, 32), solid: false },
  hedge: { name: 'Heart hedge', size: v(64, 48), solid: true },
  stones: { name: 'Stepping stones', size: v(64, 32), solid: false },
  vanity: { name: 'Princess vanity', size: v(80, 48), solid: true },
  wardrobe: { name: 'Dress wardrobe', size: v(80, 48), solid: true },
  desk: { name: 'Writing desk', size: v(96, 48), solid: true },
  piano: { name: 'Little piano', size: v(96, 56), solid: true },
  fireplace: { name: 'Cozy fireplace', size: v(80, 48), solid: true },
  aquarium: { name: 'Fish tank', size: v(80, 48), solid: true },
  toybox: { name: 'Toy chest', size: v(64, 40), solid: true },
  teddy: { name: 'Teddy bear', size: v(40, 40), solid: true },
  catbed: { name: 'Sleeping kitten', size: v(64, 48), solid: true },
  heart_rug: { name: 'Heart rug', size: v(96, 80), solid: false },
  star_rug: { name: 'Star rug', size: v(96, 80), solid: false },
  cloud_rug: { name: 'Cloud rug', size: v(112, 64), solid: false },
  stool: { name: 'Round stool', size: v(40, 40), solid: true },
  dining_table: { name: 'Dinner for two', size: v(112, 64), solid: true },
  cupcake_cart: { name: 'Cupcake cart', size: v(80, 48), solid: true },
  mirror: { name: 'Standing mirror', size: v(48, 40), solid: true },
  easel: { name: "Artist's easel", size: v(48, 48), solid: true },
  harp: { name: 'Golden harp', size: v(48, 48), solid: true },
  globe: { name: 'World globe', size: v(40, 40), solid: true },
  basket: { name: 'Knitting basket', size: v(48, 40), solid: true },
  bathtub: { name: 'Bubble bath', size: v(112, 64), solid: true },
  screen: { name: 'Dressing screen', size: v(96, 40), solid: true },
  crystal: { name: 'Magic crystals', size: v(48, 40), solid: true },
  chandelier: { name: 'Candle stand', size: v(48, 40), solid: true },
  swing: { name: 'Garden swing', size: v(112, 64), solid: true },
  gazebo: { name: 'Royal gazebo', size: v(112, 96), solid: true },
  birdbath: { name: 'Bird bath', size: v(48, 48), solid: true },
  birdhouse: { name: 'Bird house', size: v(40, 40), solid: true },
  arch: { name: 'Rose arch', size: v(96, 48), solid: true },
  rosebush: { name: 'Rose bush', size: v(64, 48), solid: true },
  sunflowers: { name: 'Sunflowers', size: v(64, 40), solid: false },
  lavender: { name: 'Lavender', size: v(64, 32), solid: false },
  tulips: { name: 'Tulips', size: v(64, 32), solid: false },
  daisies: { name: 'Daisies', size: v(64, 32), solid: false },
  pinetree: { name: 'Pine tree', size: v(64, 64), solid: true },
  appletree: { name: 'Apple tree', size: v(64, 64), solid: true },
  palm: { name: 'Palm tree', size: v(64, 64), solid: true },
  wishingwell: { name: 'Wishing well', size: v(80, 64), solid: true },
  picnic: { name: 'Picnic blanket', size: v(112, 80), solid: false },
  beehive: { name: 'Happy beehive', size: v(48, 48), solid: true },
  mailbox: { name: 'Royal mailbox', size: v(40, 40), solid: true },
  flags: { name: 'Party bunting', size: v(112, 32), solid: true },
  tent: { name: 'Fairy tent', size: v(96, 80), solid: true },
  fairydoor: { name: 'Fairy door', size: v(48, 40), solid: true },
  duckstatue: { name: 'Duck friend', size: v(48, 40), solid: true },
  wheelbarrow: { name: 'Flower wheelbarrow', size: v(80, 48), solid: true },
  vegetablepatch: { name: 'Vegetable patch', size: v(96, 64), solid: false },
  campfire: { name: 'Cozy campfire', size: v(64, 48), solid: true },
  pingpong: { name: 'Ping-pong table', size: v(128, 80), solid: true },
  pool_table: { name: 'Pool table', size: v(144, 80), solid: true },
  pinball: { name: 'Pinball machine', size: v(48, 64), solid: true },
  snack_counter: { name: 'Snack counter', size: v(112, 48), solid: true },
  jukebox: { name: 'Jukebox', size: v(48, 56), solid: true },
  bulletin: { name: 'Community noticeboard', size: v(80, 32), solid: true },
  game_rug: { name: 'Game-night rug', size: v(128, 96), solid: false },
  dartboard: { name: 'Dartboard stand', size: v(48, 40), solid: true },
  balloons: { name: 'Party balloons', size: v(40, 40), solid: true },
  drink_station: { name: 'Drink station', size: v(96, 48), solid: true },
  styling_station: { name: 'Villager styling desk', size: v(80, 48), solid: true },
  icecream_cart: { name: 'Ice-cream cart', size: v(80, 48), solid: true },
  slide: { name: 'Rainbow slide', size: v(96, 64), solid: true },
  seesaw: { name: 'Seesaw', size: v(112, 40), solid: true },
  merry_go_round: { name: 'Merry-go-round', size: v(96, 96), solid: true },
  sandbox: { name: 'Sandbox', size: v(112, 80), solid: false },
  throne: { name: 'Royal throne', size: v(64, 48), solid: true },
  armor: { name: 'Suit of armor', size: v(40, 40), solid: true },
  candelabra: { name: 'Candelabra', size: v(32, 32), solid: true },
  treasure: { name: 'Treasure chest', size: v(64, 40), solid: true },
  dragon: { name: 'Dragon statue', size: v(64, 64), solid: true },
  fourposter: { name: 'Four-poster bed', size: v(112, 128), solid: true },
  banquet: { name: 'Banquet table', size: v(160, 64), solid: true },
  banner: { name: 'Banner', size: v(48, 64), solid: false, wall: true },
  tapestry: { name: 'Tapestry', size: v(96, 64), solid: false, wall: true },
  portrait: { name: 'Royal portrait', size: v(48, 64), solid: false, wall: true },
  torch: { name: 'Torch', size: v(32, 64), solid: false, wall: true },
  shield: { name: 'Shield', size: v(56, 64), solid: false, wall: true },
  stained: { name: 'Stained-glass window', size: v(56, 64), solid: false, wall: true },
};
// Castle furniture is offered when the home is a castle; hangings go on its back wall.
export const CASTLE_ITEMS = ['throne', 'armor', 'candelabra', 'treasure', 'dragon', 'fourposter', 'banquet'];
export const WALL_ITEMS = ['banner', 'tapestry', 'portrait', 'torch', 'shield', 'stained'];
export const WALL_Y = 184;
export const STONE_COLORS = ['#cfc8c4', '#e8cfd6', '#c9cfe2', '#d8c9a8', '#bfd0c4', '#f1ebe2'];
export const ROOF_COLORS = ['#ce8fa1', '#9b86c2', '#6f9fc4', '#6faa93', '#d9a45c', '#b8606a'];
export const EMBLEMS = ['Heart', 'Star', 'Flower', 'Crown', 'Moon'];
export const DOOR_STYLES = ['Wooden door', 'Iron gate', 'Heart door', 'Royal doors'];
export const DEFAULT_CASTLE = { on: false, stone: 0, roof: 0, flag: 0, emblem: 0, door: 0 };
export const INDOOR_ITEMS = ['sofa', 'bed', 'table', 'chair', 'shelf', 'plant', 'rug', 'lamp', 'vanity', 'wardrobe', 'desk', 'piano', 'fireplace', 'aquarium', 'toybox', 'teddy', 'catbed', 'heart_rug', 'star_rug', 'cloud_rug', 'stool', 'dining_table', 'cupcake_cart', 'mirror', 'easel', 'harp', 'globe', 'basket', 'bathtub', 'screen', 'crystal', 'chandelier'];
export const OUTDOOR_ITEMS = ['flowers', 'tree', 'bench', 'fountain', 'lantern', 'mushrooms', 'hedge', 'stones', 'swing', 'gazebo', 'birdbath', 'birdhouse', 'arch', 'rosebush', 'sunflowers', 'lavender', 'tulips', 'daisies', 'pinetree', 'appletree', 'palm', 'wishingwell', 'picnic', 'beehive', 'mailbox', 'flags', 'tent', 'fairydoor', 'duckstatue', 'wheelbarrow', 'vegetablepatch', 'campfire'];
export const COMMUNITY_ITEMS = ['pingpong', 'pool_table', 'pinball', 'drink_station', 'bench', 'styling_station', 'icecream_cart', 'snack_counter', 'jukebox', 'bulletin', 'game_rug', 'dartboard', 'balloons'].concat(INDOOR_ITEMS);
export const PLAYGROUND_ITEMS = ['slide', 'seesaw', 'merry_go_round', 'sandbox'].concat(OUTDOOR_ITEMS);
export const ROOMS = ['garden', 'house', 'community', 'playground', 'park2', 'pool'];
export const GAME_ITEMS = ['pingpong', 'pool_table', 'pinball'];
export const SEATS = { throne: 1, sofa: 2, bench: 2, swing: 2, chair: 1, stool: 1, bed: 1, picnic: 2, gazebo: 2 };
export const CUP_COLORS = ['#ee8db5', '#ed696a', '#f0d16f', '#82b8e9', '#ad8bd8'];
export const ICECREAM_COLORS = ['#f5e4bf', '#f0a4c2', '#ab866f', '#a8d2b8', '#b6a5d8'];
export const DRESS_COLORS = ['#d979a4', '#a69ada', '#79b9bd', '#edb65d', '#92b887', '#e4a494', '#ed7779', '#77a6de', '#c47dd7', '#e5d6b2', '#55a99d', '#8062ae'];
export const HAIR_COLORS = ['#65443b', '#c18749', '#e8c678', '#343345', '#c27682', '#ded2ec', '#983e38', '#eee1bd', '#9b82c2', '#66b1ac', '#687baf', '#e699b7'];
export const SKIN_COLORS = ['#f6d5bb', '#e6b48e', '#c68b65', '#956246', '#694532', '#ffe5d2', '#b47757', '#50352e'];
export const FLOOR_COLORS = ['#e7c9a0', '#d2b7cb', '#b9c9bd', '#c0d5e7', '#ecc0ae', '#dbcba6', '#baa7cf', '#d2dcc0'];
export const WALL_COLORS = ['#f2dce6', '#ddd8ef', '#dbe9dd', '#d5e8f2', '#ffe1ca', '#fcf0ce', '#e5d6f3', '#e8edd1'];
export const DRESS_STYLES = ['Ball gown', 'Ribbon gown', 'Star gown', 'Rose ruffles', 'Ballet tutu', 'Striped gown', 'Mermaid gown', 'Royal jacket', 'Fairy wings'];
export const HAIRSTYLES = ['Waves', 'Bun', 'Braids', 'Bob', 'Ponytail', 'Curls', 'Twin buns', 'Long hair', 'Pixie', 'Side braid'];
export const ACCESSORIES = ['Flower clip', 'Golden crown', 'Flower wreath', 'Pearl tiara', 'Big bow', 'Magic hat', 'Sun hat', 'Bunny ears', 'Star halo'];
export const PAGE_SIZE = 9;
export const CASTLE_COUNTS = { stone: STONE_COLORS.length, roof: ROOF_COLORS.length, flag: 12, emblem: EMBLEMS.length, door: DOOR_STYLES.length };
export const PET_TYPES = [
  { id: 'dog', name: 'Puppy', color: 0 }, { id: 'cat', name: 'Kitten', color: 2 },
  { id: 'bunny', name: 'Bunny', color: 1 }, { id: 'fox', name: 'Fox', color: 4 },
  { id: 'hamster', name: 'Hamster', color: 0 }, { id: 'hedgehog', name: 'Hedgehog', color: 3 },
  { id: 'turtle', name: 'Turtle', color: 8 }, { id: 'duck', name: 'Duck', color: 10 },
  { id: 'chick', name: 'Chick', color: 10 }, { id: 'owl', name: 'Owl', color: 3 },
  { id: 'parrot', name: 'Parrot', color: 8 }, { id: 'panda', name: 'Panda', color: 11 },
  { id: 'sheep', name: 'Lamb', color: 1 }, { id: 'deer', name: 'Fawn', color: 0 },
  { id: 'pony', name: 'Pony', color: 3 }, { id: 'unicorn', name: 'Unicorn', color: 11 },
  { id: 'dragon', name: 'Baby dragon', color: 7 }, { id: 'axolotl', name: 'Axolotl', color: 6 },
];
export const PET_COLORS = ['#d3af84', '#f7edda', '#a4a7b9', '#765f56', '#e7a173', '#534955', '#dfa0b8', '#b5a3d5', '#91bba6', '#94bcdd', '#edcd79', '#f4f4ed'];
export const PET_PATTERNS = ['Plain', 'Spots', 'Stripes', 'White socks', 'Heart marking', 'Star marking'];
export const COLLAR_STYLES = ['Classic collar', 'Bow collar', 'Scarf collar', 'Heart name tag', 'Star name tag', 'Bell collar'];
export const PET_NAMES = [{ name: 'Blossom', icon: 'garden' }, { name: 'Lovey', icon: 'heart' }, { name: 'Twinkle', icon: 'star' }, { name: 'Luna', icon: 'moon' }, { name: 'Sunny', icon: 'sun' }, { name: 'Royal', icon: 'crown' }];
export const PET_NAME_LIMIT = 24;
export const DEFAULT_OUTFIT = { dress: 0, hair: 0, skin: 0, hairstyle: 0, crown: true, dress_style: 0, accessory: 1 };
export const DEFAULT_PET = { enabled: false, type: 0, color: 0, pattern: 0, collar_color: 0, collar_style: 0, name: 'Petal' };
export const SLOT_ICONS = ['garden', 'star', 'moon'];
export const VILLAGER_NAMES = ['Poppy', 'Lily', 'Rose', 'Juniper', 'Violet', 'Daisy', 'Coco', 'Milo', 'Fern', 'Sunny'];
export const VILLAGER_PAGE_SIZE = 6;
