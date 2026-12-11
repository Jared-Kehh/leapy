// Game rules and state: leaping, undo, hints and scoring.
// No screen code here. render.js draws whatever is in `state`.

import { isWord, changedIndex, distancesTo, nextStepToward, shortestRoute } from "./ladder.js";

export const state = {
  start: "",              // start word, like "poor"
  goal: "",               // goal word, like "rich"
  label: "",              // which menu entry this puzzle came from: "p0", "daily" or "random"
  path: [],               // every word landed on so far, starting with `start`
  distances: new Map(),   // word -> fewest leaps to the goal (see ladder.js)
  previousDistance: null, // leaps left before the last move, for "warmer / colder"
  hintsUsed: 0,
  hintLevel: 0,           // 0 = no hint showing, 1 = letter shown, 2 = word shown
  radarOn: true,
};

/** Starts a new puzzle. */
export function loadPuzzle(start, goal, label) {
  state.start = start;
  state.goal = goal;
  state.label = label;
  state.path = [start];
  state.distances = distancesTo(goal);
  state.previousDistance = null;
  state.hintsUsed = 0;
  state.hintLevel = 0;
}

export const currentWord = () => state.path.at(-1);

/** Fewest leaps from the frog's word to the goal, or undefined at a dead end. */
export const leapsLeft = () => state.distances.get(currentWord());

/** The fewest possible leaps for the whole puzzle. */
export const par = () => state.distances.get(state.start);

export const isSolved = () => currentWord() === state.goal;

/**
 * Tries to leap to the word the player typed.
 * Returns { ok: true, solved } on success, or { ok: false, message } explaining why not.
 */
export function leap(input) {
  const word = input.trim().toLowerCase();
  const from = currentWord();
  const fail = (message) => ({ ok: false, message });

  if (isSolved()) return fail("You already reached the lotus.");
  if (!/^[a-z]{4}$/.test(word)) return fail("Words in Leapy have 4 letters.");
  if (word === from) return fail("Change one letter to leap.");
  if (changedIndex(from, word) === -1) return fail("Change exactly one letter per leap.");
  if (!isWord(word)) return fail(`${word.toUpperCase()} isn't in Leapy's word list.`);
  if (state.path.includes(word)) return fail(`You've already landed on ${word.toUpperCase()}.`);

  state.previousDistance = leapsLeft();
  state.path.push(word);
  state.hintLevel = 0;
  return { ok: true, solved: isSolved() };
}

/** Takes back the last leap. Returns false if there's nothing to undo. */
export function undo() {
  if (state.path.length < 2) return false;
  state.path.pop();
  const before = state.path.at(-2);
  state.previousDistance = before ? state.distances.get(before) : null;
  state.hintLevel = 0;
  return true;
}

/** Back to the start word, with hints reset. */
export function restart() {
  loadPuzzle(state.start, state.goal, state.label);
}

/** The word a hint points to: one leap closer, avoiding words already used. */
function hintedWord() {
  return nextStepToward(currentWord(), state.distances, state.path);
}

/** Which letter position the hint says to change, or -1 when no hint is showing. */
export function hintedIndex() {
  if (state.hintLevel === 0) return -1;
  const word = hintedWord();
  return word ? changedIndex(currentWord(), word) : -1;
}

/** Uses a hint. The first shows which letter to change, the second shows the word. */
export function useHint() {
  if (isSolved()) return "";
  if (leapsLeft() === undefined) return "No route from here. Undo first.";
  state.hintsUsed++;
  state.hintLevel = Math.min(state.hintLevel + 1, 2);
  if (state.hintLevel === 1) {
    return `Try changing letter ${hintedIndex() + 1}. Tap Hint again for the word.`;
  }
  return `Leap to ${hintedWord().toUpperCase()}.`;
}

/** A shortest route from the frog's current word to the goal. */
export function routeFromHere() {
  return shortestRoute(currentWord(), state.distances);
}

/**
 * The final score. 3 stars at par, minus 1 for every 2 extra leaps,
 * minus 1 for using more than one hint, and never fewer than 1.
 */
export function result() {
  const leaps = state.path.length - 1;
  const extra = leaps - par();
  const stars = Math.max(1, 3 - Math.ceil(extra / 2) - (state.hintsUsed > 1 ? 1 : 0));
  return {
    leaps,
    par: par(),
    extra,
    stars,
    hintsUsed: state.hintsUsed,
    yourRoute: [...state.path],
    bestRoute: shortestRoute(state.start, state.distances),
  };
}
