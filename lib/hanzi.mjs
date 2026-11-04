// =====================================================================
// hanzi.mjs: Hanzi tab markup plus the shared browser core (data loading,
// search normalisation, spaced repetition, stats and small DOM helpers).
// The dictionary, combine lab and games live in their own modules.
// =====================================================================
import { HANZI_DICT_SCRIPT } from "./hanzi-dict.mjs";
import { HANZI_LAB_SCRIPT } from "./hanzi-lab.mjs";
import { HANZI_GAMES_SCRIPT } from "./hanzi-games.mjs";
import { HANZI_QUIZ_SCRIPT } from "./hanzi-quiz.mjs";

export function hanziPanel(h) {
  const view = (key, label, pressed) => `<button class="hz-view" type="button" data-hzgo="${key}" aria-pressed="${pressed}">${h.uiBi(label)}</button>`;
  return `<div id="hanzi" data-say-lang="zh-CN" data-src="${h.esc(h.src)}">
    <div class="hz-load" role="status">
      <p class="hz-load-msg">${h.uiBi("hzLoading")}</p>
      <button class="st-btn hz-retry" type="button" hidden>${h.uiBi("hzRetry")}</button>
    </div>
    <div class="hz-app" hidden>
      <div class="hz-stats"></div>
      <div class="hz-views" role="group" aria-label="${h.esc(h.uiStr(h.PRIMARY, "hzViewsAria"))}">
        ${view("dict", "hzDict", true)}${view("lab", "hzLab", false)}${view("play", "hzPlay", false)}
      </div>
      <section class="hz-pane" data-hzpane="dict"></section>
      <section class="hz-pane" data-hzpane="lab" hidden></section>
      <section class="hz-pane" data-hzpane="play" hidden></section>
      <p class="hz-credits">${h.uiBi("hzCredits")}</p>
    </div>
    <dialog class="hz-sheet" aria-label="${h.esc(h.uiStr(h.PRIMARY, "hanzi"))}"></dialog>
  </div>`;
}

