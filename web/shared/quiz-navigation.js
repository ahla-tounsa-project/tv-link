// Keep directional movement consistent with the quiz's two-column answer grid.
export function moveQuizSelection(selected, action) {
  if (!Number.isInteger(selected) || selected < 0 || selected > 3) return 0;
  const row = Math.floor(selected / 2);
  const column = selected % 2;
  if (action === "left") return column > 0 ? selected - 1 : selected;
  if (action === "right") return column < 1 ? selected + 1 : selected;
  if (action === "up") return row > 0 ? selected - 2 : selected;
  if (action === "down") return row < 1 ? selected + 2 : selected;
  return selected;
}
