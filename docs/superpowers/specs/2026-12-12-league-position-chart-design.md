# League position by week chart: design

Approved 2026-12-12.

## Intent

The leaderboard's Season Progress chart shows running point totals. Players also
want to see how league positions change week by week.

## Behaviour

- A new chart headed "League Position by Week", directly below Season Progress.
  No other commentary, arrows or changes to existing content.
- Weeks along the bottom; 1st at the top, down to one row per player.
- Position is the season table position after each finished week (running total
  of points), not the ranking of that week's score alone.
- Finished weeks only, the same set Season Progress uses. A week in progress is
  not shown.
- Level players share a position (1, 2, 2, 4). Their lines, end markers and
  initials are nudged apart vertically so each one is visible.
- Same player colours, initials and names as Season Progress.
- Hovering or tapping a week (or using the arrow keys) lists position, name and
  season points for every player, best first.
- Clicking a name in the legend highlights that line and fades the others.
  Clicking it again clears the highlight.
- With no finished weeks, show the same empty message as Season Progress.

## Non-goals

- The leaderboard table keeps giving level players different positions.
- No change to Season Progress, scoring or the database.

## Known behaviour

A postponed match counts towards the week it belongs to, so positions already
shown can change once it is played. Season Progress behaves the same way.

## Approaches

1. **Separate chart component with its own position calculation (chosen).**
   Leaves Season Progress alone, and the calculation can be tested by itself.
2. Add a position mode to the Season Progress chart. Less repeated drawing code,
   but risks changing a chart that should stay as it is.
3. Use a charting library. Adds a dependency and would look different.

## Delivery

Built on `feature/league-position-chart`, checked locally by the owner. Not
pushed or deployed without their approval.
