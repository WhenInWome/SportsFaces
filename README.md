# SportsFaces

Pebble app and plugin for tracking live game scores with native watchfaces.

## Game Day: switch to the score when your teams play (MLB, NHL, NBA, NFL)

Wear whatever watchface you like. Follow any mix of MLB, NHL, NBA and NFL teams, ranked in your own order. When one of them is about to start, the watch switches to a Game Day score face in that team's colors. After the game, it switches back.

| Folder | What it is | UUID |
|---|---|---|
| `sports-plugin/` | **Game Day Sports plugin** (runs on the phone). Pulls schedules and live scores for the teams you follow, ranks the games by your priority order, and stores your settings. | `685729a8-2505-469e-9515-f688c6960029` |
| `scheduler-app/` | **Game Day Scheduler**, a watchapp. Sets a Pebble wakeup alarm for each upcoming game and opens Game Day when one fires. Its settings page is where you pick and order teams. | `54f707fb-681d-4cce-8d55-95d25255a286` |
| `gameday-face/` | **Game Day face**. The time plus up to two game cards in the teams' own colors: the top-priority game large, the next one below it. | `73e5a4f0-f262-46ba-928f-77f732d1dddd` |

## Picking teams and the priority hierarchy

In the Pebble app, open Game Day Scheduler → Settings. Add teams from any league, then use ▲/▼ to put them in order. The top of the list wins:

| Situation | What the watch does |
|---|---|
| Two of your games start at the same time (within 15 min) | Books **one** wakeup for both. Game Day opens with the higher-priority game on the top card and the other game below it. |
| A lower-priority game is on, and a higher-priority game goes live | The higher game takes the top card, and the watch buzzes. |
| Both are live | Both cards show, with the higher priority on top. |
| One game ends while another of yours is live or starts within 30 min | Stays on Game Day. |
| Your two followed teams play each other | Shows the game once, under the higher-priority team. |

How the display order works: the plugin gives every followed team a `rank`.

