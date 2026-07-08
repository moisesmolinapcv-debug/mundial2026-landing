/* ==========================================================================
   KNOCKOUT STAGE DATA — FIFA WORLD CUP 2026
   32 partidos de eliminación directa (Matches 73-104)
   ========================================================================== */

const KNOCKOUT_CONFIG = {
  supabaseUrl: 'https://qylkttgxfaewsjelomeu.supabase.co',
  supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5bGt0dGd4ZmFld3NqZWxvbWV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMjA4MDksImV4cCI6MjA5Nzc5NjgwOX0.e7mobpZPq9yKv4Pd1zCKvv46L8m1rLKiVGH5s_CkOsM',
  tableName: 'knockout_matches'
};

// Rounds metadata for UI
const KNOCKOUT_ROUNDS = [
  { id: 'R32', label: 'Dieciseisavos', shortLabel: '16vos', matchCount: 16, icon: 'fa-circle-play' },
  { id: 'R16', label: 'Octavos', shortLabel: '8vos', matchCount: 8, icon: 'fa-bolt' },
  { id: 'QF',  label: 'Cuartos', shortLabel: 'Cuartos', matchCount: 4, icon: 'fa-fire' },
  { id: 'SF',  label: 'Semifinales', shortLabel: 'Semis', matchCount: 2, icon: 'fa-star' },
  { id: '3RD', label: 'Tercer Puesto', shortLabel: '3er Puesto', matchCount: 1, icon: 'fa-medal' },
  { id: 'FINAL', label: 'Final', shortLabel: 'Final', matchCount: 1, icon: 'fa-trophy' }
];

