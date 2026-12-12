// Built from src/ by scripts/build.mjs. Edit the sources, not this file.
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/teams.js
  var require_teams = __commonJS({
    "src/teams.js"(exports, module) {
      var TEAMS = {
        mlb: [
          // [abbrev, nickname, city, color, statsapi team id]
          ["ARI", "Diamondbacks", "Arizona", "A71930", 109],
          ["ATH", "Athletics", "Athletics", "003831", 133],
          ["ATL", "Braves", "Atlanta", "CE1141", 144],
          ["BAL", "Orioles", "Baltimore", "DF4601", 110],
          ["BOS", "Red Sox", "Boston", "BD3039", 111],
          ["CHC", "Cubs", "Chicago", "0E3386", 112],
          ["CWS", "White Sox", "Chicago", "27251F", 145],
          ["CIN", "Reds", "Cincinnati", "C6011F", 113],
          ["CLE", "Guardians", "Cleveland", "00385D", 114],
          ["COL", "Rockies", "Colorado", "33006F", 115],
          ["DET", "Tigers", "Detroit", "0C2340", 116],
          ["HOU", "Astros", "Houston", "EB6E1F", 117],
          ["KC", "Royals", "Kansas City", "004687", 118],
          ["LAA", "Angels", "Los Angeles", "BA0021", 108],
          ["LAD", "Dodgers", "Los Angeles", "005A9C", 119],
          ["MIA", "Marlins", "Miami", "00A3E0", 146],
          ["MIL", "Brewers", "Milwaukee", "12284B", 158],
          ["MIN", "Twins", "Minnesota", "002B5C", 142],
          ["NYM", "Mets", "New York", "002D72", 121],
          ["NYY", "Yankees", "New York", "0C2340", 147],
          ["PHI", "Phillies", "Philadelphia", "E81828", 143],
          ["PIT", "Pirates", "Pittsburgh", "27251F", 134],
          ["SD", "Padres", "San Diego", "2F241D", 135],
          ["SF", "Giants", "San Francisco", "FD5A1E", 137],
          ["SEA", "Mariners", "Seattle", "0C2C56", 136],
          ["STL", "Cardinals", "St. Louis", "C41E3A", 138],
          ["TB", "Rays", "Tampa Bay", "092C5C", 139],
          ["TEX", "Rangers", "Texas", "003278", 140],
          ["TOR", "Blue Jays", "Toronto", "134A8E", 141],
          ["WSH", "Nationals", "Washington", "AB0003", 120]
        ],
        nhl: [
          ["ANA", "Ducks", "Anaheim", "F47A38"],
          ["BOS", "Bruins", "Boston", "FFB81C"],
          ["BUF", "Sabres", "Buffalo", "003087"],
          ["CGY", "Flames", "Calgary", "C8102E"],
          ["CAR", "Hurricanes", "Carolina", "CE1126"],
          ["CHI", "Blackhawks", "Chicago", "CF0A2C"],
          ["COL", "Avalanche", "Colorado", "6F263D"],
          ["CBJ", "Blue Jackets", "Columbus", "002654"],
          ["DAL", "Stars", "Dallas", "006847"],
          ["DET", "Red Wings", "Detroit", "CE1126"],
          ["EDM", "Oilers", "Edmonton", "FF4C00"],
          ["FLA", "Panthers", "Florida", "C8102E"],
          ["LAK", "Kings", "Los Angeles", "111111"],
          ["MIN", "Wild", "Minnesota", "154734"],
          ["MTL", "Canadiens", "Montreal", "AF1E2D"],
          ["NSH", "Predators", "Nashville", "FFB81C"],
          ["NJD", "Devils", "New Jersey", "CE1126"],
          ["NYI", "Islanders", "New York", "00539B"],
          ["NYR", "Rangers", "New York", "0038A8"],
          ["OTT", "Senators", "Ottawa", "DA1A32"],
          ["PHI", "Flyers", "Philadelphia", "F74902"],
          ["PIT", "Penguins", "Pittsburgh", "FCB514"],
          ["SJS", "Sharks", "San Jose", "006D75"],
          ["SEA", "Kraken", "Seattle", "001628"],
          ["STL", "Blues", "St. Louis", "002F87"],
          ["TBL", "Lightning", "Tampa Bay", "002868"],
          ["TOR", "Maple Leafs", "Toronto", "00205B"],
          ["UTA", "Mammoth", "Utah", "6CACE4"],
          ["VAN", "Canucks", "Vancouver", "00205B"],
          ["VGK", "Golden Knights", "Vegas", "B4975A"],
          ["WSH", "Capitals", "Washington", "C8102E"],
          ["WPG", "Jets", "Winnipeg", "041E42"]
        ],
        nba: [
          ["ATL", "Hawks", "Atlanta", "E03A3E"],
          ["BOS", "Celtics", "Boston", "007A33"],
          ["BKN", "Nets", "Brooklyn", "000000"],
          ["CHA", "Hornets", "Charlotte", "1D1160"],
          ["CHI", "Bulls", "Chicago", "CE1141"],
          ["CLE", "Cavaliers", "Cleveland", "860038"],
          ["DAL", "Mavericks", "Dallas", "00538C"],
          ["DEN", "Nuggets", "Denver", "0E2240"],
          ["DET", "Pistons", "Detroit", "C8102E"],
          ["GSW", "Warriors", "Golden State", "1D428A"],
          ["HOU", "Rockets", "Houston", "CE1141"],
          ["IND", "Pacers", "Indiana", "002D62"],
          ["LAC", "Clippers", "LA", "C8102E"],
          ["LAL", "Lakers", "Los Angeles", "552583"],
          ["MEM", "Grizzlies", "Memphis", "5D76A9"],
          ["MIA", "Heat", "Miami", "98002E"],
          ["MIL", "Bucks", "Milwaukee", "00471B"],
          ["MIN", "Timberwolves", "Minnesota", "0C2340"],
          ["NOP", "Pelicans", "New Orleans", "0C2340"],
          ["NYK", "Knicks", "New York", "006BB6"],
          ["OKC", "Thunder", "Oklahoma City", "007AC1"],
          ["ORL", "Magic", "Orlando", "0077C0"],
          ["PHI", "76ers", "Philadelphia", "006BB6"],
          ["PHX", "Suns", "Phoenix", "1D1160"],
          ["POR", "Trail Blazers", "Portland", "E03A3E"],
          ["SAC", "Kings", "Sacramento", "5A2D81"],
          ["SAS", "Spurs", "San Antonio", "C4CED4"],
          ["TOR", "Raptors", "Toronto", "CE1141"],
          ["UTA", "Jazz", "Utah", "002B5C"],
          ["WAS", "Wizards", "Washington", "002B5C"]
        ],
        nfl: [
          ["ARI", "Cardinals", "Arizona", "97233F"],
          ["ATL", "Falcons", "Atlanta", "A71930"],
          ["BAL", "Ravens", "Baltimore", "241773"],
          ["BUF", "Bills", "Buffalo", "00338D"],
          ["CAR", "Panthers", "Carolina", "0085CA"],
          ["CHI", "Bears", "Chicago", "0B162A"],
          ["CIN", "Bengals", "Cincinnati", "FB4F14"],
          ["CLE", "Browns", "Cleveland", "311D00"],
          ["DAL", "Cowboys", "Dallas", "041E42"],
          ["DEN", "Broncos", "Denver", "FB4F14"],
          ["DET", "Lions", "Detroit", "0076B6"],
          ["GB", "Packers", "Green Bay", "203731"],
          ["HOU", "Texans", "Houston", "03202F"],
          ["IND", "Colts", "Indianapolis", "002C5F"],
          ["JAX", "Jaguars", "Jacksonville", "006778"],
          ["KC", "Chiefs", "Kansas City", "E31837"],
          ["LV", "Raiders", "Las Vegas", "000000"],
          ["LAC", "Chargers", "Los Angeles", "0080C6"],
          ["LAR", "Rams", "Los Angeles", "003594"],
          ["MIA", "Dolphins", "Miami", "008E97"],
          ["MIN", "Vikings", "Minnesota", "4F2683"],
          ["NE", "Patriots", "New England", "002244"],
          ["NO", "Saints", "New Orleans", "D3BC8D"],
          ["NYG", "Giants", "New York", "0B2265"],
          ["NYJ", "Jets", "New York", "125740"],
          ["PHI", "Eagles", "Philadelphia", "004C54"],
          ["PIT", "Steelers", "Pittsburgh", "FFB612"],
          ["SF", "49ers", "San Francisco", "AA0000"],
          ["SEA", "Seahawks", "Seattle", "002244"],
          ["TB", "Buccaneers", "Tampa Bay", "D50A0A"],
          ["TEN", "Titans", "Tennessee", "0C2340"],
          ["WSH", "Commanders", "Washington", "5A1414"]
        ]
      };
      var LEAGUE_NAMES = { mlb: "MLB", nhl: "NHL", nba: "NBA", nfl: "NFL" };
      function teamKey(league, abbrev) {
        return league + ":" + abbrev;
      }
      function allTeams() {
        var out = [];
        Object.keys(TEAMS).forEach(function(league) {
          TEAMS[league].forEach(function(row) {
            out.push({
              key: teamKey(league, row[0]),
              league,
              abbrev: row[0],
              name: row[1],
              city: row[2],
              color: row[3],
              mlbId: row[4] || 0
            });
          });
        });
        return out;
      }
      var BY_KEY = {};
      allTeams().forEach(function(team2) {
        BY_KEY[team2.key] = team2;
      });
      function team(key) {
        return BY_KEY[key] || null;
      }
      function isLight(hex) {
        var n = parseInt(hex, 16);
        var r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
        return 0.299 * r + 0.587 * g + 0.114 * b > 150;
      }
      module.exports = {
        TEAMS,
        LEAGUE_NAMES,
        allTeams,
        team,
        teamKey,
        isLight
      };
    }
  });

  // src/util.js
  var require_util = __commonJS({
    "src/util.js"(exports, module) {
      function pad(n) {
        return n < 10 ? "0" + n : String(n);
      }
      function localDate(date) {
        return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
      }
      function compactDate(date) {
        return localDate(date).replace(/-/g, "");
      }
      function addDays(date, days) {
        var copy = new Date(date.getTime());
        copy.setDate(copy.getDate() + days);
        return copy;
      }
      function ordinal(n) {
        var suffix = ["th", "st", "nd", "rd"];
        var v = n % 100;
        return n + (suffix[(v - 20) % 10] || suffix[v] || suffix[0]);
      }
      function clockTime(date) {
        var h = date.getHours();
        return (h % 12 || 12) + ":" + pad(date.getMinutes()) + (h >= 12 ? " PM" : " AM");
      }
      function getJson(url) {
        return Promise.resolve().then(function() {
          return fetch(url);
        }).then(function(response) {
          if (!response.ok) {
            console.error("[GameDaySports] HTTP " + response.status + " from " + url);
            return null;
          }
          return response.json();
        }).catch(function(e) {
          console.error("[GameDaySports] request to " + url + " failed: " + e);
          return null;
        });
      }
      module.exports = {
        localDate,
        compactDate,
        addDays,
        ordinal,
        clockTime,
        getJson
      };
    }
  });

  // src/leagues.js
  var require_leagues = __commonJS({
    "src/leagues.js"(exports, module) {
      var util = require_util();
      var HOSTS = {
        mlb: "statsapi.mlb.com",
        nhl: "api-web.nhle.com",
        nba: "cdn.nba.com",
        nfl: "site.api.espn.com"
      };
      function score(value) {
        if (value === void 0 || value === null || value === "") return null;
        var n = typeof value === "object" ? Number(value.value) : Number(value);
        return isFinite(n) ? n : null;
      }
      function mlbParse(json) {
        var games = [];
        (json && json.dates || []).forEach(function(day) {
          (day.games || []).forEach(function(game) {
            var abstract = game.status && game.status.abstractGameState;
            var detailed = game.status && game.status.detailedState || "";
            var state = abstract === "Live" ? "live" : abstract === "Final" ? "final" : "pre";
            var start = new Date(game.gameDate);
            var line = game.linescore || {};
            var status;
            if (state === "live") {
              var half = line.inningState || line.inningHalf || "";
              var inning = line.currentInningOrdinal || (line.currentInning ? util.ordinal(line.currentInning) : "");
              status = (half ? half.slice(0, 3) + " " : "") + inning;
              if ((half === "Top" || half === "Bottom") && typeof line.outs === "number") {
                status += " " + line.outs + (line.outs === 1 ? " out" : " outs");
              }
              if (detailed && detailed !== "In Progress") status = detailed;
            } else if (state === "final") {
              status = detailed === "Final" || detailed === "Game Over" ? "Final" : detailed;
              if (status === "Final" && line.currentInning && line.currentInning !== 9) status += "/" + line.currentInning;
            } else {
              status = util.clockTime(start);
            }
            function side(s) {
              var t = s.team || {};
              return { abbrev: t.abbreviation || "", mlbId: t.id, score: score(s.score) };
            }
            games.push({
              id: "mlb-" + game.gamePk,
              league: "mlb",
              startMs: start.getTime(),
              state,
              status,
              home: side(game.teams.home),
              away: side(game.teams.away)
            });
          });
        });
        return games;
      }
      function mlbUrl(from, to, live) {
        return "https://" + HOSTS.mlb + "/api/v1/schedule?sportId=1&startDate=" + util.localDate(from) + "&endDate=" + util.localDate(to) + "&hydrate=team" + (live ? ",linescore" : "");
      }
      var mlb = {
        live: function(now) {
          return util.getJson(mlbUrl(util.addDays(now, -1), now, true)).then(function(json) {
            return json ? mlbParse(json) : null;
          });
        },
        upcoming: function(now) {
          return util.getJson(mlbUrl(now, util.addDays(now, 7), false)).then(function(json) {
            return json ? mlbParse(json) : null;
          });
        }
      };
      function nhlPeriod(d) {
        if (!d) return "";
        if (d.periodType === "SO") return "SO";
        if (d.periodType === "OT") {
          var extra = d.number - (d.maxRegulationPeriods || 3);
          return extra > 1 ? extra + "OT" : "OT";
        }
        return util.ordinal(d.number);
      }
      function nhlParse(json) {
        return (json && json.games || []).map(function(game) {
          var s = game.gameState;
          var scheduleState = game.gameScheduleState || "OK";
          var state = s === "LIVE" || s === "CRIT" ? "live" : s === "FINAL" || s === "OFF" || scheduleState !== "OK" ? "final" : "pre";
          var start = new Date(game.startTimeUTC);
          var clock = game.clock || {};
          var period = nhlPeriod(game.periodDescriptor);
          var status;
          if (state === "live") status = clock.inIntermission ? "INT after " + period : (period + " " + (clock.timeRemaining || "")).trim();
          else if (state === "final") {
            var last = game.periodDescriptor && game.periodDescriptor.periodType;
            status = scheduleState !== "OK" ? scheduleState === "PPD" ? "Postponed" : scheduleState : last === "OT" || last === "SO" ? "Final/" + period : "Final";
          } else status = util.clockTime(start);
          return {
            id: "nhl-" + game.id,
            league: "nhl",
            startMs: start.getTime(),
            state,
            status,
            home: { abbrev: (game.homeTeam || {}).abbrev || "", score: score((game.homeTeam || {}).score) },
            away: { abbrev: (game.awayTeam || {}).abbrev || "", score: score((game.awayTeam || {}).score) }
          };
        });
      }
      var nhl = {
        live: function(now) {
          var base = "https://" + HOSTS.nhl + "/v1/score/";
          return Promise.all([util.getJson(base + util.localDate(util.addDays(now, -1))), util.getJson(base + util.localDate(now))]).then(function(days) {
            if (!days[0] && !days[1]) return null;
            return nhlParse(days[0]).concat(nhlParse(days[1]));
          });
        },
        // One call per followed club: the club week schedule is small, the league-wide one isn't.
        upcoming: function(now, abbrevs) {
          return Promise.all(abbrevs.map(function(abbrev) {
            return util.getJson("https://" + HOSTS.nhl + "/v1/club-schedule/" + abbrev + "/week/now");
          })).then(function(weeks) {
            if (weeks.every(function(w) {
              return !w;
            })) return null;
            return weeks.reduce(function(all, w) {
              return all.concat(nhlParse(w));
            }, []);
          });
        }
      };
      function nbaGame(game) {
        var code = Number(game.gameStatus);
        var text = (game.gameStatusText || "").trim();
        var postponed = /^(PPD|Postponed|Cancel)/i.test(text);
        var state = postponed || code === 3 ? "final" : code === 2 ? "live" : "pre";
        var start = new Date(game.gameTimeUTC || game.gameDateTimeUTC);
        var status = state === "pre" ? util.clockTime(start) : postponed ? "Postponed" : text;
        function side(t) {
          t = t || {};
          return { abbrev: t.teamTricode || "", score: score(t.score) };
        }
        return {
          id: "nba-" + game.gameId,
          league: "nba",
          startMs: start.getTime(),
          state,
          status,
          home: side(game.homeTeam),
          away: side(game.awayTeam)
        };
      }
      function nbaParseScoreboard(json) {
        return (json && json.scoreboard && json.scoreboard.games || []).map(nbaGame);
      }
      function nbaParseSchedule(json, fromMs, toMs) {
        var out = [];
        (json && json.leagueSchedule && json.leagueSchedule.gameDates || []).forEach(function(day) {
          (day.games || []).forEach(function(game) {
            var t = new Date(game.gameDateTimeUTC).getTime();
            if (t >= fromMs && t <= toMs) out.push(nbaGame(game));
          });
        });
        return out;
      }
      var nba = {
        live: function() {
          return util.getJson("https://" + HOSTS.nba + "/static/json/liveData/scoreboard/todaysScoreboard_00.json").then(function(json) {
            return json ? nbaParseScoreboard(json) : null;
          });
        },
        // The season schedule is one big file, so only the next week's games are kept.
        upcoming: function(now) {
          return util.getJson("https://" + HOSTS.nba + "/static/json/staticData/scheduleLeagueV2_1.json").then(function(json) {
            return json ? nbaParseSchedule(json, now.getTime() - 6 * 36e5, util.addDays(now, 7).getTime()) : null;
          });
        }
      };
      function nflParse(json) {
        return (json && json.events || []).map(function(event) {
          var comp = (event.competitions || [])[0] || {};
          var type = (comp.status || event.status || {}).type || {};
          var postponed = /POSTPONED|CANCELED|CANCELLED/.test(type.name || "");
          var state = postponed || type.state === "post" ? "final" : type.state === "in" ? "live" : "pre";
          var start = new Date(event.date);
          var status = state === "pre" ? util.clockTime(start) : postponed ? "Postponed" : type.shortDetail || type.detail || "";
          var home = {}, away = {};
          (comp.competitors || []).forEach(function(c) {
            var side = { abbrev: (c.team || {}).abbreviation || "", score: state === "pre" ? null : score(c.score) };
            if (c.homeAway === "home") home = side;
            else away = side;
          });
          return { id: "nfl-" + event.id, league: "nfl", startMs: start.getTime(), state, status, home, away };
        });
      }
      function nflUrl(from, to) {
        return "https://" + HOSTS.nfl + "/apis/site/v2/sports/football/nfl/scoreboard?limit=100&dates=" + util.compactDate(from) + "-" + util.compactDate(to);
      }
      var nfl = {
        live: function(now) {
          return util.getJson(nflUrl(util.addDays(now, -1), now)).then(function(json) {
            return json ? nflParse(json) : null;
          });
        },
        upcoming: function(now) {
          return util.getJson(nflUrl(now, util.addDays(now, 7))).then(function(json) {
            return json ? nflParse(json) : null;
          });
        }
      };
      module.exports = {
        HOSTS,
        providers: { mlb, nhl, nba, nfl },
        mlbParse,
        nhlParse,
        nbaParseScoreboard,
        nbaParseSchedule,
        nflParse
      };
    }
  });

  // src/games.js
  var require_games = __commonJS({
    "src/games.js"(exports, module) {
      var teams = require_teams();
      var util = require_util();
      function sideOf(game, team) {
        function is(side) {
          if (!side) return false;
          if (team.league === "mlb") return side.mlbId === team.mlbId;
          return side.abbrev === team.abbrev;
        }
        if (game.league !== team.league) return null;
        if (is(game.home)) return "home";
        if (is(game.away)) return "away";
        return null;
      }
      function pickForTeam(games, team, now) {
        var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        var order = { live: 0, pre: 1, final: 2 };
        var candidates = games.filter(function(g) {
          return sideOf(g, team) && (g.state === "live" || g.startMs >= todayStart);
        });
        candidates.sort(function(a, b) {
          if (order[a.state] !== order[b.state]) return order[a.state] - order[b.state];
          return a.state === "final" ? b.startMs - a.startMs : a.startMs - b.startMs;
        });
        return candidates[0] || null;
      }
      function describe(game, team) {
        var side = sideOf(game, team);
        var us = game[side];
        var them = game[side === "home" ? "away" : "home"];
        var opp = them.abbrev || "???";
        var matchup = side === "home" ? opp + " @ " + team.abbrev : team.abbrev + " @ " + opp;
        var scoreLine = us.score === null || us.score === void 0 || game.state === "pre" ? matchup : team.abbrev + " " + us.score + "  " + opp + " " + them.score;
        return {
          matchup,
          score: scoreLine,
          opponent: opp,
          home: side === "home",
          usScore: us.score,
          themScore: them.score
        };
      }
      var SOON_MS = 30 * 60 * 1e3;
      function rankOf(game, priority, nowMs) {
        if (!game) return 900 + priority;
        if (game.state === "live") return priority;
        if (game.state === "pre" && game.startMs - nowMs <= SOON_MS) return 100 + priority;
        if (game.state === "final") return 200 + priority;
        return 300 + priority;
      }
      function teamGames(games, followed, now) {
        var claimed = {};
        return followed.map(function(key, priority) {
          var team = teams.team(key);
          if (!team) return null;
          var game = pickForTeam(games, team, now);
          if (game && claimed[game.id]) game = null;
          if (game) claimed[game.id] = true;
          return { team, priority, game, rank: rankOf(game, priority, now.getTime()) };
        }).filter(Boolean);
      }
      function upcomingFor(games, followed, now) {
        var seen = {};
        var out = [];
        followed.forEach(function(key, priority) {
          var team = teams.team(key);
          if (!team) return;
          games.forEach(function(g) {
            if (seen[g.id] || !sideOf(g, team) || g.state === "final") return;
            if (g.startMs < now.getTime() - 6 * 36e5) return;
            seen[g.id] = true;
            out.push({ game: g, team, priority });
          });
        });
        return out.sort(function(a, b) {
          return a.game.startMs - b.game.startMs || a.priority - b.priority;
        });
      }
      function text(value) {
        return { shortText: { text: String(value) } };
      }
      function gameProperties(entry) {
        var team = entry.team;
        var props = {
          name: text(team.name),
          team: text(team.key),
          league: text(team.league),
          priority: { numericValue: { value: entry.priority } },
          rank: { numericValue: { value: entry.rank } },
          color: text(team.color),
          text_dark: { boolean: { value: teams.isLight(team.color) } }
        };
        var game = entry.game;
        if (!game) {
          props.state = text("none");
          props.live = { boolean: { value: false } };
          props.matchup = text("");
          props.score = text("");
          props.status = text("No game today");
          props.game_id = text("");
          return props;
        }
        var d = describe(game, team);
        props.state = text(game.state);
        props.live = { boolean: { value: game.state === "live" } };
        props.starts_at = { timestamp: { value: Math.floor(game.startMs / 1e3) } };
        props.matchup = text(d.matchup);
        props.score = text(d.score);
        props.status = text(game.status);
        props.game_id = text(game.id);
        if (typeof d.usScore === "number" && game.state !== "pre") {
          props.us_score = { numericValue: { value: d.usScore } };
          props.them_score = { numericValue: { value: d.themScore || 0 } };
        }
        return props;
      }
      function upcomingProperties(entry) {
        var d = describe(entry.game, entry.team);
        return {
          name: text(entry.team.name),
          team: text(entry.team.key),
          league: text(entry.team.league),
          priority: { numericValue: { value: entry.priority } },
          starts_at: { timestamp: { value: Math.floor(entry.game.startMs / 1e3) } },
          matchup: text(d.matchup),
          game_id: text(entry.game.id)
        };
      }
      module.exports = {
        sideOf,
        pickForTeam,
        describe,
        rankOf,
        teamGames,
        upcomingFor,
        gameProperties,
        upcomingProperties,
        localDate: util.localDate
      };
    }
  });

  // src/index.js
  var require_index = __commonJS({
    "src/index.js"(exports, module) {
      var teams = require_teams();
      var leagues = require_leagues();
      var games = require_games();
      var SETTINGS_KEY = "gameday.settings.v1";
      var DEFAULT_SETTINGS = { teams: ["mlb:COL", "nhl:COL"], homeFace: "", leadMinutes: 2, scoreBuzz: true };
      var LIVE_REFRESH_MS = 30 * 1e3;
      var IDLE_REFRESH_MS = 5 * 60 * 1e3;
      var ALL_SOURCES = ["gameday/game", "gameday/upcoming", "gameday/settings"];
      function settings() {
        var saved;
        try {
          saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
        } catch (e) {
          saved = null;
        }
        var out = {};
        Object.keys(DEFAULT_SETTINGS).forEach(function(k) {
          out[k] = saved && saved[k] !== void 0 ? saved[k] : DEFAULT_SETTINGS[k];
        });
        out.teams = (out.teams || []).filter(function(key) {
          return !!teams.team(key);
        });
        return out;
      }
      function applySettings(args) {
        var next = settings();
        if (Array.isArray(args.teams)) {
          var seen = {};
          next.teams = args.teams.map(String).filter(function(key) {
            if (seen[key] || !teams.team(key)) return false;
            seen[key] = true;
            return true;
          });
        }
        if (typeof args.homeFace === "string") next.homeFace = args.homeFace.toLowerCase();
        if (typeof args.leadMinutes === "number" && isFinite(args.leadMinutes)) {
          next.leadMinutes = Math.max(0, Math.min(30, Math.round(args.leadMinutes)));
        }
        if (typeof args.scoreBuzz === "boolean") next.scoreBuzz = args.scoreBuzz;
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        return next;
      }
      function leaguesFor(followed) {
        var out = {};
        followed.forEach(function(key) {
          var team = teams.team(key);
          if (!team) return;
          (out[team.league] = out[team.league] || []).push(team.abbrev);
        });
        return out;
      }
      function fetchAll(kind, now, followed) {
        var needed = leaguesFor(followed);
        var names = Object.keys(needed);
        return Promise.all(names.map(function(league) {
          return leagues.providers[league][kind](now, needed[league]);
        })).then(function(results) {
          var byLeague = {};
          names.forEach(function(league, i) {
            byLeague[league] = results[i];
          });
          return byLeague;
        });
      }
      function flatten(byLeague) {
        return Object.keys(byLeague).reduce(function(all, league) {
          return all.concat(byLeague[league] || []);
        }, []);
      }
      function serveGames(respond) {
        var now = /* @__PURE__ */ new Date();
        var followed = settings().teams;
        return fetchAll("live", now, followed).then(function(byLeague) {
          var failed = Object.keys(byLeague).filter(function(l) {
            return !byLeague[l];
          });
          if (followed.length && failed.length === Object.keys(byLeague).length) {
            respond.error("PLUGIN_UNAVAILABLE", "Couldn't reach the score services.");
            return;
          }
          var entries = games.teamGames(flatten(byLeague), followed, now).filter(function(e) {
            return byLeague[e.team.league];
          });
          var anyLive = entries.some(function(e) {
            return e.game && e.game.state === "live";
          });
          respond.data({
            validUntilMs: Date.now() + (anyLive ? LIVE_REFRESH_MS : IDLE_REFRESH_MS),
            instances: entries.map(function(e) {
              return { instanceId: e.team.key, properties: games.gameProperties(e) };
            })
          });
        });
      }
      function serveUpcoming(respond) {
        var now = /* @__PURE__ */ new Date();
        var followed = settings().teams;
        return fetchAll("upcoming", now, followed).then(function(byLeague) {
          var list = games.upcomingFor(flatten(byLeague), followed, now);
          respond.data({
            validUntilMs: Date.now() + 60 * 60 * 1e3,
            instances: list.map(function(e) {
              return { instanceId: e.game.id, properties: games.upcomingProperties(e) };
            })
          });
        });
      }
      function serveSettings(respond) {
        var s = settings();
        respond.data({
          instances: [{
            instanceId: "settings",
            properties: {
              teams: { longText: { text: s.teams.join(",") } },
              home_face: { shortText: { text: s.homeFace } },
              lead_minutes: { numericValue: { value: s.leadMinutes } },
              score_buzz: { boolean: { value: !!s.scoreBuzz } }
            }
          }]
        });
      }
      function serveCatalogue(respond) {
        respond.data({
          instances: teams.allTeams().map(function(t) {
            return {
              instanceId: t.key,
              properties: {
                name: { shortText: { text: t.city + " " + t.name } },
                league: { shortText: { text: t.league } },
                abbrev: { shortText: { text: t.abbrev } },
                color: { shortText: { text: t.color } }
              }
            };
          })
        });
      }
      function handleSource(request, respond) {
        switch (request.item) {
          case "upcoming":
            return serveUpcoming(respond);
          case "settings":
            return serveSettings(respond);
          case "team":
            return serveCatalogue(respond);
          default:
            return serveGames(respond);
        }
      }
      function handleAction(request, respond) {
        if (request.action !== "set_settings") {
          respond.error("INVALID_REQUEST", "Unsupported action: " + request.action);
          return;
        }
        var next = applySettings(request.args || {});
        Pebble.refreshSources(ALL_SOURCES);
        respond.ok({ text: "Following " + next.teams.length + " teams", refreshed: ALL_SOURCES });
      }
      if (typeof Pebble !== "undefined" && Pebble.registerSourceHandler) {
        Pebble.registerSourceHandler(handleSource);
        Pebble.registerActionHandler(handleAction);
      }
      module.exports = {
        settings,
        applySettings,
        handleSource,
        handleAction,
        leaguesFor
      };
    }
  });
  require_index();
})();
