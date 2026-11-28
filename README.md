# wattle-and-bolt

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/roberttijani/wattle-and-bolt/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/roberttijani/wattle-and-bolt/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Wattle & Bolt: Escape the Thanksgiving Table** is a 100% offline 3D diorama turkey escape game built for desktop Chrome with zero external network requests and zero build steps. Dash, flap, hide in haystacks, and toss corn decoys across four escalating autumn stages (Frosty Farmyard, Twilight Cornfield, Lantern Barn, and Hearth Kitchen) to outrun a lantern-swinging Farmer, dodge 450F oven blasts and sweeping carving knives, and leap through the open kitchen window to freedom. Includes procedural PBR canvas textures, golden-dusk ACES Filmic lighting, synthesized Web Audio foley, Vintage Autumn Almanac parchment UI, 12 unlockable feats, Same Seed replay, and a two-clipboard post-run telemetry debrief with an inline SVG speed/danger recorder.

## Controls

- `W A S D` / Arrow Keys: Move
- `SPACE`: Jump and mid-air flutter flap
- `SHIFT`: Sprint dash
- `C`: Crouch and hide inside haystacks
- `CLICK` / `E`: Toss corn cob decoy to distract the Farmer
- `P` / `ESC`: Pause
- `R`: Restart run (`S` on end screen for Same Seed)

## Run it

```sh
# Play locally in desktop Chrome at http://localhost:8080
node serve.ts

# Build deterministic competition output and dossier.json
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
