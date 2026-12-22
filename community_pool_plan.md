# Community pool plan

## The request

> Make a plan for a community pool you can swim in.

## What "done" looks like

- There is a community pool the princess can walk to.
- She can get into the water, swim around in any direction and get out again.
- She looks like she is swimming: only her head and shoulders show above the water, with ripples and splashes.
- She wears a swimsuit in the water and gets her outfit back when she gets out.
- There are fun things to do, including a water slide.
- It works without reading: walk up to something and a picture bubble shows that it can be used.

This plan is for the Three.js version of the game (`src/`), with all art drawn in code. The Godot version stays unchanged.

## Where it is

Through a new door on the **right wall of the community center**. Walking back through the pool gate returns there. A picture button in the travel bar also goes to the pool.

Room id `pool`. This does not depend on the second park being built.

## Layout

The room is the same size as the playground, and outdoors.

```
+-----------------------------------------------------------------+
|                                                                 |
|   [ TOWELS ]     [ LOUNGE CHAIRS ]            [ WATER SLIDE ]   |
|                                                   ladder  \\     |
| GATE      +-------------------------------------------\\----+   |
| <--       |  SHALLOW        ~~~~      DEEP             v    |   |
|   steps ==>    beach ball      float ring                  |   |
|           |                                  diving rings  |== ladder
|           |  splash fountain                               |   |
|           +------------------------------------------------+   |
|                                                                 |
|        open deck to decorate                                    |
+-----------------------------------------------------------------+
```

The pool, slide, steps and ladder are **fixed**, so they cannot be moved or removed by accident. The deck can be decorated with the playground's outdoor items. Nothing can be placed in the water.

## How swimming works

- **Getting in:** walk onto the steps or ladder. There is a small splash and she changes into a swimsuit.
- **Swimming:** WASD or arrows, a bit slower than walking, with a gentle glide when the key is released.
- **Getting out:** swim back to the steps or ladder. The sides of the pool are walls everywhere else.
- **Shallow and deep:** in the shallow end she stands waist deep. In the deep end only her head and shoulders show.

Her chosen dress is never overwritten. The swimsuit uses her dress color.

## Things to do

| Thing | How it plays | Asked for? |
| --- | --- | --- |
| Swimming | Swim anywhere in the pool | Yes |
| Water slide | Press E or click at the ladder. She climbs, slides and splashes into the deep end | Suggestion |
| Beach ball | Swim into it and it bobs away | Suggestion |
| Float ring | Press E to sit and drift. A walk key gets off | Suggestion |
| Diving rings | Swim over three rings to collect them. All three sparkles, then they reappear | Suggestion |
| Splash fountain | Spouts when she swims under it | Suggestion |

## Code changes

| File | Change |
| --- | --- |
| `src/data.js` | Add `pool` to `ROOMS` and give it the playground's item list. The catalog does not grow |
| `src/game.js` | Room name, welcome message, default decorations, entrance, bounds, exits, fixed obstacles, protected paths. Add an activity state: `walking`, `swimming`, `climbing`, `sliding`, `floating` |
| `src/game.js` | While swimming, limit movement to the water instead of using the normal walking check |
| `src/art.js` | `drawPool()`, the water slide, pool toys, the swimming pose and the swimsuit |
| `src/scene.js` | Draw the new room, and layer water over the lower half of anyone swimming |
| `src/ui.js` | Travel button. Pause Decorate, Dress up and Pet while she is in the water |
| `src/saves.js` | Load and check the new room |

The climb and slide are fixed paths that she follows automatically. The same code can later run the slides and tower in the second park.

## Saves

- Old saves have no `pool` entry. Loading one must give the pool its default decorations, not keep those from the previously loaded slot.
- A decoration already standing where the new community center door goes must be moved to a nearby open spot, not dropped.
- If saved while she is in the water or on the slide, she reloads on the deck by the steps.
- Toy positions and collected rings are not saved.
- The Godot and Three.js versions keep separate saves.

## Pet and villagers

- The pet waits on the deck by the steps while she swims.
- Villagers come in a later stage: two sit on lounge chairs and two swim. No two use the same chair or float ring.

## Stages

| # | Build | Done when |
| --- | --- | --- |
| 1 | Pool room, community center door, travel button, saves | You can walk there and back, and old saves load with nothing lost |
| 2 | Getting in, swimming, getting out, swimsuit | She can swim the whole pool and cannot leave through the sides |
| 3 | Water slide | She climbs, slides and lands swimming |
| 4 | Ball, float ring, diving rings, fountain | Each one responds |
| 5 | Villagers | Friends lounge and swim without getting stuck |

Stages 1 and 2 give you a pool you can swim in. The rest is extra fun.

## Testing

Add to `tests/game.test.js`:

- Walking from the community center to the pool and back.
- Entering the water only by the steps or ladder, and staying inside the pool.
- The outfit is unchanged after getting out.
- The slide ends in the water.
- Switching rooms or loading a save mid-swim or mid-slide resets her safely.
- Nothing can be placed in the water or over the gate.
- An old save keeps every decoration.

Each stage also gets a manual play-through in the browser.

## Open questions

- Is the community center the right way in?
- Should the pool be in the Godot version too?
- Indoor pool or outdoor? This plan is outdoor.
