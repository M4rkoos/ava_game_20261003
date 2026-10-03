# Princess Petal

A playable, cozy **Godot 4** 2D decorating game. You are a princess making a little kingdom your own, with a rose-roof cottage and a blooming garden. All artwork is drawn in Godot; no asset packs or plugins are required.

## Play

1. Install **Godot 4.4 or newer** (the standard version is sufficient).
2. Import `project.godot` from this folder in Godot's Project Manager.
3. Open the project and press **F6** on `main.tscn`, or **F5** to run the project.

From a terminal:

```sh
godot --path /ava_game_20261003
```

## Your kingdom

- **64 decorations with picture buttons:** 32 for the cottage and 32 for the garden. Every item has a picture of the actual object, with big arrow buttons to browse more pages.
- **Decorate the house:** furniture, a vanity, a piano, a fireplace, fish tank, toys, a sleeping kitten, patterned rugs, bubble bath, art easel, harp, magic crystals, and more. Choose from eight floor and eight wall palettes.
- **Decorate the world:** flowers, four kinds of trees, swings, a gazebo, rose arches, bird houses, a wishing well, picnic blanket, fairy tent, vegetable garden, campfire, and more.
- **Customize your princess:** nine outfits, twelve dress colors, twelve hair colors, eight skin tones, ten hairstyles, and nine head accessories. Every choice shows a picture of your princess wearing it.
- **Recolor decorations:** click the artist's palette and choose an object picture in the color you like. The next items you place use that color. Pick up an existing decoration with the hand button to recolor it, too.
- **Six wandering friends:** four in the garden and two inside. They find paths around your decorations. Click a friend, or the big heart button, to see a friendly heart greeting.
- **Change the mood:** Moonlight brings a dusk tint, glowing garden lanterns, and drifting fireflies.
- **Save your creations:** changes save automatically, every 15 seconds, and on closing the window. Use Save or F5 for an immediate save.

Everything in the catalog is unlimited and free. Choosing options does not require reading: the navigation buttons, editing tools, decorations, and outfit choices all have pictures. Hovering over a picture still shows its name.

### Picture buttons

- **Footprints:** explore. **Paintbrush:** decorate. **Dress:** dress up.
- **House / flower:** enter the cottage / go into the garden.
- **Hand:** move an object. **Trash can:** remove. **Curved arrow:** undo. **Arrow around a little square:** rotate. **X:** cancel.
- **Artist's palette:** colors. **Floor planks / wallpaper:** room palettes.
- **Dress / palette / hair / colorful hair / face / crown:** outfit shapes, dress colors, hairstyles, hair colors, skin tones, and head accessories.
- **Left and right triangles:** browse more pictures. The dots show which page is open.
- **Moon / sun:** switch lighting. **Floppy disk:** save.

## Controls

| Control | Action |
| --- | --- |
| WASD / arrow keys | Walk |
| E near the cottage door or indoor exit | Enter / leave |
| House / flower picture button | Switch location from anywhere |
| Click the cottage door | Enter the house |
| B | Toggle decorating |
| C | Toggle dress-up |
| Choose an object picture, then click the world | Place a decoration on the grid |
| R | Rotate the selected decoration |
| Hand picture, then click a decoration and a new spot | Reposition it |
| Trash picture, then click a decoration | Remove it |
| Undo / Ctrl+Z / Cmd+Z | Undo the most recent decoration edit |
| Right-click | Cancel placement; put a held item back |
| Esc | Cancel and return to Explore |
| Tab / Shift+Tab, Enter / Space | Navigate and activate UI controls |

When a UI button has keyboard focus, arrow keys navigate the UI. Click the world to return arrow keys to walking; WASD always works. Placement previews turn green in valid spots and pink in blocked ones. Doorways stay clear, solid furniture cannot overlap, and rugs and flowers can sit beneath other objects.

## Save data

Your outfit, decorations (including colors), cottage palette, and lighting are stored in `user://princess_petal.json`. Godot saves this outside the project in its application data folder. In the editor, **Project → Open User Data Folder** opens that folder. Delete that JSON file while the game is closed to start fresh.

## Project files

- `main.tscn` — the starting scene.
- `scripts/main.gd` — controls, decorating, UI, customization, and persistence.
- `scripts/world.gd` — original procedural artwork and character animation.
- `tests/check_game.gd` — one runnable integration check using a separate temporary save.

Run the check:

```sh
godot --headless --path /ava_game_20261003 --script res://tests/check_game.gd
```

This is a complete small sandbox: decorate, explore, customize, and save. To add a decoration, add its catalog entry in `main.gd` and its drawing in `world.gd`.
