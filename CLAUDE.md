# SportsFaces (Pebble Game Day)

Three Pebble projects that switch the watch to a score face when followed teams play. See README.md for the full design.

- `sports-plugin/`: Pebble plugin (phone side). Source in `src/` (CommonJS). `npm run build` bundles it with esbuild into `pbw/plugin.js`. Never edit `pbw/plugin.js` by hand.
- `scheduler-app/`: watchapp that books wakeups at game times. C in `src/c`, PebbleKit JS in `src/pkjs`, settings page `config.html`.
- `gameday-face/`: score watchface. C + PebbleKit JS.

## Commands
- Tests: `cd sports-plugin && npm ci && cd .. && node --test sports-plugin/test/*.test.cjs tests/*.test.cjs`
- Plugin bundle: `cd sports-plugin && npm run build`
- Watch builds: `pebble build` in `sports-plugin/pbw`, `scheduler-app`, `gameday-face` (SDK 4.44+, pebble-tool 5.1.0+)

## Conventions
- Data sources: use official league feeds (MLB statsapi, NHL api-web, NBA cdn.nba.com). NFL uses ESPN only because the NFL has no public API.
- Team keys are `league:ABBR` (`nhl:COL`). MLB is matched by statsapi team id, not abbreviation.
- Shared PKJS helpers (`sources.js`, `queue.js`, `watch-state.js`) are copied into each app. Keep the copies in sync.
- Not yet verified on real hardware or with the real SDK: C has only been syntax-checked against stubs.
