// Tests the game logic before every deploy: `npm test`.
// Runs in Node with no browser, because the logic files contain no screen code.
// Exits with an error on the first failure, which stops the Docker build and the pipeline.

import { readFileSync, existsSync } from "node:fs";
import { ALL_WORDS, COMMON_WORDS } from "../src/js/words.js";
import { PUZZLES } from "../src/js/puzzles.js";
import { isWord, neighbors, changedIndex, distancesTo, shortestRoute, pickRandomPuzzle, seededRandom } from "../src/js/ladder.js";
import * as game from "../src/js/game.js";

let passed = 0;
function check(condition, description) {
  if (!condition) {
    console.error(`FAIL: ${description}`);
    process.exit(1);
  }
  passed++;
}

// Files the page needs
for (const file of ["index.html", "css/styles.css", "js/main.js", "js/render.js", "js/art.js"]) {
  check(existsSync(new URL(`../src/${file}`, import.meta.url)), `src/${file} exists`);
}
const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
check(html.includes('href="css/styles.css"'), "index.html links the stylesheet");
check(html.includes('type="module" src="js/main.js"'), "index.html loads main.js as a module");

// Word list
check(ALL_WORDS.length > 2000, `word list has over 2,000 words (${ALL_WORDS.length})`);
check(COMMON_WORDS.every(isWord), "every common word is in the full list");
check(ALL_WORDS.every((w) => /^[a-z]{4}$/.test(w)), "every word is 4 lowercase letters");

// Ladder logic
check(changedIndex("poor", "boor") === 0, "changedIndex finds the changed letter");
check(changedIndex("poor", "book") === -1, "changedIndex rejects two changes");
check(neighbors("cold").includes("cord"), "neighbors finds one-letter changes");

// Every built-in puzzle can be solved, and its shortest route is valid
for (const [start, goal] of PUZZLES) {
  check(isWord(start) && isWord(goal), `${start} and ${goal} are words`);
  const distances = distancesTo(goal);
  check(distances.has(start), `${start} to ${goal} has a route`);
  const route = shortestRoute(start, distances);
  check(route.at(-1) === goal && route.length - 1 === distances.get(start), `${start} to ${goal} shortest route is correct`);
  check(route.every((w, i) => i === 0 || changedIndex(route[i - 1], w) >= 0), `${start} to ${goal} route changes one letter per leap`);
}

// Daily puzzle is the same for the same date
const dayA = pickRandomPuzzle(seededRandom(20261211));
const dayB = pickRandomPuzzle(seededRandom(20261211));
check(dayA.join() === dayB.join(), "daily puzzle is the same for the same date");

// Game rules: play POOR to RICH
game.loadPuzzle("poor", "rich", "p0");
check(game.par() === 6, "POOR to RICH has par 6");
check(!game.leap("zzzz").ok, "rejects a word not in the list");
check(game.leap("pool").ok, "accepts POOL");
check(game.undo() && game.currentWord() === "poor", "undo goes back");
check(!game.leap("book").ok, "rejects changing two letters");
check(!game.leap("po").ok, "rejects short input");
check(game.useHint().startsWith("Try changing letter"), "first hint names a letter");
check(game.useHint().startsWith("Leap to"), "second hint names a word");
game.restart();
check(game.state.hintsUsed === 0 && game.currentWord() === "poor", "restart resets the puzzle");
for (const word of ["boor", "book", "rook", "rock", "rick", "rich"]) game.leap(word);
check(game.isSolved(), "solves POOR to RICH");
const score = game.result();
check(score.leaps === 6 && score.stars === 3, "par solve scores 3 stars");

console.log(`OK: ${passed} checks passed (${ALL_WORDS.length} words, ${PUZZLES.length} puzzles)`);
