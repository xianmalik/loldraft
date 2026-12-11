// Standard tournament pick/ban order, expressed by map side (B = blue side, R = red side).
const ORDER = [
  ["B", "ban", 0],
  ["R", "ban", 0],
  ["B", "ban", 1],
  ["R", "ban", 1],
  ["B", "ban", 2],
  ["R", "ban", 2],
  ["B", "pick", 0],
  ["R", "pick", 0],
  ["R", "pick", 1],
  ["B", "pick", 1],
  ["B", "pick", 2],
  ["R", "pick", 2],
  ["R", "ban", 3],
  ["B", "ban", 3],
  ["R", "ban", 4],
  ["B", "ban", 4],
  ["R", "pick", 3],
  ["B", "pick", 3],
  ["B", "pick", 4],
  ["R", "pick", 4],
];

// Game data is keyed by team ("blue"/"red" = team 1/team 2). When a game is
// swapped, team 2 plays on blue side, so map sides to team keys accordingly.
export function getDraftOrder(swapped = false) {
  return ORDER.map(([mapSide, type, index]) => {
    const team = (mapSide === "B") !== swapped ? "blue" : "red";
    return { side: type === "ban" ? `${team}Ban` : team, index };
  });
}

// Next empty slot after (side, index) in draft order, wrapping around. Null when the game is full.
export function findNextEmptySlot(game, side, index) {
  if (!game) return null;
  const order = getDraftOrder(game.swapped);
  const start = order.findIndex((s) => s.side === side && s.index === index);
  for (let i = 1; i <= order.length; i++) {
    const slot = order[(start + i) % order.length];
    if (!game[slot.side]?.[slot.index]) return slot;
  }
  return null;
}

export function firstSlot(swapped = false) {
  return getDraftOrder(swapped)[0];
}