// Initial seed data for when Supabase is not yet populated
// Projected teams based on current group stage standings (June 23, 2026)
const KNOCKOUT_SEED_DATA = [
  {
    match_no: 73, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 3,
    team1_name: 'Sudáfrica', team1_flag: 'za', team1_source: '2A',
    team2_name: 'Canadá', team2_flag: 'ca', team2_source: '2B',
    team1_score: 0, team2_score: 1, winner_team: 'Canadá',
    match_date: '2026-06-28', match_time: '15:00', venue: 'Los Angeles',
    status: 'finished', feeds_match_no: 90, feeds_slot: 'team1'
  },
  {
    match_no: 74, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 1,
    team1_name: 'Alemania', team1_flag: 'de', team1_source: '1E',
    team2_name: 'Paraguay', team2_flag: 'py', team2_source: '3-ABCDF',
    team1_score: 1, team2_score: 1, winner_team: 'Paraguay',
    match_date: '2026-06-29', match_time: '16:30', venue: 'Boston',
    status: 'finished', feeds_match_no: 89, feeds_slot: 'team1'
  },
  {
    match_no: 75, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 4,
    team1_name: 'Países Bajos', team1_flag: 'nl', team1_source: '1F',
    team2_name: 'Marruecos', team2_flag: 'ma', team2_source: '2C',
    team1_score: 1, team2_score: 1, winner_team: 'Marruecos',
    match_date: '2026-06-29', match_time: '21:00', venue: 'Monterrey',
    status: 'finished', feeds_match_no: 90, feeds_slot: 'team2'
  },
  {
    match_no: 76, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 1,
    team1_name: 'Brasil', team1_flag: 'br', team1_source: '1C',
    team2_name: 'Japón', team2_flag: 'jp', team2_source: '2F',
    team1_score: 2, team2_score: 1, winner_team: 'Brasil',
    match_date: '2026-06-29', match_time: '13:00', venue: 'Houston',
    status: 'finished', feeds_match_no: 91, feeds_slot: 'team1'
  },
  {
    match_no: 77, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 2,
    team1_name: 'Francia', team1_flag: 'fr', team1_source: '1I',
    team2_name: 'Suecia', team2_flag: 'se', team2_source: '3-CDFGH',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-06-30', match_time: '17:00', venue: 'New York/New Jersey',
    status: 'scheduled', feeds_match_no: 89, feeds_slot: 'team2'
  },
  {
    match_no: 78, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 2,
    team1_name: 'Costa de Marfil', team1_flag: 'ci', team1_source: '2E',
    team2_name: 'Noruega', team2_flag: 'no', team2_source: '2I',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-06-30', match_time: '13:00', venue: 'Dallas',
    status: 'scheduled', feeds_match_no: 91, feeds_slot: 'team2'
  },
  {
    match_no: 79, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 3,
    team1_name: 'México', team1_flag: 'mx', team1_source: '1A',
    team2_name: 'Ecuador', team2_flag: 'ec', team2_source: '3-CEFHI',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-06-30', match_time: '21:00', venue: 'Mexico City',
    status: 'scheduled', feeds_match_no: 92, feeds_slot: 'team1'
  },
  {
    match_no: 80, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 4,
    team1_name: 'Inglaterra', team1_flag: 'gb-eng', team1_source: '1L',
    team2_name: 'RD Congo', team2_flag: 'cd', team2_source: '3-EHIJK',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-01', match_time: '12:00', venue: 'Atlanta',
    status: 'scheduled', feeds_match_no: 92, feeds_slot: 'team2'
  },
  {
    match_no: 81, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 7,
    team1_name: 'EE.UU.', team1_flag: 'us', team1_source: '1D',
    team2_name: 'Bosnia/Herzeg.', team2_flag: 'ba', team2_source: '3-BEFIJ',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-01', match_time: '20:00', venue: 'San Francisco Bay Area',
    status: 'scheduled', feeds_match_no: 94, feeds_slot: 'team1'
  },
  {
    match_no: 82, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 8,
    team1_name: 'Bélgica', team1_flag: 'be', team1_source: '1G',
    team2_name: 'Senegal', team2_flag: 'sn', team2_source: '3-AEHIJ',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-01', match_time: '16:00', venue: 'Seattle',
    status: 'scheduled', feeds_match_no: 94, feeds_slot: 'team2'
  },
  {
    match_no: 83, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 5,
    team1_name: 'Portugal', team1_flag: 'pt', team1_source: '2K',
    team2_name: 'Croacia', team2_flag: 'hr', team2_source: '2L',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-02', match_time: '19:00', venue: 'Toronto',
    status: 'scheduled', feeds_match_no: 93, feeds_slot: 'team1'
  },
  {
    match_no: 84, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'left', bracket_position: 6,
    team1_name: 'España', team1_flag: 'es', team1_source: '1H',
    team2_name: 'Austria', team2_flag: 'at', team2_source: '2J',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-02', match_time: '15:00', venue: 'Los Angeles',
    status: 'scheduled', feeds_match_no: 93, feeds_slot: 'team2'
  },
  {
    match_no: 85, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 5,
    team1_name: 'Suiza', team1_flag: 'ch', team1_source: '1B',
    team2_name: 'Argelia', team2_flag: 'dz', team2_source: '3-EFGIJ',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-02', match_time: '23:00', venue: 'Vancouver',
    status: 'scheduled', feeds_match_no: 96, feeds_slot: 'team1'
  },
  {
    match_no: 86, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 6,
    team1_name: 'Argentina', team1_flag: 'ar', team1_source: '1J',
    team2_name: 'Cabo Verde', team2_flag: 'cv', team2_source: '2H',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-03', match_time: '18:00', venue: 'Miami',
    status: 'scheduled', feeds_match_no: 95, feeds_slot: 'team1'
  },
  {
    match_no: 87, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 7,
    team1_name: 'Colombia', team1_flag: 'co', team1_source: '1K',
    team2_name: 'Ghana', team2_flag: 'gh', team2_source: '3-DEIJL',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-03', match_time: '21:30', venue: 'Kansas City',
    status: 'scheduled', feeds_match_no: 96, feeds_slot: 'team2'
  },
  {
    match_no: 88, round: 'R32', round_label: 'Dieciseisavos',
    bracket_side: 'right', bracket_position: 8,
    team1_name: 'Australia', team1_flag: 'au', team1_source: '2D',
    team2_name: 'Egipto', team2_flag: 'eg', team2_source: '2G',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-03', match_time: '14:00', venue: 'Dallas',
    status: 'scheduled', feeds_match_no: 95, feeds_slot: 'team2'
  },
  {
    match_no: 89, round: 'R16', round_label: 'Octavos',
    bracket_side: 'left', bracket_position: 1,
    team1_name: 'Paraguay', team1_flag: 'py', team1_source: 'W74',
    team2_name: null, team2_flag: null, team2_source: 'W77',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-04', match_time: '17:00', venue: 'Philadelphia',
    status: 'scheduled', feeds_match_no: 97, feeds_slot: 'team1'
  },
  {
    match_no: 90, round: 'R16', round_label: 'Octavos',
    bracket_side: 'left', bracket_position: 2,
    team1_name: 'Canadá', team1_flag: 'ca', team1_source: 'W73',
    team2_name: 'Marruecos', team2_flag: 'ma', team2_source: 'W75',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-04', match_time: '13:00', venue: 'Houston',
    status: 'scheduled', feeds_match_no: 97, feeds_slot: 'team2'
  },
  {
    match_no: 91, round: 'R16', round_label: 'Octavos',
    bracket_side: 'right', bracket_position: 1,
    team1_name: 'Brasil', team1_flag: 'br', team1_source: 'W76',
    team2_name: null, team2_flag: null, team2_source: 'W78',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-05', match_time: '16:00', venue: 'New York/New Jersey',
    status: 'scheduled', feeds_match_no: 99, feeds_slot: 'team1'
  },
  {
    match_no: 92, round: 'R16', round_label: 'Octavos',
    bracket_side: 'right', bracket_position: 2,
    team1_name: null, team1_flag: null, team1_source: 'W79',
    team2_name: null, team2_flag: null, team2_source: 'W80',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-05', match_time: '20:00', venue: 'Mexico City',
    status: 'scheduled', feeds_match_no: 99, feeds_slot: 'team2'
  },
  {
    match_no: 93, round: 'R16', round_label: 'Octavos',
    bracket_side: 'left', bracket_position: 3,
    team1_name: null, team1_flag: null, team1_source: 'W83',
    team2_name: null, team2_flag: null, team2_source: 'W84',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-06', match_time: '15:00', venue: 'Dallas',
    status: 'scheduled', feeds_match_no: 98, feeds_slot: 'team1'
  },
  {
    match_no: 94, round: 'R16', round_label: 'Octavos',
    bracket_side: 'left', bracket_position: 4,
    team1_name: null, team1_flag: null, team1_source: 'W81',
    team2_name: null, team2_flag: null, team2_source: 'W82',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-06', match_time: '20:00', venue: 'Seattle',
    status: 'scheduled', feeds_match_no: 98, feeds_slot: 'team2'
  },
  {
    match_no: 95, round: 'R16', round_label: 'Octavos',
    bracket_side: 'right', bracket_position: 3,
    team1_name: null, team1_flag: null, team1_source: 'W86',
    team2_name: null, team2_flag: null, team2_source: 'W88',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-07', match_time: '12:00', venue: 'Atlanta',
    status: 'scheduled', feeds_match_no: 100, feeds_slot: 'team1'
  },
  {
    match_no: 96, round: 'R16', round_label: 'Octavos',
    bracket_side: 'right', bracket_position: 4,
    team1_name: null, team1_flag: null, team1_source: 'W85',
    team2_name: null, team2_flag: null, team2_source: 'W87',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-07', match_time: '16:00', venue: 'Vancouver',
    status: 'scheduled', feeds_match_no: 100, feeds_slot: 'team2'
  },
  {
    match_no: 97, round: 'QF', round_label: 'Cuartos',
    bracket_side: 'left', bracket_position: 1,
    team1_name: null, team1_flag: null, team1_source: 'W89',
    team2_name: null, team2_flag: null, team2_source: 'W90',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-09', match_time: '16:00', venue: 'Boston',
    status: 'scheduled', feeds_match_no: 101, feeds_slot: 'team1'
  },
  {
    match_no: 98, round: 'QF', round_label: 'Cuartos',
    bracket_side: 'left', bracket_position: 2,
    team1_name: null, team1_flag: null, team1_source: 'W93',
    team2_name: null, team2_flag: null, team2_source: 'W94',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-10', match_time: '15:00', venue: 'Los Angeles',
    status: 'scheduled', feeds_match_no: 101, feeds_slot: 'team2'
  },
  {
    match_no: 99, round: 'QF', round_label: 'Cuartos',
    bracket_side: 'right', bracket_position: 1,
    team1_name: null, team1_flag: null, team1_source: 'W91',
    team2_name: null, team2_flag: null, team2_source: 'W92',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-11', match_time: '17:00', venue: 'Miami',
    status: 'scheduled', feeds_match_no: 102, feeds_slot: 'team1'
  },
  {
    match_no: 100, round: 'QF', round_label: 'Cuartos',
    bracket_side: 'right', bracket_position: 2,
    team1_name: null, team1_flag: null, team1_source: 'W95',
    team2_name: null, team2_flag: null, team2_source: 'W96',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-11', match_time: '21:00', venue: 'Kansas City',
    status: 'scheduled', feeds_match_no: 102, feeds_slot: 'team2'
  },
  {
    match_no: 101, round: 'SF', round_label: 'Semifinales',
    bracket_side: 'left', bracket_position: 1,
    team1_name: null, team1_flag: null, team1_source: 'W97',
    team2_name: null, team2_flag: null, team2_source: 'W98',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-14', match_time: '15:00', venue: 'Dallas',
    status: 'scheduled', feeds_match_no: 104, feeds_slot: 'team1'
  },
  {
    match_no: 102, round: 'SF', round_label: 'Semifinales',
    bracket_side: 'right', bracket_position: 1,
    team1_name: null, team1_flag: null, team1_source: 'W99',
    team2_name: null, team2_flag: null, team2_source: 'W100',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-15', match_time: '15:00', venue: 'Atlanta',
    status: 'scheduled', feeds_match_no: 104, feeds_slot: 'team2'
  },
  {
    match_no: 103, round: '3RD', round_label: 'Tercer Puesto',
    bracket_side: 'center', bracket_position: 1,
    team1_name: null, team1_flag: null, team1_source: 'RU101',
    team2_name: null, team2_flag: null, team2_source: 'RU102',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-18', match_time: '17:00', venue: 'Miami',
    status: 'scheduled', feeds_match_no: null, feeds_slot: null
  },
  {
    match_no: 104, round: 'FINAL', round_label: 'Final',
    bracket_side: 'center', bracket_position: 1,
    team1_name: null, team1_flag: null, team1_source: 'W101',
    team2_name: null, team2_flag: null, team2_source: 'W102',
    team1_score: null, team2_score: null, winner_team: null,
    match_date: '2026-07-19', match_time: '15:00', venue: 'New York/New Jersey',
    status: 'scheduled', feeds_match_no: null, feeds_slot: null
  }
];

