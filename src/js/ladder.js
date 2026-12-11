// Word ladder logic. No screen code here, so it can be tested on its own.
//
// Think of the dictionary as a map: every word is a spot, and two words are
// connected when they differ by exactly one letter. A puzzle is finding a path
// from the start word to the goal word on that map.

import { ALL_WORDS, COMMON_WORDS } from "./words.js";

const WORD_SET = new Set(ALL_WORDS);
const PUZZLE_WORDS = COMMON_WORDS.filter((word) => WORD_SET.has(word));
const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

/** True if the word is in Leapy's dictionary. */
export function isWord(word) {
  return WORD_SET.has(word);
}

/** Every dictionary word that differs from `word` by exactly one letter. */
export function neighbors(word) {
  const result = [];
  for (let i = 0; i < word.length; i++) {
    for (const letter of ALPHABET) {
      if (letter === word[i]) continue;
      const candidate = word.slice(0, i) + letter + word.slice(i + 1);
      if (WORD_SET.has(candidate)) result.push(candidate);
    }
  }
  return result;
}

/**
 * If `a` and `b` differ by exactly one letter, returns that letter's position (0-3).
 * Otherwise returns -1.
 */
export function changedIndex(a, b) {
  if (a.length !== b.length) return -1;
  let changes = 0;
  let position = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      changes++;
      position = i;
    }
  }
  return changes === 1 ? position : -1;
}

/**
 * Fewest leaps from every reachable word to `goal`, found with a
 * breadth-first search that spreads outward from the goal.
 * Returns a Map: word -> leaps left. Words with no route are missing.
 * This powers Ripple Radar, hints, par and the shortest route.
 */
export function distancesTo(goal) {
  const distances = new Map([[goal, 0]]);
  let frontier = [goal];
  while (frontier.length > 0) {
    const next = [];
    for (const word of frontier) {
      for (const neighbor of neighbors(word)) {
        if (!distances.has(neighbor)) {
          distances.set(neighbor, distances.get(word) + 1);
          next.push(neighbor);
        }
      }
    }
    frontier = next;
  }
  return distances;
}

/**
 * A word one leap closer to the goal, or undefined at a dead end.
 * Prefers words not in `avoid`, so hints don't send you back where you've been.
 */
export function nextStepToward(word, distances, avoid = []) {
  const target = distances.get(word) - 1;
  const closer = neighbors(word).filter((n) => distances.get(n) === target);
  return closer.find((n) => !avoid.includes(n)) ?? closer[0];
}

/** One shortest route from `word` to the goal the distances were built for. */
export function shortestRoute(word, distances) {
  if (!distances.has(word)) return [];
  const route = [word];
  while (distances.get(route.at(-1)) > 0) {
    route.push(nextStepToward(route.at(-1), distances));
  }
  return route;
}

/**
 * A random number generator that always gives the same sequence for the same
 * seed, so everyone gets the same daily puzzle.
 */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Today's date as a number like 20261211, in the player's own time zone. */
export function todaySeed() {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

/**
 * Picks a [start, goal] pair of common words that is between
 * `minLeaps` and `maxLeaps` apart.
 */
export function pickRandomPuzzle(random = Math.random, minLeaps = 4, maxLeaps = 6) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  for (let attempt = 0; attempt < 200; attempt++) {
    const goal = pick(PUZZLE_WORDS);
    const distances = distancesTo(goal);
    const starts = PUZZLE_WORDS.filter((word) => {
      const leaps = distances.get(word);
      return leaps >= minLeaps && leaps <= maxLeaps;
    });
    if (starts.length > 0) return [pick(starts), goal];
  }
  return ["poor", "rich"];
}
