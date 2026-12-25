import { readFileSync } from "node:fs";

const path = new URL("../data/question-bank.v1.json", import.meta.url);
const bank = JSON.parse(readFileSync(path, "utf8"));
const alphabet = new Set(Array.from("ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ"));
const ids = new Set();
const pairs = new Set();
const errors = [];

for (const [index, q] of bank.questions.entries()) {
  const label = q.id || `row ${index + 1}`;
  const answer = String(q.answer || "").normalize("NFC");
  const length = Array.from(answer).length;
  if (!q.id || ids.has(q.id)) errors.push(`${label}: missing or duplicate id`);
  ids.add(q.id);
  if (!q.clue?.trim()) errors.push(`${label}: empty clue`);
  if (!["kolay", "orta", "zor"].includes(q.difficulty)) errors.push(`${label}: invalid difficulty`);
  if (!q.category?.trim()) errors.push(`${label}: missing category`);
  if (!answer || Array.from(answer).some((char) => !alphabet.has(char))) {
    errors.push(`${label}: answer contains unsupported characters`);
  }
  if (length !== q.answerLength) errors.push(`${label}: answerLength mismatch`);
  if (length > 9) errors.push(`${label}: answer exceeds current 9-cell board limit`);
  const pair = `${q.category}| ${q.clue.trim().toLocaleLowerCase("tr-TR")}| ${answer}`;
  if (pairs.has(pair)) errors.push(`${label}: duplicate clue/answer pair`);
  pairs.add(pair);
}

if (bank.stats?.total !== bank.questions.length) errors.push("stats.total mismatch");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Question bank valid: ${bank.questions.length} entries, ${ids.size} unique IDs.`);
}