// Bracket rendering order: which matches appear in which column
const BRACKET_LAYOUT = {
  leftR32:  [74, 77, 73, 75, 83, 84, 81, 82],
  leftR16:  [89, 90, 93, 94],
  leftQF:   [97, 98],
  leftSF:   [101],
  center:   [104, 103], // Final on top, 3rd place below
  rightSF:  [102],
  rightQF:  [99, 100],
  rightR16: [91, 92, 95, 96],
  rightR32: [76, 78, 79, 80, 85, 86, 87, 88]
};

// Column order for rendering (left to right)
const BRACKET_COLUMNS = [
  { key: 'leftR32',  round: 'R32',   side: 'left',   label: 'Dieciseisavos' },
  { key: 'leftR16',  round: 'R16',   side: 'left',   label: 'Octavos' },
  { key: 'leftQF',   round: 'QF',    side: 'left',   label: 'Cuartos' },
  { key: 'leftSF',   round: 'SF',    side: 'left',   label: 'Semifinal' },
  { key: 'center',   round: 'FINAL', side: 'center', label: 'Final' },
  { key: 'rightSF',  round: 'SF',    side: 'right',  label: 'Semifinal' },
  { key: 'rightQF',  round: 'QF',    side: 'right',  label: 'Cuartos' },
  { key: 'rightR16', round: 'R16',   side: 'right',  label: 'Octavos' },
  { key: 'rightR32', round: 'R32',   side: 'right',  label: 'Dieciseisavos' }
];

// Unique dates for the knockout phase (for date navigator)
const KNOCKOUT_DATES = [
  '2026-06-28', '2026-06-29', '2026-06-30', '2026-07-01',
  '2026-07-02', '2026-07-03', '2026-07-04', '2026-07-05',
  '2026-07-06', '2026-07-07', '2026-07-09', '2026-07-10',
  '2026-07-11', '2026-07-14', '2026-07-15', '2026-07-18',
  '2026-07-19'
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KNOCKOUT_CONFIG, KNOCKOUT_ROUNDS, KNOCKOUT_SEED_DATA, BRACKET_LAYOUT, BRACKET_COLUMNS, KNOCKOUT_DATES };
}
