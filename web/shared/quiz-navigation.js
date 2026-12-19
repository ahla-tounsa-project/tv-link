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


// Translate common Android TV / browser remote keys into TV LINK actions.
export function mapTvRemoteKey(key, keyCode = 0) {
  const normalized = String(key || "").toLowerCase();
  const keys = {
    arrowleft: "left",
    arrowright: "right",
    arrowup: "up",
    arrowdown: "down",
    enter: "select",
    " ": "select",
    spacebar: "select",
    backspace: "back",
    escape: "back",
    browserback: "back",
    goback: "back",
    back: "back",
    home: "home",
    pagedown: "next",
    mediatracknext: "next",
    pageup: "back",
    mediatrackprevious: "back"
  };
  if (keys[normalized]) return keys[normalized];
  return ({
    13: "select",
    62: "select",
    66: "select",
    3: "home",
    19: "up",
    20: "down",
    21: "left",
    22: "right",
    23: "select",
    4: "back",
    8: "back",
    27: "back",
    166: "back",
    167: "next",
    461: "back"
  })[Number(keyCode)] || null;
}
