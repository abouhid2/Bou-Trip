// =====================================================================
// hanzi-extra-build.mjs: builds lib/hanzi-extra.json, the bonus words of
// the combine lab (everything beyond the HSK word list).
//
//   node lib/hanzi-extra-build.mjs <path to cedict_ts.u8>
//
// Source (not committed): CC-CEDICT, www.mdbg.net/chinese/dictionary?page=cedict
// (CC BY-SA 4.0). Keeps the 2 to 4 character words written only with HSK
// characters (levels 1 to 9), so every bonus word can be built in the lab.
// Proper nouns, surnames and variant spellings are left out.
// Row: [word, pinyin with tone marks, meaning, level = hardest character].
// =====================================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MAX_LEVEL = 7;
const MAX_MEANING = 52;
const MEANINGS_PER_WORD = 2;
const LINE = /^(\S+) (\S+) \[([^\]]+)\] \/(.+)\/$/;
const NOISE = /^(surname|variant of|old variant|see |also written|abbr\. for|\(Tw\)|\(old\)|used in|erhua variant|archaic variant|Japanese variant|\(bound form\)|CL:|also pr\.)/i;
const TONE_MARKS = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", ü: "ǖǘǚǜ" };

// "lu:4" -> "lǜ": the mark goes on a or e, on the o of "ou", else on the last vowel.
function toneSyllable(raw) {
  const match = raw.match(/^([a-zü:]+)([1-5])$/i);
  if (!match) return raw;
  const syllable = match[1].replace(/u:/g, "ü").replace(/v/g, "ü"), tone = Number(match[2]);
  if (tone === 5) return syllable;
  const lower = syllable.toLowerCase();
  let pos = lower.search(/[ae]/);
  if (pos < 0) pos = lower.indexOf("ou");
  if (pos < 0) for (let index = lower.length - 1; index >= 0; index--) if (TONE_MARKS[lower[index]]) { pos = index; break; }
  if (pos < 0) return syllable;
  return syllable.slice(0, pos) + TONE_MARKS[lower[pos]][tone - 1] + syllable.slice(pos + 1);
}

const clip = (text) => (text.length > MAX_MEANING ? `${text.slice(0, MAX_MEANING).replace(/[,;]?\s+\S*$/, "")}…` : text);

const [, , cedictPath] = process.argv;
if (!cedictPath) {
  console.error("Usage: node lib/hanzi-extra-build.mjs <cedict_ts.u8>");
  process.exit(1);
}
const data = JSON.parse(readFileSync(join(HERE, "hanzi-data.json"), "utf8"));
const levelOf = new Map(data.chars.map((row) => [row[0], row[3]]));
const known = new Set(data.words.map((row) => row[0]));
const words = [];
for (const line of readFileSync(cedictPath, "utf8").split(/\r?\n/)) {
  const match = line.match(LINE);
  if (!match || line.startsWith("#")) continue;
  const [, , word, pinyin, defs] = match, chars = [...word];
  if (chars.length < 2 || chars.length > 4 || known.has(word) || /[A-Z]/.test(pinyin)) continue;
  const levels = chars.map((ch) => levelOf.get(ch));
  if (levels.some((level) => !(level >= 1 && level <= MAX_LEVEL))) continue;
  const senses = defs.split("/").map((sense) => sense.replace(/\s*\(also pr\.[^)]*\)/g, "").trim()).filter((sense) => sense && !NOISE.test(sense));
  if (!senses.length) continue;
  known.add(word);
  const py = pinyin.split(" ").map(toneSyllable).join(" ");
  words.push([word, py, clip(senses.slice(0, MEANINGS_PER_WORD).join("; ")), Math.max(...levels)]);
}
words.sort((left, right) => left[3] - right[3] || left[0].length - right[0].length);
writeFileSync(join(HERE, "hanzi-extra.json"), JSON.stringify({ words }));
console.log(`${words.length} bonus words`);
