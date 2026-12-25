# Omnissiah Vanguard

Omnissiah Vanguard is a solo, turn-based grid roguelike about a lone Adeptus
Mechanicus tech priest descending a Necron machine tomb. A run spans three acts
and six floors explore each floor, clear its combat chambers with a hand of
rite cards, you can reclaim lost rites at shrines and sanctums, and face the act boss
standing on the way down. 

Built with vanilla TypeScript, Canvas 2D, and Vite. No framework, no game
engine.


## Requirements

- Node.js 20 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

Open <http://localhost:5173/>. Vite prints the URL it actually binds; if port
5173 is busy it picks another.

## Production build and preview

```sh
npm run build
npx vite preview
```

`npm run build` runs `tsc` and then `vite build`, writing a static bundle to
`dist/`. `npx vite preview` serves that bundle at <http://localhost:4173/> by
default.


## Controls

The game is pointer first. There are no keyboard movement bindings for now at least.

- **Walk:** in explore mode, click or tap a reachable tile. The priest walks the
  shown path. Clicking an unreachable tile flashes a refusal.
- **Select a rite:** click or tap a card in your hand. Click it again to
  deselect. Selecting a card readies it but doesnt stage anything.
- **Stage a rite:** with a card selected, click a highlighted tile or enemy.
  Dragging a card from the hand onto a target also stages it. Rites that need
  two placements ask for the second target before confirmation.
- **Commit or cancel:** a staged action is loaded, not executed. Press
  **CONFIRM** (or Enter) to execute it. Press **CANCEL** (or Escape) to clear it
  and leave the energy unspent.
- **Self-targeting rites:** double-click or double-tap one to cast and confirm
  it in a single gesture. With one selected and nothing staged, **CONFIRM** or
  Enter also casts it.
- **Move in combat:** click or tap a destination tile to stage the move, then
  confirm it.
- **END TURN:** ends the player turn.
- **THREAT:** toggles the enemy threat overlay.
- **Escape:** closes the topmost open panel or overlay. When no panel is open,
  it cancels the staged action.
- **Codex navigation:** the arrow keys move the selection while the Codex is
  open.
- **Camera:** drag empty board space to pan. Hold Ctrl and use the mouse wheel,
  or use a two-finger pinch, to zoom.

## Deployment

Production is a static Vite build. `npm run build` emits `dist/`, which can be
served by any static host. If you deploy to Vercel, use the Vite framework
preset, the build command `npm run build`, and the output directory `dist`.

## AI usage
Only for the mob assets, as well as debugging, testing and used somewhat on rigging an open source techpriest model and wherever notated on the files themselves. AI generated code snippets were tested thoroughly for integration.
