// Draws the game on screen from the state in game.js. Changes no game state.

import { LILY_PAD, FROG, LOTUS } from "./art.js";
import { state, currentWord, leapsLeft, par, isSolved, hintedIndex } from "./game.js";

const $ = (id) => document.getElementById(id);
const upper = (word) => word.toUpperCase();
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const MAX_RINGS = 6;

/** Fills the puzzle menu: daily, each built-in puzzle, and random. */
export function renderPuzzleMenu(puzzles) {
  const options = [
    `<option value="daily">Daily puzzle</option>`,
    ...puzzles.map(([start, goal], i) => `<option value="p${i}">${upper(start)} to ${upper(goal)}</option>`),
    `<option value="random">Random</option>`,
  ];
  $("puzzle-select").innerHTML = options.join("");
}

/** Redraws everything that changes during play. */
export function renderGame() {
  renderStatus();
  renderTrail();
  renderTiles();
  renderRadar();
  $("undo-button").disabled = state.path.length < 2;
}

function renderStatus() {
  const select = $("puzzle-select");
  const inMenu = [...select.options].some((option) => option.value === state.label);
  select.value = inMenu ? state.label : "random";
  $("start-word").textContent = upper(state.start);
  $("goal-word").textContent = upper(state.goal);
  $("par").textContent = par();
  $("leaps-used").textContent = state.path.length - 1;
}

/** Radar rings around the frog's pad: one ring per leap left. */
function ringsHtml(count) {
  let html = "";
  for (let k = 0; k < Math.min(count, MAX_RINGS); k++) {
    const size = 92 + k * 22;
    html += `<i class="ring" style="width:${size}px;height:${size}px;animation-delay:${k * 0.2}s"></i>`;
  }
  return html;
}

/** The row of lily pads: start, every leap, the gap, and the goal. */
function renderTrail() {
  const solved = isSolved();
  const left = leapsLeft();
  const arrow = `<span class="hop-arrow" aria-hidden="true">›</span>`;
  const parts = [];

  state.path.forEach((word, i) => {
    const isFrogHere = i === state.path.length - 1;
    if (i > 0) parts.push(arrow);
    if (solved && isFrogHere) return; // the goal pad below shows the frog instead
    const rings = isFrogHere && state.radarOn && left !== undefined ? ringsHtml(left) : "";
    parts.push(`
      <div class="cell${isFrogHere ? "" : " visited"}">
        ${rings}${LILY_PAD}${isFrogHere ? FROG : ""}
        <span class="word">${upper(word)}</span>
      </div>`);
  });

  if (!solved) {
    let gapText = "? leaps";
    if (state.radarOn) gapText = left === undefined ? "no route" : plural(left, "leap");
    parts.push(`<div class="gap">${gapText}</div>`, arrow);
  }

  parts.push(`
    <div class="cell goal">
      ${LILY_PAD}${solved ? FROG : LOTUS}
      <span class="word">${upper(state.goal)}</span>
    </div>`);

  $("trail").innerHTML = parts.join("");
}

/** The current word as tappable letter tiles. A hinted letter glows. */
function renderTiles() {
  const word = currentWord();
  const hinted = hintedIndex();
  $("tiles").innerHTML = [...word]
    .map((letter, i) => `
      <button type="button" class="tile${i === hinted ? " hinted" : ""}" data-index="${i}"
              aria-label="Change letter ${i + 1}, ${upper(letter)}">${letter}</button>`)
    .join("");
  $("next-word").value = "";
  $("next-word").placeholder = upper(word);
}

/** The Ripple Radar panel: rings, number, and warmer/colder message. */
function renderRadar() {
  const left = leapsLeft();
  const on = state.radarOn;

  let rings = "";
  if (on && left !== undefined) {
    for (let k = 0; k < Math.min(left, MAX_RINGS); k++) {
      const size = 34 + k * 15;
      rings += `<i style="width:${size}px;height:${size}px;opacity:${1 - k * 0.12}"></i>`;
    }
  }
  const number = !on ? "?" : left === undefined ? "–" : left;
  $("dial").innerHTML = `${rings}<b>${number}</b>`;

  let title;
  let detail = "";
  if (isSolved()) {
    title = "You reached the lotus!";
  } else if (!on) {
    title = "Radar is off.";
    detail = "You're leaping blind. Good luck!";
  } else if (left === undefined) {
    title = "Dead end: no route from here.";
    detail = "Undo and try another leap.";
  } else {
    title = `${plural(left, "leap")} to go`;
    const before = state.previousDistance;
    if (before === null || before === undefined) detail = "Make your first leap.";
    else if (left < before) detail = "Warmer! That leap brought you closer.";
    else if (left > before) detail = "Colder. That leap took you further away.";
    else detail = "Sideways. Same distance as before.";
  }
  $("radar-title").textContent = title;
  $("radar-detail").textContent = detail;
}

/** Shows a message under the input, such as why a leap wasn't allowed. */
export function showMessage(text) {
  $("message").textContent = text;
}

/** Opens the win dialog with the score and both routes. */
export function showWin(result) {
  const routeHtml = (route) => route.map((word) => `<span>${upper(word)}</span>`).join("");
  const hints = result.hintsUsed ? ` You used ${plural(result.hintsUsed, "hint")}.` : "";

  $("win-title").textContent = result.extra === 0 ? "Perfect leaping!" : "You made it!";
  $("win-stars").textContent = "★".repeat(result.stars) + "☆".repeat(3 - result.stars);
  $("win-summary").textContent =
    `${upper(state.start)} to ${upper(state.goal)} in ${plural(result.leaps, "leap")}. Par is ${result.par}.${hints}`;
  $("your-route").innerHTML = routeHtml(result.yourRoute);
  $("best-route").innerHTML = routeHtml(result.bestRoute);
  $("win-dialog").classList.add("open");
  $("next-button").focus();
}

export function hideWin() {
  $("win-dialog").classList.remove("open");
}
