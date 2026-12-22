// Ids, names and footprints (Godot pixels) match CATALOG in ../../scripts/main.gd.
const item = (name, w, h, solid = true) => ({ name, size: [w, h], solid });

export const ITEMS = {
  sofa: item('Rose sofa', 96, 48),
  bed: item('Royal bed', 80, 112),
  table: item('Tea table', 64, 64),
  chair: item('Velvet chair', 40, 48),
  rug: item('Petal rug', 112, 80, false),
  shelf: item('Story shelf', 80, 40),
  lamp: item('Golden lamp', 32, 32),
  fireplace: item('Cozy fireplace', 80, 48),
  plant: item('Potted friend', 40, 40),
  vanity: item('Princess vanity', 80, 48),
  wardrobe: item('Dress wardrobe', 80, 48),
  desk: item('Writing desk', 96, 48),
  piano: item('Little piano', 96, 56),
  aquarium: item('Fish tank', 80, 48),
  toybox: item('Toy chest', 64, 40),
  teddy: item('Teddy bear', 40, 40),
  catbed: item('Sleeping kitten', 64, 48),
  heart_rug: item('Heart rug', 96, 80, false),
  star_rug: item('Star rug', 96, 80, false),
  cloud_rug: item('Cloud rug', 112, 64, false),
  stool: item('Round stool', 40, 40),
  dining_table: item('Dinner for two', 112, 64),
  cupcake_cart: item('Cupcake cart', 80, 48),
  mirror: item('Standing mirror', 48, 40),
  easel: item("Artist's easel", 48, 48),
  harp: item('Golden harp', 48, 48),
  globe: item('World globe', 40, 40),
  basket: item('Knitting basket', 48, 40),
  bathtub: item('Bubble bath', 112, 64),
  screen: item('Dressing screen', 96, 40),
  crystal: item('Magic crystals', 48, 40),
  chandelier: item('Candle stand', 48, 40),
  // Castle furniture
  throne: item('Throne', 64, 48),
  armor: item('Suit of armor', 40, 40),
  candelabra: item('Candelabra', 32, 32),
  treasure: item('Treasure chest', 64, 40),
  dragon: item('Dragon statue', 64, 64),
  fourposter: item('Four-poster bed', 112, 128),
  banquet: item('Banquet table', 160, 64),
};

export const CASTLE_ITEMS = ['throne', 'armor', 'candelabra', 'treasure', 'dragon', 'fourposter', 'banquet'];

// width is in grid cells along the wall.
export const HANGINGS = {
  banner: { name: 'Banner', width: 2 },
  tapestry: { name: 'Tapestry', width: 3 },
  portrait: { name: 'Royal portrait', width: 2 },
  torch: { name: 'Torch', width: 1 },
  shield: { name: 'Shield', width: 2 },
  stained: { name: 'Stained-glass window', width: 2 },
};

export const PAINT_COLORS = ['#d979a4', '#a69ada', '#79b9bd', '#edb65d', '#92b887', '#e4a494', '#ed7779', '#77a6de', '#c47dd7', '#e5d6b2', '#55a99d', '#8062ae'];
export const FLOOR_COLORS = ['#e7c9a0', '#d2b7cb', '#b9c9bd', '#c0d5e7', '#ecc0ae', '#dbcba6', '#baa7cf', '#d2dcc0'];
export const WALL_COLORS = ['#f2dce6', '#ddd8ef', '#dbe9dd', '#d5e8f2', '#ffe1ca', '#fcf0ce', '#e5d6f3', '#e8edd1'];
export const STONE_COLORS = ['#cfc8c4', '#e8cfd6', '#c9cfe2', '#d8c9a8', '#bfd0c4', '#f1ebe2'];
export const ROOF_COLORS = ['#ce8fa1', '#9b86c2', '#6f9fc4', '#6faa93', '#d9a45c', '#b8606a'];
export const EMBLEMS = ['Heart', 'Star', 'Flower', 'Crown', 'Moon'];
export const DOORS = ['Wooden door', 'Iron gate', 'Heart door', 'Royal doors'];
