# Rooftails

A pixel art platformer about an orange cat finding the way home over the rooftops.

[![An orange cat asleep on a tiled roof at sunset, with the title Rooftails above](docs/rooftails.png)](https://nissejokke.github.io/rooftails/)

### [▶ Play Rooftails in your browser](https://nissejokke.github.io/rooftails/)

Five levels, from dusk to midnight, with short cutscenes in between. The game remembers where you were, so you can pick it up again later. It works with a keyboard and on touch screens.

## Controls

| Key | Action |
|---|---|
| <kbd>←</kbd> <kbd>→</kbd> | Walk |
| <kbd>K</kbd> | Jump |
| <kbd>J</kbd> | Dash, or swat when standing still |
| <kbd>↓</kbd> | Sneak, let go to leap |
| <kbd>E</kbd> | Meow |
| <kbd>M</kbd> | Sound on or off |
| <kbd>P</kbd> | Pause |

## Run it locally

Plain JavaScript and canvas, with no build step and nothing to install:

```bash
python3 -m http.server 8123 --directory game
```

Then open <http://localhost:8123>.

All graphics are drawn by the scripts in `game/tools` and all sound is made in the browser. Every push to `main` is published to the page above.
