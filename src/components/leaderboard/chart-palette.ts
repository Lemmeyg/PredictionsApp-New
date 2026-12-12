// dataviz skill's validated dark-mode categorical palette, checked against
// this app's actual surface color:
//   node scripts/validate_palette.js "#3987e5,#d95926,#199e70,#c98500,#d55181,#008300" --mode dark --surface "#000000"
// Assigned to players in a fixed order (see leaderboard/page.tsx) so a
// player's color never changes as their rank moves -- color follows the
// entity, never its rank. Shared by both leaderboard charts.
export const PLAYER_PALETTE = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#008300']
