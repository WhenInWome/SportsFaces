// Team catalogue for the four leagues. Each entry: [abbreviation, nickname, city, primary color].
// The abbreviation is what that league's own feed uses (MLB also needs its numeric team id).
// A team's key is "<league>:<abbreviation>", e.g. "nhl:COL", because abbreviations repeat
// across leagues (COL is both the Rockies and the Avalanche).

var TEAMS = {
  mlb: [
    // [abbrev, nickname, city, color, statsapi team id]
    ['ARI', 'Diamondbacks', 'Arizona', 'A71930', 109], ['ATH', 'Athletics', 'Athletics', '003831', 133],
    ['ATL', 'Braves', 'Atlanta', 'CE1141', 144], ['BAL', 'Orioles', 'Baltimore', 'DF4601', 110],
    ['BOS', 'Red Sox', 'Boston', 'BD3039', 111], ['CHC', 'Cubs', 'Chicago', '0E3386', 112],
    ['CWS', 'White Sox', 'Chicago', '27251F', 145], ['CIN', 'Reds', 'Cincinnati', 'C6011F', 113],
    ['CLE', 'Guardians', 'Cleveland', '00385D', 114], ['COL', 'Rockies', 'Colorado', '33006F', 115],
    ['DET', 'Tigers', 'Detroit', '0C2340', 116], ['HOU', 'Astros', 'Houston', 'EB6E1F', 117],
    ['KC', 'Royals', 'Kansas City', '004687', 118], ['LAA', 'Angels', 'Los Angeles', 'BA0021', 108],
    ['LAD', 'Dodgers', 'Los Angeles', '005A9C', 119], ['MIA', 'Marlins', 'Miami', '00A3E0', 146],
    ['MIL', 'Brewers', 'Milwaukee', '12284B', 158], ['MIN', 'Twins', 'Minnesota', '002B5C', 142],
    ['NYM', 'Mets', 'New York', '002D72', 121], ['NYY', 'Yankees', 'New York', '0C2340', 147],
    ['PHI', 'Phillies', 'Philadelphia', 'E81828', 143], ['PIT', 'Pirates', 'Pittsburgh', '27251F', 134],
    ['SD', 'Padres', 'San Diego', '2F241D', 135], ['SF', 'Giants', 'San Francisco', 'FD5A1E', 137],
    ['SEA', 'Mariners', 'Seattle', '0C2C56', 136], ['STL', 'Cardinals', 'St. Louis', 'C41E3A', 138],
    ['TB', 'Rays', 'Tampa Bay', '092C5C', 139], ['TEX', 'Rangers', 'Texas', '003278', 140],
    ['TOR', 'Blue Jays', 'Toronto', '134A8E', 141], ['WSH', 'Nationals', 'Washington', 'AB0003', 120],
  ],
  nhl: [
    ['ANA', 'Ducks', 'Anaheim', 'F47A38'], ['BOS', 'Bruins', 'Boston', 'FFB81C'],
    ['BUF', 'Sabres', 'Buffalo', '003087'], ['CGY', 'Flames', 'Calgary', 'C8102E'],
    ['CAR', 'Hurricanes', 'Carolina', 'CE1126'], ['CHI', 'Blackhawks', 'Chicago', 'CF0A2C'],
    ['COL', 'Avalanche', 'Colorado', '6F263D'], ['CBJ', 'Blue Jackets', 'Columbus', '002654'],
    ['DAL', 'Stars', 'Dallas', '006847'], ['DET', 'Red Wings', 'Detroit', 'CE1126'],
    ['EDM', 'Oilers', 'Edmonton', 'FF4C00'], ['FLA', 'Panthers', 'Florida', 'C8102E'],
    ['LAK', 'Kings', 'Los Angeles', '111111'], ['MIN', 'Wild', 'Minnesota', '154734'],
    ['MTL', 'Canadiens', 'Montreal', 'AF1E2D'], ['NSH', 'Predators', 'Nashville', 'FFB81C'],
    ['NJD', 'Devils', 'New Jersey', 'CE1126'], ['NYI', 'Islanders', 'New York', '00539B'],
    ['NYR', 'Rangers', 'New York', '0038A8'], ['OTT', 'Senators', 'Ottawa', 'DA1A32'],
    ['PHI', 'Flyers', 'Philadelphia', 'F74902'], ['PIT', 'Penguins', 'Pittsburgh', 'FCB514'],
    ['SJS', 'Sharks', 'San Jose', '006D75'], ['SEA', 'Kraken', 'Seattle', '001628'],
    ['STL', 'Blues', 'St. Louis', '002F87'], ['TBL', 'Lightning', 'Tampa Bay', '002868'],
    ['TOR', 'Maple Leafs', 'Toronto', '00205B'], ['UTA', 'Mammoth', 'Utah', '6CACE4'],
    ['VAN', 'Canucks', 'Vancouver', '00205B'], ['VGK', 'Golden Knights', 'Vegas', 'B4975A'],
    ['WSH', 'Capitals', 'Washington', 'C8102E'], ['WPG', 'Jets', 'Winnipeg', '041E42'],
  ],
  nba: [
    ['ATL', 'Hawks', 'Atlanta', 'E03A3E'], ['BOS', 'Celtics', 'Boston', '007A33'],
    ['BKN', 'Nets', 'Brooklyn', '000000'], ['CHA', 'Hornets', 'Charlotte', '1D1160'],
    ['CHI', 'Bulls', 'Chicago', 'CE1141'], ['CLE', 'Cavaliers', 'Cleveland', '860038'],
    ['DAL', 'Mavericks', 'Dallas', '00538C'], ['DEN', 'Nuggets', 'Denver', '0E2240'],
    ['DET', 'Pistons', 'Detroit', 'C8102E'], ['GSW', 'Warriors', 'Golden State', '1D428A'],
    ['HOU', 'Rockets', 'Houston', 'CE1141'], ['IND', 'Pacers', 'Indiana', '002D62'],
    ['LAC', 'Clippers', 'LA', 'C8102E'], ['LAL', 'Lakers', 'Los Angeles', '552583'],
    ['MEM', 'Grizzlies', 'Memphis', '5D76A9'], ['MIA', 'Heat', 'Miami', '98002E'],
    ['MIL', 'Bucks', 'Milwaukee', '00471B'], ['MIN', 'Timberwolves', 'Minnesota', '0C2340'],
    ['NOP', 'Pelicans', 'New Orleans', '0C2340'], ['NYK', 'Knicks', 'New York', '006BB6'],
    ['OKC', 'Thunder', 'Oklahoma City', '007AC1'], ['ORL', 'Magic', 'Orlando', '0077C0'],
    ['PHI', '76ers', 'Philadelphia', '006BB6'], ['PHX', 'Suns', 'Phoenix', '1D1160'],
    ['POR', 'Trail Blazers', 'Portland', 'E03A3E'], ['SAC', 'Kings', 'Sacramento', '5A2D81'],
    ['SAS', 'Spurs', 'San Antonio', 'C4CED4'], ['TOR', 'Raptors', 'Toronto', 'CE1141'],
    ['UTA', 'Jazz', 'Utah', '002B5C'], ['WAS', 'Wizards', 'Washington', '002B5C'],
  ],
  nfl: [
    ['ARI', 'Cardinals', 'Arizona', '97233F'], ['ATL', 'Falcons', 'Atlanta', 'A71930'],
    ['BAL', 'Ravens', 'Baltimore', '241773'], ['BUF', 'Bills', 'Buffalo', '00338D'],
    ['CAR', 'Panthers', 'Carolina', '0085CA'], ['CHI', 'Bears', 'Chicago', '0B162A'],
    ['CIN', 'Bengals', 'Cincinnati', 'FB4F14'], ['CLE', 'Browns', 'Cleveland', '311D00'],
    ['DAL', 'Cowboys', 'Dallas', '041E42'], ['DEN', 'Broncos', 'Denver', 'FB4F14'],
    ['DET', 'Lions', 'Detroit', '0076B6'], ['GB', 'Packers', 'Green Bay', '203731'],
    ['HOU', 'Texans', 'Houston', '03202F'], ['IND', 'Colts', 'Indianapolis', '002C5F'],
    ['JAX', 'Jaguars', 'Jacksonville', '006778'], ['KC', 'Chiefs', 'Kansas City', 'E31837'],
    ['LV', 'Raiders', 'Las Vegas', '000000'], ['LAC', 'Chargers', 'Los Angeles', '0080C6'],
    ['LAR', 'Rams', 'Los Angeles', '003594'], ['MIA', 'Dolphins', 'Miami', '008E97'],
    ['MIN', 'Vikings', 'Minnesota', '4F2683'], ['NE', 'Patriots', 'New England', '002244'],
    ['NO', 'Saints', 'New Orleans', 'D3BC8D'], ['NYG', 'Giants', 'New York', '0B2265'],
    ['NYJ', 'Jets', 'New York', '125740'], ['PHI', 'Eagles', 'Philadelphia', '004C54'],
    ['PIT', 'Steelers', 'Pittsburgh', 'FFB612'], ['SF', '49ers', 'San Francisco', 'AA0000'],
    ['SEA', 'Seahawks', 'Seattle', '002244'], ['TB', 'Buccaneers', 'Tampa Bay', 'D50A0A'],
    ['TEN', 'Titans', 'Tennessee', '0C2340'], ['WSH', 'Commanders', 'Washington', '5A1414'],
  ],
};

var LEAGUE_NAMES = { mlb: 'MLB', nhl: 'NHL', nba: 'NBA', nfl: 'NFL' };

function teamKey(league, abbrev) {
  return league + ':' + abbrev;
}

/** Every team as { key, league, abbrev, name, city, color, mlbId }. */
function allTeams() {
  var out = [];
  Object.keys(TEAMS).forEach(function (league) {
    TEAMS[league].forEach(function (row) {
      out.push({
        key: teamKey(league, row[0]),
        league: league,
        abbrev: row[0],
        name: row[1],
        city: row[2],
        color: row[3],
        mlbId: row[4] || 0,
      });
    });
  });
  return out;
}

var BY_KEY = {};
allTeams().forEach(function (team) { BY_KEY[team.key] = team; });

function team(key) {
  return BY_KEY[key] || null;
}

/** Black text on light team colors, white on dark ones. */
function isLight(hex) {
  var n = parseInt(hex, 16);
  var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150;
}

module.exports = {
  TEAMS: TEAMS,
  LEAGUE_NAMES: LEAGUE_NAMES,
  allTeams: allTeams,
  team: team,
  teamKey: teamKey,
  isLight: isLight,
};