| Rank | Meaning |
|---|---|
| `0–99` | Live (the number is your priority, so 0 is your #1 team) |
| `100–199` | Starting within 30 min |
| `200–299` | Today's finals |
| `300–399` | Later today |
| `900+` | No game |

Game Day shows the two lowest ranks.

## Score alerts

When a team you follow scores, the watch gives **three quick pulses**: a run, goal, basket or touchdown/field goal. You can turn this on or off with *Buzz when my team scores* in Scheduler settings; it's on by default.

- It only buzzes for your teams' points, not the opponent's.
- When Game Day first opens mid-game, it only records the current score, so you don't get a burst of buzzes for points already on the board.
- If a score is taken back (an overturned goal, a stat correction), it doesn't buzz.
- A walk-off or overtime winner still buzzes, even though that update already says "Final".
- If two of your teams score in the same update, you get one set of pulses.
- The alert can lag the real play by up to about 30 seconds, because live scores refresh every 30 s. Basketball scores often, so turn the alert off if you follow an NBA team and find it too much.
- Alerts only fire while Game Day is on screen. That's normally the case during your games.

## Data sources (official league feeds where they exist)

| League | Source | Official? | Endpoints used |
|---|---|---|---|
| MLB | `statsapi.mlb.com` | Yes. MLB's own Stats API | `/api/v1/schedule?sportId=1&startDate=…&endDate=…&hydrate=team,linescore` |
| NHL | `api-web.nhle.com` | Yes. The NHL's own web API (powers nhl.com) | `/v1/score/{date}` for live, `/v1/club-schedule/{TEAM}/week/now` for upcoming |
| NBA | `cdn.nba.com` | Yes. The NBA's own data CDN (powers nba.com) | `/static/json/liveData/scoreboard/todaysScoreboard_00.json`, `/static/json/staticData/scheduleLeagueV2_1.json` |
| NFL | `site.api.espn.com` | **No (fallback).** The NFL has no public API; `api.nfl.com` needs a session token from nfl.com's own site. | `/apis/site/v2/sports/football/nfl/scoreboard?dates=…` |

None of them need a key. The plugin only calls leagues you follow teams in. If one league's feed is down, only that league's teams drop out. The others keep working, and the plugin never shows "no game" just because a feed failed.

Each domain is a separate, optional `Internet` permission in `sports-plugin/pbw/package.json`. Allow only the ones you need under Pebble app → Plugins → Game Day Sports → Permissions. To swap NFL to a different provider later, replace the `nfl` provider in `src/leagues.js`.

## Setup

1. **Build.** You need SDK 4.44+ and pebble-tool 5.1.0+, plus Pebble mobile app 2.0+.
   ```sh
   cd sports-plugin && npm ci && npm run build && cd pbw && pebble build && pebble install --phone <ip>
   cd ../../scheduler-app && pebble build && pebble install --phone <ip>
   cd ../gameday-face && pebble build && pebble install --phone <ip>
   ```
   The plugin's source is in `sports-plugin/src/` (teams, leagues, ranking). `npm run build` bundles it into `pbw/plugin.js`. If `pebble build` gives an empty pbw for the plugin, use `scripts/pack-plugin-pbw.py` from `coredevices/pebble-apps`.
2. **Approve permissions:**
   - **Game Day Sports:** the league domains you need
   - **Game Day Scheduler:** *Launch apps*, *Read apps* and *Invoke actions* on Game Day Sports
   - **Game Day:** *Launch apps*
3. **Scheduler settings:** add your teams and put them in order. Pick your usual watchface, choose whether to buzz on scores, and set the lead time. Tap **Save**.
4. **Open Game Day Scheduler on the watch once.** It lists what it booked and renews itself from then on.

## Plugin interface

| Source | Instances | Properties |
|---|---|---|
| `gameday/game` | one per followed team, in priority order | `name`, `team` (`nhl:COL`), `league`, `priority`, `rank`, `color`, `text_dark`, `state` (none/pre/live/final), `live`, `starts_at`, `matchup`, `score`, `status`, `game_id`, `us_score`, `them_score` |
| `gameday/upcoming` | followed teams' games, next ~7 days, soonest first | `name`, `team`, `league`, `priority`, `starts_at`, `matchup`, `game_id` |
| `gameday/settings` | `settings` | `teams` (comma-separated keys, priority order), `home_face`, `lead_minutes`, `score_buzz` |
| `gameday/team` | all 124 teams | `name`, `league`, `abbrev`, `color` |

There's one action, `set_settings { teams: ["nfl:DEN", "nhl:COL", …], homeFace, leadMinutes, scoreBuzz }`. A team key is `league:ABBR`, because abbreviations repeat across leagues: `mlb:COL` is the Rockies and `nhl:COL` is the Avalanche.

## Limits to know about

- **8 wakeups per app.** One is kept for a 6-day refresh, so up to 7 game times (clusters) are booked at a time. If you follow several teams in season, that may be only the next 2–3 days, but every wakeup re-books, so nothing gets missed while the watch keeps running.
- **Phone must be connected** at game time. Otherwise the scheduler shows "Can't reach your phone" and your face stays.
- **Watchapps get interrupted.** A wakeup takes over the screen even if you're in an app.
- **After a reboot,** open the scheduler once. The docs don't say whether wakeups survive one.
- **NBA feed:** `cdn.nba.com` sometimes refuses requests that don't look like a browser. I couldn't fetch it from my sandbox to check. If NBA games don't show up, that's the first thing to look at in the plugin logs.
- **Unconfirmed:** plugins are in developer preview. Exact permission-entry shapes (`LaunchApps`, `InvokeAction`) and the NBA response fields come from docs and other projects' code, not from a live test.

## Tests

```sh
cd sports-plugin && npm ci && cd .. && node --test sports-plugin/test/*.test.cjs tests/*.test.cjs
```

There are 26 tests:

- **Feed parsing:** every league's parser (live, intermission/halftime, OT and extra innings, postponed games)
- **Team catalogue:** 30/32/30/32 teams with unique keys
- **Matching:** MLB is matched by team id because its feed uses abbreviations like AZ
- **Priority ranking:** live > soon > final, a higher team preempting a lower one, and followed teams playing each other
- **Plugin behavior:** only followed leagues are fetched, and a failed league feed drops out
- **Wakeup planning:** simultaneous starts share one wakeup, the 7-slot cap, the lead time
- **Scheduler flows:** game wakeup, refresh wakeup, opened by hand, the settings page saving to the plugin, a failed save
- **Game Day face:** team colors, ordering, the return logic, score alerts (baseline on open, overturned scores, walk-offs, two teams at once, alerts turned off)

The C code was syntax-checked for color and black-and-white watches against API stubs. It hasn't been built with the real SDK or run on a watch.
