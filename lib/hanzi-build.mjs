// =====================================================================
// hanzi-build.mjs: builds lib/hanzi-data.json for the Hanzi tab.
//
//   node lib/hanzi-build.mjs <dir with dictionary.txt and complete.json>
//   node lib/hanzi-build.mjs          (no sources: only re-applies hanzi-pt.json)
//
// Sources (not committed, only the compact output is):
//   dictionary.txt  github.com/skishore/makemeahanzi (LGPL-3.0)
//   complete.json   github.com/drkameleon/complete-hsk-vocabulary (MIT)
// Portuguese meanings come from lib/hanzi-pt.json, written by hand because
// neither source has them. Entries without one fall back to English.
// =====================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OTHER_LEVEL = 8;
const HIDDEN_LEVEL = -1;
const MAX_MEANING = 64;
const MEANINGS_PER_WORD = 3;
const PRONUNCIATION_NOTE = /[;,]?\s*also pr\. \[[^\]]*\]/g;
const ERHUA_NOTE = /^erhua variant of \S+$/;
const NOISE = /^(surname|variant of|old variant|see |also written|abbr\. for|\(Tw\)|\(old\))/i;
const ONLY_HANZI = /^[㐀-鿿]+$/;
const LAYOUT_MARKS = /[⿰-⿿？]/g;

const clip = (text) => (text.length > MAX_MEANING ? `${text.slice(0, MAX_MEANING).replace(/[,;]?\s+\S*$/, "")}…` : text);

function newHskLevel(entry) {
  const levels = entry.level.filter((name) => name.startsWith("new-")).map((name) => parseInt(name.slice(4), 10));
  return levels.length ? Math.min(...levels) : OTHER_LEVEL;
}

// Each reading's first sense comes first: the most common reading is not always
// the first form (告诉 lists "to press charges" before "to tell").
function wordMeaning(entry) {
  const meanings = entry.forms.flatMap((form, formIndex) => form.meanings.map((meaning, senseIndex) => ({ meaning, formIndex, senseIndex })));
  const senses = meanings.map((sense) => ({ ...sense, meaning: sense.meaning.replace(ERHUA_NOTE, "") })).filter((sense) => sense.meaning);
  const clean = senses.filter((sense) => !NOISE.test(sense.meaning));
  const ranked = (clean.length ? clean : senses).sort((left, right) => left.senseIndex - right.senseIndex || left.formIndex - right.formIndex);
  const unique = [...new Set(ranked.map((sense) => sense.meaning))];
  return clip(unique.slice(0, MEANINGS_PER_WORD).join("; ").replace(PRONUNCIATION_NOTE, ""));
}

function buildWords(hsk, pt) {
  const seen = new Set();
  return hsk
    .filter((entry) => ONLY_HANZI.test(entry.simplified))
    .sort((left, right) => newHskLevel(left) - newHskLevel(right) || left.frequency - right.frequency)
    .filter((entry) => !seen.has(entry.simplified) && seen.add(entry.simplified))
    .filter((entry) => [...entry.simplified].length > 1)
    .map((entry) => [entry.simplified, entry.forms[0].transcriptions.pinyin, wordMeaning(entry), newHskLevel(entry), pt[entry.simplified] || ""]);
}

function characterRanks(hsk) {
  const ranks = new Map();
  for (const entry of hsk) {
    const candidate = { level: newHskLevel(entry), frequency: entry.frequency };
    for (const char of entry.simplified) {
      const known = ranks.get(char);
      if (!known || candidate.level < known.level || (candidate.level === known.level && candidate.frequency < known.frequency)) ranks.set(char, candidate);
    }
  }
  return ranks;
}

function charRow(raw, ranks, pt) {
  const rank = ranks.get(raw.character);
  const etymology = raw.etymology || {};
  const phonetic = etymology.type === "pictophonetic" && etymology.semantic && etymology.phonetic;
  const parts = phonetic ? `${etymology.semantic}${etymology.phonetic}` : (raw.decomposition || "").replace(LAYOUT_MARKS, "");
  const meaning = clip((raw.definition || "").split(";").slice(0, 2).join(";").trim());
  const level = !raw.pinyin.length || !meaning ? HIDDEN_LEVEL : (rank ? rank.level : OTHER_LEVEL);
  return [raw.character, raw.pinyin.join(", "), meaning, level, raw.radical || "", parts, phonetic ? "p" : "", phonetic ? "" : (etymology.hint || ""), pt[raw.character] || ""];
}

function buildChars(dictionary, hsk, pt) {
  const ranks = characterRanks(hsk);
  const rankOf = (row) => (ranks.get(row[0]) ? ranks.get(row[0]).frequency : Number.MAX_SAFE_INTEGER);
  return dictionary
    .map((raw) => charRow(raw, ranks, pt))
    .sort((left, right) => (left[3] === HIDDEN_LEVEL) - (right[3] === HIDDEN_LEVEL) || left[3] - right[3] || rankOf(left) - rankOf(right) || left[0].localeCompare(right[0]));
}

const [, , sourceDir] = process.argv;
const pt = JSON.parse(readFileSync(join(HERE, "hanzi-pt.json"), "utf8"));
const OUTPUT = join(HERE, "hanzi-data.json");
const CHAR_PT = 8;
const WORD_PT = 4;

// Without the sources, only the Portuguese column is refreshed from hanzi-pt.json.
function refreshPortuguese() {
  const data = JSON.parse(readFileSync(OUTPUT, "utf8"));
  for (const row of data.chars) row[CHAR_PT] = pt[row[0]] || "";
  for (const row of data.words) row[WORD_PT] = pt[row[0]] || "";
  return data;
}

function buildFromSources() {
  const dictionary = readFileSync(join(sourceDir, "dictionary.txt"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
  const hsk = JSON.parse(readFileSync(join(sourceDir, "complete.json"), "utf8"));
  return { chars: buildChars(dictionary, hsk, pt), words: buildWords(hsk, pt) };
}

const { chars, words } = sourceDir ? buildFromSources() : refreshPortuguese();
writeFileSync(OUTPUT, JSON.stringify({ chars, words }));
console.log(`${chars.length} characters, ${words.length} words, ${chars.filter((row) => row[CHAR_PT]).length + words.filter((row) => row[WORD_PT]).length} with Portuguese`);