// Runs inside the IIFE of client.mjs: uses q, load, save, curLang, isoOf,
// canSpeak and sayLocal from there. Plain ES5, like the rest of the client.
const HANZI_CORE_SCRIPT = `
  // ---------- Hanzi tab: core ----------
  var hzRoot = document.getElementById("hanzi");
  var HZ_KEY = "boutrip-hanzi", HZ_CACHE = "boutrip-hanzi-data";
  var HZ_INTERVALS = [0, 1, 3, 7, 14, 30], HZ_KNOWN_BOX = 3, HZ_MAX_BOX = 5, HZ_XP_RIGHT = 5, HZ_XP_WORD = 10;
  var HZ_OTHER = 8, HZ_LEVELS = [1, 2, 3, 4, 5, 6, 7, HZ_OTHER];
  var hzDb = null, hzState = load(HZ_KEY), hzLoading = false, hzRenderers = {};
  ["srs", "words", "best"].forEach(function (key) { if (!hzState[key]) hzState[key] = {}; });

  function hzT(key, count) {
    var strings = TRIP_I18N.hz[curLang()] || TRIP_I18N.hz.en;
    var finalKey = count === 1 && strings[key + "1"] ? key + "1" : key;
    return String(strings[finalKey] === undefined ? TRIP_I18N.hz.en[finalKey] : strings[finalKey]).replace("{n}", count);
  }
  function hzEl(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function hzBtn(cls, text, onClick) {
    var node = hzEl("button", cls, text);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }
  function hzHan(tag, cls, text) {
    var node = hzEl(tag, cls, text);
    node.lang = "zh-CN";
    return node;
  }
  function hzPane(name) { return hzRoot.querySelector("[data-hzpane=" + name + "]"); }
  function hzShuffle(list) {
    var copy = list.slice();
    for (var pos = copy.length - 1; pos > 0; pos--) {
      var other = Math.floor(Math.random() * (pos + 1)), held = copy[pos];
      copy[pos] = copy[other];
      copy[other] = held;
    }
    return copy;
  }
  function hzMeaning(entry) { return (curLang() === "pt" && entry.pt) || entry.en; }
  function hzPlain(text) {
    return String(text).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/v/g, "u");
  }
  function hzLevelName(level) {
    if (level === HZ_OTHER) return hzT("hzOther");
    return level === 7 ? hzT("hzLv7") : "HSK " + level;
  }

  // ---------- data ----------
  function hzIndex(raw) {
    var db = { chars: [], byChar: {}, words: [], byWord: {}, charWords: {}, prefixes: {} };
    raw.chars.forEach(function (row) {
      var entry = { ch: row[0], py: row[1], en: row[2], lv: row[3], rad: row[4], parts: row[5], kind: row[6], hint: row[7], pt: row[8] };
      db.byChar[entry.ch] = entry;
      if (entry.lv > 0) db.chars.push(entry);
    });
    raw.words.forEach(function (row) {
      var word = { w: row[0], py: row[1], en: row[2], lv: row[3], pt: row[4], chars: Array.from(row[0]) };
      db.words.push(word);
      db.byWord[word.w] = word;
      word.chars.forEach(function (ch, pos) {
        if (word.chars.indexOf(ch) === pos) (db.charWords[ch] = db.charWords[ch] || []).push(word);
        if (pos < word.chars.length - 1) db.prefixes[word.chars.slice(0, pos + 1).join("")] = true;
      });
    });
    return db;
  }
  function hzFetch(url) {
    if (!window.caches) return fetch(url);
    return caches.open(HZ_CACHE).then(function (cache) {
      return cache.match(url).then(function (hit) {
        if (hit) return hit;
        return fetch(url).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return cache.keys().then(function (old) {
            return Promise.all(old.map(function (req) { return cache.delete(req); }));
          }).then(function () { return cache.put(url, res.clone()); }).then(function () { return res; });
        });
      });
    }).catch(function () { return fetch(url); });
  }
  function hzLoadFailed(err) {
    hzLoading = false;
    if (window.console) console.warn("Hanzi data failed to load", err);
    hzRoot.querySelector(".hz-load-msg").textContent = hzT("hzLoadError");
    hzRoot.querySelector(".hz-retry").hidden = false;
  }
  function hzOpen() {
    if (!hzRoot || hzDb || hzLoading) return;
    hzLoading = true;
    hzRoot.querySelector(".hz-load-msg").textContent = hzT("hzLoading");
    hzRoot.querySelector(".hz-retry").hidden = true;
    hzFetch(hzRoot.getAttribute("data-src")).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (raw) {
      hzDb = hzIndex(raw);
      hzLoading = false;
      hzRoot.querySelector(".hz-load").hidden = true;
      hzRoot.querySelector(".hz-app").hidden = false;
      hzRefresh();
    }).catch(hzLoadFailed);
  }

  // ---------- progress: Leitner boxes, one promotion per review date ----------
  function hzSave() { save(HZ_KEY, hzState); }
  function hzAddDays(iso, days) {
    var date = new Date(iso + "T12:00:00");
    date.setDate(date.getDate() + days);
    return isoOf(date);
  }
  function hzTouchStreak() {
    var today = isoOf(new Date());
    if (hzState.day === today) return;
    hzState.streak = hzState.day === hzAddDays(today, -1) ? (hzState.streak || 0) + 1 : 1;
    hzState.day = today;
  }
  function hzBox(key) { return hzState.srs[key] ? hzState.srs[key][0] : -1; }
  function hzIsDue(key) { return !!hzState.srs[key] && hzState.srs[key][1] <= isoOf(new Date()); }
  function hzGrade(key, correct) {
    var today = isoOf(new Date()), item = hzState.srs[key];
    var box = item ? item[0] : 0, wasDue = !item || item[1] <= today;
    if (correct) { if (wasDue) box = Math.min(box + 1, HZ_MAX_BOX); } else box = Math.max(box - 1, 0);
    var nextReview = correct && !wasDue ? item[1] : hzAddDays(today, correct ? HZ_INTERVALS[box] : 0);
    hzState.srs[key] = [box, nextReview];
    if (correct) hzState.xp = (hzState.xp || 0) + HZ_XP_RIGHT;
    hzTouchStreak();
    hzSave();
  }
  function hzSetKnown(key) {
    var today = isoOf(new Date());
    hzState.srs[key] = [HZ_KNOWN_BOX, hzAddDays(today, HZ_INTERVALS[HZ_KNOWN_BOX])];
    hzSave();
  }
  function hzDueKeys() {
    return Object.keys(hzState.srs).filter(hzIsDue);
  }

  // ---------- shell ----------
  function hzStat(value, label) {
    var cell = hzEl("div", "hz-stat");
    cell.appendChild(hzEl("b", "", String(value)));
    cell.appendChild(hzEl("span", "", label));
    return cell;
  }
  function hzStats() {
    var box = hzRoot.querySelector(".hz-stats"), keys = Object.keys(hzState.srs), known = 0;
    keys.forEach(function (key) { if (hzState.srs[key][0] >= HZ_KNOWN_BOX) known++; });
    box.innerHTML = "";
    box.appendChild(hzStat(hzState.streak || 0, hzT("hzStatStreak")));
    box.appendChild(hzStat(hzState.xp || 0, hzT("hzStatXp")));
    box.appendChild(hzStat(keys.length - known, hzT("hzStatLearning")));
    box.appendChild(hzStat(known, hzT("hzStatKnown")));
    box.appendChild(hzStat(Object.keys(hzState.words).length, hzT("hzStatWords")));
  }
  function hzGo(name) {
    q(".hz-view", hzRoot).forEach(function (btn) { btn.setAttribute("aria-pressed", String(btn.getAttribute("data-hzgo") === name)); });
    q(".hz-pane", hzRoot).forEach(function (pane) { pane.hidden = pane.getAttribute("data-hzpane") !== name; });
    hzState.view = name;
    hzSave();
    hzRefresh();
  }
  function hzRefresh() {
    if (!hzRoot || !hzDb) return;
    hzStats();
    var current = hzState.view || "dict";
    q(".hz-view", hzRoot).forEach(function (btn) { btn.setAttribute("aria-pressed", String(btn.getAttribute("data-hzgo") === current)); });
    q(".hz-pane", hzRoot).forEach(function (pane) { pane.hidden = pane.getAttribute("data-hzpane") !== current; });
    if (hzRenderers[current]) hzRenderers[current]();
  }
  // A language switch mid-game would mix languages: only idle panes redraw.
  function hzLangChanged() {
    if (!hzRoot || !hzDb || (hzGame && !hzGame.over && hzState.view === "play")) return;
    hzRefresh();
  }
  function hzLevelChips(selected, levels, onPick) {
    var row = hzEl("div", "hz-chips");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", hzT("hzLevelAria"));
    levels.forEach(function (level) {
      var label = level === "all" ? hzT("hzAll") : level === "mine" ? hzT("hzMine") : hzLevelName(level);
      var chip = hzBtn("hz-chip", label, function () { onPick(level); });
      chip.setAttribute("aria-pressed", String(level === selected));
      row.appendChild(chip);
    });
    return row;
  }
  function hzSayBtn(text, cls) {
    var btn = hzBtn("say-btn " + (cls || ""), "🔊", function (ev) { ev.stopPropagation(); sayLocal(text); });
    btn.setAttribute("aria-label", hzT("hzListen"));
    btn.hidden = !canSpeak;
    return btn;
  }
  if (hzRoot) {
    q(".hz-view", hzRoot).forEach(function (btn) {
      btn.addEventListener("click", function () { hzGo(btn.getAttribute("data-hzgo")); });
    });
    hzRoot.querySelector(".hz-retry").addEventListener("click", hzOpen);
  }
`;

export const HANZI_SCRIPT = `${HANZI_CORE_SCRIPT}${HANZI_DICT_SCRIPT}${HANZI_LAB_SCRIPT}${HANZI_QUIZ_SCRIPT}${HANZI_GAMES_SCRIPT}`;
