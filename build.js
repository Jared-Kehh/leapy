// Builds index.html by putting the word lists into template.html.
const fs = require("fs");
const words = fs.readFileSync("words.txt", "utf8").trim();
const common = fs.readFileSync("common.txt", "utf8").trim();
const out = fs.readFileSync("template.html", "utf8")
  .replace("__WORDS__", words)
  .replace("__COMMON__", common);
fs.writeFileSync("index.html", out);
console.log("Wrote index.html");
