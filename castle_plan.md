# Castle plan (three.js)

> **Update:** the castle is now part of the main game (`src/castle.js` and `src/castleArt.js`, in its 2D art style). The separate 3D version described below (`web3d/`) is no longer the plan.

## The request

> Make it so your house can be a castle that we can decorate.

## Approach

The game is currently Godot 4 with all art drawn in 2D code, and three.js cannot run inside it. This plan builds a **separate three.js version in `web3d/`**, starting with the house and the castle. The Godot game stays unchanged and playable.

| Option | Result | Verdict |
| --- | --- | --- |
| Separate three.js app in `web3d/` | 3D castle, built in stages; rest of the game ported later | **Chosen** |
| Rewrite the whole game in three.js first | Months of porting before any castle appears | Not now |
| Overlay three.js on the Godot web export | Two renderers, two input systems and two save systems to keep in step | Avoid |

## What "done" looks like

- The player can switch their home between **cottage** and **castle** with a picture button.
- The castle looks like a castle outside (towers, battlements, gate, flags) and inside (stone great hall).
- The player can decorate the inside: floor furniture, wall hangings, stone and floor colors.
- The player can decorate the outside: roof color, stone color, flag color and emblem, door style.
- Switching between cottage and castle never deletes a decoration.
- It works without reading: every choice has a picture, as in the current game.

**Not in the first version:** villagers, pets, dress-up, community center, playground and the other garden items. The princess is a simple 3D figure.

## Setup

- Plain JavaScript ES modules, no build step, no framework.
- Vendor one pinned three.js release into `web3d/vendor/` (the core module files and `OrbitControls`), loaded through an import map. Nothing is installed globally.
- Add an empty `web3d/.gdignore` so Godot does not import or export the folder.
- Run with `python3 -m http.server -d web3d 8000`.
- All models are built from three.js primitives, so there are no asset packs, matching the current game.

```
web3d/
  index.html        canvas, picture-button UI, import map
  vendor/           pinned three.js
  src/main.js       renderer, camera, loop, input
  src/rules.js      grid, collision, placement, undo (no three.js import)
  src/catalog.js    item ids, names, sizes, solid flag
  src/models/       furniture.js, castle.js, cottage.js, princess.js
  src/decorate.js   preview, place, move, rotate, remove, paint
  src/save.js       slots, validation
  tests/rules.test.js
```

## Rules carried over from Godot

Keeping the same numbers means layouts behave the same in both versions. Positions are stored in Godot pixels and converted only when drawing.

| Rule | Value (from `scripts/main.gd`) |
| --- | --- |
| Grid | 32 px = 1 three.js unit; item centers snap to `floor(p / 32) * 32 + 16` |
| Indoor floor | x 96–864, y 216–664 (24 × 14 units) |
| To world space | `X = (x - 480) / 32`, `Z = (y - 440) / 32` |
| Rotation | quarter turns 0–3; `rotation.y = -turn * Math.PI / 2` |
| Keep clear indoors | doorway rect (416, 600, 96, 64) |
| Keep clear outdoors | doorway rect (400, 376, 96, 64) |
| Home footprint in the garden | rect (112, 165, 384, 218) |
| Overlap | solid items cannot overlap; rugs can sit under things |

The castle must fit **inside the cottage's garden footprint**, so existing garden layouts never collide with it. Towers go at its corners, within that rect.

## Data

The home style gains a kind and the castle's own choices:

```json
"house_style": {
  "kind": "castle",
  "floor": 0, "wall": 0,
  "castle": { "stone": 0, "roof": 2, "flag": 4, "emblem": 1, "door": 0 }
},
"wall_decorations": [ { "id": "tapestry", "wall": "back", "u": 5, "color": -1 } ]
```

- Floor items keep the Godot shape: `{id, x, y, turn, color}`.
- Cottage and castle **share the same indoor layout**. Only the shell around it changes, so switching is safe and instant.
- Wall hangings are saved in both modes and drawn only in the castle.

## Castle content

**Shell:** four round corner towers with cone roofs, crenellated walls, arched gate, flags, arrow-slit windows. Inside: stone walls taller than the cottage's, two pillars against the back wall (outside the floor grid), arched stained-glass windows. The front wall is cut away so the room is always visible.

**New floor items:** throne (2 seats wide), suit of armor, candelabra, treasure chest, dragon statue, four-poster bed, banquet table.

**New wall items:** banner, tapestry, royal portrait, torch, shield, stained-glass window. These snap along the back and side walls and cannot overlap each other or the windows.

**Existing items:** all 32 indoor items need 3D models. Build 8 first (sofa, bed, table, chair, rug, shelf, lamp, fireplace), then the rest in batches. An item without a model shows as a labeled block and is hidden from the catalog.

## Stages

Each stage ends with something you can open in the browser.

| # | Build | Done when |
| --- | --- | --- |
| 1 | `web3d/` skeleton, vendored three.js, lights, angled camera with limited orbit and zoom | An empty room renders and resizes correctly |
| 2 | `rules.js` and its tests, ported from `item_rect`, `snap_to_grid`, `can_place`, `can_walk` | `node --test web3d/tests/*.test.js` passes |
| 3 | Castle great hall shell, placeholder princess, WASD and arrow walking | She walks the hall and cannot pass through walls |
| 4 | Decorating with the first 8 items: preview (green or pink), place, move, rotate, remove, undo, paint | Every tool works by mouse; blocked spots are refused |
| 5 | Castle floor items, wall items, stone and floor palettes | Hall can be fully decorated as a castle |
| 6 | Garden view with castle exterior and its choices; cottage shell; cottage/castle switch; walking through the door | Switching keeps every item in place |
| 7 | Three save slots in `localStorage`, autosave, validation of loaded data | Reload restores the home; a corrupt save does not overwrite a good one |
| 8 | Remaining indoor models, picture buttons rendered from the models, night mode, touch input | All 39 floor items are placeable |

Stages 1–4 are the proof of concept. Play it before committing to stages 5–8.

## Technical notes

- **Picking:** for placing, raycast to the floor plane (or wall plane for hangings). For move and remove, raycast against the item meshes, so clicking the top of a tall item selects it.
- **Recoloring:** mark which materials of each model are tintable. This replaces the hue-guessing in `world.gd`'s `color()`.
- **Performance:** share geometries and materials, and keep real shadow-casting lights to one. Torches and candles use glowing materials, not point lights.
- **Thumbnails:** render each model once to an offscreen target and use the image on its button.

## Testing

- `node --test web3d/tests/*.test.js` covers snapping, rotated footprints, doorway and overlap rules, wall-slot overlap, undo, save validation, and cottage/castle switching.
- Each stage also gets a manual play-through in the browser.

## Risks and open questions

- **Two versions to maintain.** New items added to Godot will not appear in 3D unless added twice.
- **Saves do not transfer.** The Godot game keeps saves in `user://`, so the 3D version starts fresh. A file import could be added later.
- **Is this meant to replace the Godot game?** If so, villagers, pets and the other areas need their own plan after stage 8.
- **One room or several?** This plan has one great hall. A throne room or tower bedroom would be a later addition.

If the castle is wanted in the current Godot game instead, the Castle content and Data sections still apply: the shell would be drawn in `scripts/world.gd` and the new items added to `CATALOG` in `scripts/main.gd`. That is a much smaller job.
