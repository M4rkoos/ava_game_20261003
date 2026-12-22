# Second community park plan

## The request

> We want to make a second community park. You can slide down a slide. Swing on a swing. Climb up stairs to a big blue slide with lots of games for kids on the way up, like spinnable tic-tac-toe.

## What "done" looks like

- There is a second park, separate from the current community playground.
- The princess can slide down a small slide.
- The princess can swing on a swing.
- The princess can climb stairs to the top of a tall play tower and ride a big blue slide down.
- There are games on the way up, including a tic-tac-toe with blocks that spin.
- It works without reading: walk up to something and a picture bubble shows that it can be used.

This goes in the Godot game (`scripts/main.gd` and `scripts/world.gd`), with all art drawn in code as it is now.

## Where it is

The new park sits **below the current playground**. The playground's bottom fence already has a gap; walking down through it enters the new park, and walking up through the new park's gate returns. A picture button in the travel bar also goes there.

Working name: **Bluebell Park** (room id `park2`). Easy to change.

**Change from today:** walking down through the playground's bottom gap currently goes to the garden. It would go to the new park instead. The garden is still reachable from the travel bar.

## Layout

The room is the same size as the playground.

```
+---------------------- UP (to playground) -----------------------+
|                                                                 |
|                                      TOP DECK ===.              |
|    [ SWINGS ]                        bell        \\             |
|                                         | stairs  \\  BIG       |
|                                      LANDING 2     \\ BLUE      |
|                                      ship's wheel   \\ SLIDE    |
|    [ SMALL SLIDE ]                      | stairs     \\         |
|                                      LANDING 1        \\        |
|                                      tic-tac-toe       \\       |
|          open space to decorate         | stairs      (landing  |
|                                      START             mat)     |
+-----------------------------------------------------------------+
```

The tower, swings and small slide are **fixed**, so they cannot be moved or removed by accident. The rest of the park can be decorated with the same outdoor items as the playground.

## How playing works

Walk up to something and press **E** or click it.

| Thing | What happens | How to stop |
| --- | --- | --- |
| Swing | She sits and swings back and forth | Press a walk key or E |
| Small slide | She climbs the ladder, then slides down | Finishes by itself |
| Stairs | Walking onto the start climbs the tower, one section at a time | Walk back down at any point |
| Game on a landing | The game animates or takes a turn | Walk away |
| Big blue slide | A long ride from the top deck to the mat, with a "whee!" bubble | Finishes by itself |

Walk keys cannot interrupt a slide partway down. Decorating is paused while she is on a swing or slide.

## The games on the way up

| Where | Game | How it plays |
| --- | --- | --- |
| Landing 1 | **Spinnable tic-tac-toe** | 3 × 3 spinning blocks. Each click spins one block: blank → X → O → blank. Three in a row sparkles. |
| Landing 1 | Color spinners | Three blocks to spin until the colors match |
| Landing 2 | Ship's wheel | Spins and slows down |
| Landing 2 | Bead slider | Each click moves a bead along a wire |
| Top deck | Bell | Rings and shakes |

Only tic-tac-toe was asked for. The other four are suggestions and can be swapped or dropped.

## Code changes

**`scripts/main.gd`**

- Add `park2` to `ROOMS`, `decorations`, `room_items`, `room_name` and `seed_defaults`. It uses the same item list as the playground, without changing the 80-item catalog.
- Add the tower, swings and slide to `fixed_obstacles()`, and the gate to `protected_paths()`. Add the playground's new bottom gate to its protected paths.
- Update the four places that handle doorways: walking, the E key, mouse clicks and the hint text.
- Give the princess an activity state (`walking`, `swinging`, `sliding`, `climbing`). Today only villagers can sit on a swing.
- Define the climb as a fixed path of points (start, landing 1, landing 2, top). She moves along it instead of using the normal collision check.
- Define the slide as a second path, followed automatically and faster at the bottom.
- Keep the pet waiting at the start of the stairs while she climbs or slides.

**`scripts/world.gd`**

- Add `draw_park2()` for the ground, fence and gate.
- Draw the tower, stairs, big blue slide, swings, small slide and five games.
- Draw the princess in front of or behind parts of the tower according to how high she is.

## Saves

- Old saves have no `park2` entry. Loading one must give the new park its default decorations, not keep the items from the previously loaded slot.
- A decoration already standing in the playground's bottom gap would be dropped by the current loading check. Move it to a nearby open spot instead.
- Tic-tac-toe marks and swing positions are not saved. Each visit starts fresh.
- If saved while she is on the tower or a ride, she reloads at the start of the stairs.

## Stages

| # | Build | Done when |
| --- | --- | --- |
| 1 | New room, gates, travel button, saves | You can walk there and back, and old saves load with nothing lost |
| 2 | Swing and small slide for the princess | Both work by keyboard and mouse |
| 3 | Tower, stairs and big blue slide | You can climb up, climb back down and ride the slide |
| 4 | Spinnable tic-tac-toe | Every block spins and three in a row sparkles |
| 5 | The other four games | Each responds to a click and E |
| 6 | Villagers and pet: friends swing and slide too | No one gets stuck or shares a seat |

Stages 1–4 cover everything that was asked for.

## Testing

Extend `tests/check_game.gd` to check:

- Walking from the playground to the new park and back.
- Fixed play equipment cannot be decorated over, and the gates stay clear.
- Swinging, sliding and climbing each end with her on a walkable spot.
- Switching rooms or loading a save during a ride resets her safely.
- Tic-tac-toe cycles each block and detects all eight winning lines.
- An old save keeps every decoration.

Each stage also gets a manual play-through.

## Open questions

- Is "Bluebell Park" a good name?
- Should tic-tac-toe be free spinning, as planned, or should the princess play against a villager?
- Should the current playground's rainbow slide and swing also become playable? The same code would cover them.
