# Princess Petal

A playable, cozy 2D decorating game for the browser, drawn with **Three.js**. You are a princess making a little kingdom your own, with a rose-roof cottage and a blooming garden. All artwork is drawn in code; there are no asset packs, and nothing to install besides Node.js.

**▶ Play / view the game:** https://github.com/M4rkoos/ava_game_20261003

## Play

You need [Node.js](https://nodejs.org) 20 or newer and a browser with WebGL.

```sh
npm start
```

Then open http://localhost:8000. For a different port, run `node serve.js 9000`.

Opening `index.html` straight from the folder does not work, because browsers block JavaScript modules there. There is no build step, so any static web host can serve the folder as it is.

## Your kingdom

- **64 decorations with picture buttons:** 32 for the cottage and 32 for the garden. Every item has a picture of the actual object, with big arrow buttons to browse more pages.
- **Decorate the house:** furniture, a vanity, a piano, a fireplace, fish tank, toys, a sleeping kitten, patterned rugs, bubble bath, art easel, harp, magic crystals, and more. Choose from eight floor and eight wall palettes.
- **Decorate the world:** flowers, four kinds of trees, swings, a gazebo, rose arches, bird houses, a wishing well, picnic blanket, fairy tent, vegetable garden, campfire, and more.
- **Customize your princess:** nine outfits, twelve dress colors, twelve hair colors, eight skin tones, ten hairstyles, and nine head accessories. Every choice shows a picture of your princess wearing it.
- **Recolor decorations:** click the artist's palette and choose an object picture in the color you like. The next items you place use that color. Pick up an existing decoration with the hand button to recolor it, too.
- **Ten named villagers:** four live in the garden, two in the cottage, and four visit the community center. They walk, sit, play games, and collect drinks. Click a friend, or the big heart button, to see a friendly heart greeting.
- **Customize every villager:** click the three-faces button or visit the community center's styling desk. Pick one of the ten portraits, then choose outfits, dress colors, hairstyles, hair colors, skin tones, accessories, and a name. Picture buttons show each choice; a large preview shows the selected friend. Changes appear on the villager immediately and save separately in each slot.
- **Name yourself:** open Dress up and type your princess's name into the name field at the top. Your name appears above your character and is saved separately in each kingdom, along with the ten villagers' names.
- **Community playground:** walk down through the community center's door to a playground below it, with a rainbow slide, seesaw, merry-go-round, sandbox, swing, and all outdoor decorations. Walk up through the gate to return. Walk up to the rainbow slide and press **E** or click it to go down.
- **Bluebell Park:** walk down through the playground's bottom gate. Swing, go down the small slide, or climb the play tower past spinning tic-tac-toe, color blocks, a ship's wheel, beads, and a bell, and at the top you slide straight down the big blue slide. Walk up to something and press **E** or click it. Two friends, Pip and Willow, play there too.
- **Community pool:** walk right through the door in the community center. Get in by the steps or ladder, swim with the walking keys, ride the water slide, drift in the float ring, bump the beach ball, collect three diving rings, and swim under the fountain. Your princess wears a swimsuit in the water and her own outfit again on land.
- **Community center:** follow the new walkway on the right side of the garden to a shared building with ping-pong, pool, and pinball. Four more villagers actually visit and play the machines, with paddles, pool cues, and pinball hand movements. Balls and flippers animate only while a villager is playing; unoccupied games remain still. All machines can be moved, rotated, recolored, removed, undone, or placed again.
- **Villagers sit down:** chairs, stools, sofas, benches, swings, beds, picnic blankets, and gazebos all provide seating. Bigger seats can hold two villagers. Villagers walk to an available spot before sitting, and respect seats already reserved by someone else. Rotated furniture works too.
- **Drinks and straws:** a new drink station serves cups in **pink, red, yellow, blue, or purple**. Villagers reserve a seat, collect their cup, walk back, sit, and sip through its straw. They carry cups while walking but only drink when seated. Moving or deleting their furniture makes them find a new activity safely.
- **Ice cream:** the ice-cream cart serves vanilla, strawberry, chocolate, mint, and berry cones. Villagers carry a cone to their reserved seat and eat it there.
- **Baths and swings:** villagers use placed bathtubs for bubble baths and sit on swings that sway with their riders. Empty swings stay still. Furniture beside a wall or fence can be approached from another clear side.
- **Decorate the shared space:** choose from 45 picture options, including benches, the villager styling desk, and ice-cream cart on the first page, the drink station, game tables, snack counter, jukebox, noticeboard, game-night rug, dartboard, balloons, and the cottage furniture. Benches seat two villagers, including villagers drinking through straws. The center has its own floor and wall palettes, saved independently from your home in each of the three slots.
- **18 pet types:** choose a puppy, kitten, bunny, fox, hamster, hedgehog, turtle, duck, chick, owl, parrot, panda, lamb, fawn, pony, unicorn, baby dragon, or axolotl. Your chosen pet follows you around furniture and comes with you between the cottage and garden.
- **Customize your pet:** twelve body colors, six markings, twelve collar colors, and six collar styles (classic, bow, scarf, heart tag, star tag, or bell). Every option shows your pet wearing it.
- **Name your pet:** type a name of up to 24 characters or pick a flower, heart, star, moon, sun, or crown picture for a suggested name. The name appears on a matching collar-colored name tag in the world and the large pet preview. Pet choices and names save automatically.
- **Change the mood:** Moonlight brings a dusk tint, glowing garden lanterns, and drifting fireflies.
- **Three save slots:** keep three different kingdoms, with their own decorations, princess, pet, palettes, lighting, and last location. Each slot shows a picture of its princess and pet.
- **Save and load:** click the floppy disk or folder at the top. Each slot has a floppy disk to save here and a folder to load it. An empty slot has a green plus to start a fresh kingdom. Autosaving always uses your active slot.

Everything in the catalog is unlimited and free. Choosing options does not require reading: the navigation buttons, editing tools, decorations, and outfit choices all have pictures. Hovering over a picture still shows its name.

### Picture buttons

- **Footprints:** explore. **Paintbrush:** decorate. **Dress:** dress up.
- **Three faces:** customize your ten villagers. Choose a portrait, then use the dress, palette, hair, face, and crown pictures. The three-faces button beside the name field returns to the roster. You can also click the styling desk or press E beside it.
- **Paw:** choose and customize your pet. Opening this panel brings your companion back if it was hidden. Inside that panel, the paw chooses an animal, the palette chooses its color, spots choose markings, the collar chooses collar color, the bow chooses collar style, and the name tag opens naming. The **paw with a down arrow** brings your pet beside you so it can follow again.
- **House / flower:** enter the cottage / go into the garden.
- **Building with three people:** visit the community center. You can also walk right along the garden's new path, press E beside its exit, or click the building sign. The flower button and the door at the bottom of the center return you to the garden.
- **Hand:** move an object. **Trash can:** remove. **Curved arrow:** undo. **Arrow around a little square:** rotate. **X:** cancel.
- **Artist's palette:** colors. **Floor planks / wallpaper:** room palettes.
- **Dress / palette / hair / colorful hair / face / crown:** outfit shapes, dress colors, hairstyles, hair colors, skin tones, and head accessories.
- **Left and right triangles:** browse more pictures. The dots show which page is open.
- **Moon / sun:** switch lighting. **Floppy disk / folder at the top:** open the three-slot save/load menu.
- **Flower, star, and moon cards:** the three save slots. **Small folder at the top of a card:** bring in a kingdom from a save file. **Floppy disk in a card:** save your current kingdom there. **Folder in a card:** load that kingdom. **Green plus:** start a new kingdom in an empty slot. **Footprints at the bottom:** return to playing.

## Controls

| Control | Action |
| --- | --- |
| WASD / arrow keys | Walk |
| Walk into the cottage door or the bottom door | Enter the cottage / step into the garden |
| Walk right off the garden path | Visit the community center (E beside either exit also works) |
| House / flower picture button | Switch location from anywhere |
| Click the cottage door | Enter the house |
| B | Toggle decorating |
| C | Toggle dress-up |
| P | Toggle pet customization |
| V / click the styling desk / E beside the desk | Open villager customization |
| F5 | Save to the active slot |
| F6 | Open / close the three-slot save/load menu |
| F9 | Reload the active slot |
| Choose an object picture, then click the world | Place a decoration on the grid |
| R | Rotate the selected decoration |
| Hand picture, then click a decoration and a new spot | Reposition it |
| Trash picture, then click a decoration | Remove it |
| Undo / Ctrl+Z / Cmd+Z | Undo the most recent decoration edit |
| Right-click | Cancel placement; put a held item back |
| Esc | Cancel and return to Explore |
| Tab / Shift+Tab, Enter / Space | Navigate and activate UI controls |

When a UI button has keyboard focus, arrow keys still walk the princess. Click the world to return WASD and arrow keys to walking; both are disabled only while typing a name. Press Enter or Esc to finish typing. Placement previews turn green in valid spots and pink in blocked ones. Doorways stay clear, solid furniture cannot overlap, and rugs and flowers can sit beneath other objects. Click your pet for a heart greeting.

## Save data

Your three kingdoms are kept in this browser's local storage, as `princess_petal_slot_1`, `princess_petal_slot_2`, and `princess_petal_slot_3`. The game remembers which slot you last used. Each save includes decorations, outfit, pet and name, palettes, lighting, room, and princess position.

Saves belong to one browser and one address, so another browser, or another port, starts fresh. Clearing the browser's site data erases them.

**Bringing in older kingdoms:** saves from the earlier desktop edition (`princess_petal_slot_1.json` and so on) still work. Open the save menu, click the small folder at the top of a slot, and choose the file. The game asks before replacing a slot that is already in use.

Older slots automatically receive the new community center. Older centers receive a drink station and styling desk in clear spaces once; after saving with the relevant update, furniture you delete stays deleted. All ten villagers' names and appearances are saved with each kingdom.

Saving to another slot copies your current kingdom there and makes it the active slot. Loading a different slot first saves the kingdom you are leaving. Loading your current slot restores its last save without overwriting it first. Movement and automatic saves pause while the save/load menu is open. An unreadable slot cannot replace the current kingdom, and New only works on empty slots.

## Your castle

Click the castle button at the top to turn your cottage into a castle, and click it again to switch back. Nothing you have placed is lost.

- **Inside:** a great stone hall with seven extra pieces of furniture (throne, suit of armor, candelabra, treasure chest, dragon statue, four-poster bed, banquet table) and six wall hangings for the back wall (banner, tapestry, portrait, torch, shield, stained glass).
- **Decorate the castle:** press **B**, then the castle picture, to choose stone color, roof color, flag color, emblem, and door.
- Hangings stay saved while your home is a cottage and reappear with the castle.

## Project files

- `index.html`, `styles.css` — the page and its panels.
- `src/main.js` — starts the game and connects the keyboard, mouse, and window.
- `src/game.js` — walking, decorating, customization, and the pet.
- `src/villagers.js` — what the villagers do. `src/navigation.js` finds their paths.
- `src/saves.js` — save slots, checking loaded data, and upgrading older saves.
- `src/data.js` — the catalog, palettes, and names.
- `src/art.js` — original procedural artwork and character animation.
- `src/park.js` and `src/pool.js` — the play tower, rides, swimming, and toys, drawn by `src/parkArt.js` and `src/poolArt.js`. `src/play.js` and `src/rides.js` are what they share.
- `src/gfx.js` — flat shapes and text on top of Three.js. `src/scene.js` draws each frame and the button pictures.
- `src/ui.js` — the picture-button panels.
- `serve.js` — the small local server.
- `tests/game.test.js` — checks the rules of the game without a browser.
- `vendor/` — Three.js r188 (MIT) and the Open Sans font (OFL), with their licenses.

Run the checks:

```sh
npm test
```

This is a complete small sandbox: decorate, explore, customize, and save. To add a decoration, add its catalog entry in `src/data.js` and its drawing in `src/art.js`.
