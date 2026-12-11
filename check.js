// Smoke test for the built index.html. Exits with an error if anything is wrong,
// so a broken build never gets deployed.
const fs = require("fs");
const html = fs.readFileSync("index.html", "utf8");
const fail = (m) => { console.error("FAIL: " + m); process.exit(1); };

if (html.includes("__WORDS__") || html.includes("__COMMON__")) fail("word lists were not inserted");

const script = html.split("<script>\n")[1]?.split("</script>")[0];
if (!script) fail("game script not found");
try { new Function(script); } catch (e) { fail("script has a syntax error: " + e.message); }

const words = new Set(fs.readFileSync("words.txt", "utf8").trim().split(" "));
if (words.size < 2000) fail(`word list looks too small (${words.size} words)`);

// Every built-in puzzle must have a route from start to goal.
const P = JSON.parse(script.match(/const P=(\[\[.*?\]\]);/)[1]);
const nb = (w) => { const r = []; for (let i = 0; i < 4; i++) for (let c = 97; c < 123; c++) { const x = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1); if (x !== w && words.has(x)) r.push(x); } return r; };
for (const [a, b] of P) {
  const seen = new Set([a]); let q = [a], ok = false;
  while (q.length && !ok) { const n = []; for (const w of q) for (const y of nb(w)) { if (y === b) ok = true; if (!seen.has(y)) { seen.add(y); n.push(y); } } q = n; }
  if (!ok) fail(`puzzle ${a} to ${b} has no route`);
}
console.log(`OK: ${words.size} words, ${P.length} puzzles all solvable`);
