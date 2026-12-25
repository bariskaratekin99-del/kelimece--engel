import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const wordsMatch = html.match(/const WORDS=(\[[\s\S]*?\n\]);/);
const titlesMatch = html.match(/const titles=(\[[\s\S]*?\]);/);
const layoutMatch = html.match(/function generateLayout\(level\)\{[\s\S]*?\n\}\nfunction build/);

if (!wordsMatch || !titlesMatch || !layoutMatch) {
  throw new Error("Could not locate puzzle definitions or layout generator in index.html");
}

const context = {};
const layoutFunction = layoutMatch[0].replace(/\nfunction build$/, "");
vm.runInNewContext(`
  const WORDS = ${wordsMatch[1]};
  const titles = ${titlesMatch[1]};
  const cellsFor = (word) => Array.from(word.answer).map((_, i) => [
    word.dir === "H" ? word.r : word.r + i,
    word.dir === "H" ? word.c + i : word.c
  ]);
  ${layoutFunction}
  globalThis.WORDS = WORDS;
  globalThis.titles = titles;
  globalThis.generateLayout = generateLayout;
  globalThis.cellsFor = cellsFor;
`, context);

const errors = [];
let crossingWords = 0;
let totalWords = 0;

for (let index = 0; index < context.WORDS.length; index++) {
  const size = index < 10 || (index >= 30 && index < 40) ? 8 : 10;
  const entries = context.WORDS[index].map(([answer, clue]) => ({ answer, clue }));
  const level = { id: `l${index + 1}`, title: context.titles[index], size, entries };
  const layout = context.generateLayout(level);

  if (layout.words.length !== entries.length) {
    errors.push(`Level ${index + 1}: expected ${entries.length} placed words, got ${layout.words.length}`);
  }

  for (const word of layout.words) {
    totalWords++;
    const coords = context.cellsFor(word);
    if (coords.some(([r, c]) => r < 0 || c < 0 || r >= size || c >= size)) {
      errors.push(`Level ${index + 1}: ${word.answer} extends outside the board`);
      continue;
    }

    const letters = Array.from(word.answer);
    if (coords.some(([r, c], i) => layout.cells[r][c].answer !== letters[i])) {
      errors.push(`Level ${index + 1}: ${word.answer} does not match its board cells`);
    }

    if (coords.some(([r, c]) => layout.cells[r][c].dirs.length > 1)) {
      crossingWords++;
    } else {
      errors.push(`Level ${index + 1}: ${word.answer} has no crossing`);
    }

    const clueRow = word.dir === "H" ? word.r : word.r - 1;
    const clueCol = word.dir === "H" ? word.c - 1 : word.c;
    if (clueRow < 0 || clueCol < 0 || clueRow >= size || clueCol >= size) {
      errors.push(`Level ${index + 1}: clue marker for ${word.answer} is outside the board`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Layout validation passed: ${context.WORDS.length} levels, ${totalWords} words, ${crossingWords} crossing words.`);
}
