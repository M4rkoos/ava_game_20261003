# Princess Petal · Castle (three.js)

A 3D version of the home and garden where the cottage can become a castle. It is separate from the main game and keeps its own saves. See [castle_plan.md](../castle_plan.md).

## Play

```sh
python3 -m http.server 8000 -d web3d
```

Then open <http://localhost:8000>. Opening `index.html` directly as a file does not work.

| Control | Action |
| --- | --- |
| WASD / arrows, or the on-screen arrows on touch devices | Walk |
| Walk into the door, or click it | Go inside; walk out through the bottom door |
| Picture of a castle or cottage at the top | Change what your home is |
| B / paintbrush | Decorate (inside: furniture and walls; outside: the castle's look) |
| R | Turn the selected furniture |
| Right-click or the X button | Cancel; a held item goes back |
| Ctrl+Z / Cmd+Z | Undo the last decoration edit |
| Esc | Back to exploring |
| Drag / scroll or pinch | Look around / zoom |
| F6, or the disk and folder buttons | Three save slots |

Saves are stored in the browser's `localStorage`, so they belong to this browser and address.

## Test

```sh
node --test web3d/tests/*.test.js
```

three.js 0.188.0 is included in `vendor/` under its MIT license.
