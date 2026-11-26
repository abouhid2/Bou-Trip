// =====================================================================
// hanzi.mjs: Hanzi tab markup plus the shared browser core (data loading,
// search normalisation, spaced repetition, XP and levels, the top strip
// with the pinyin switch, toasts and small DOM helpers).
// Each pane lives in its own module: today, combine lab, drawing, dictionary.
// =====================================================================
import { HANZI_DICT_SCRIPT } from "./hanzi-dict.mjs";
import { HANZI_DRAG_SCRIPT } from "./hanzi-drag.mjs";
import { HANZI_LAB_SCRIPT } from "./hanzi-lab.mjs";
import { HANZI_DRAW_SCRIPT } from "./hanzi-draw.mjs";
import { HANZI_GAMES_SCRIPT } from "./hanzi-games.mjs";
import { HANZI_QUIZ_SCRIPT } from "./hanzi-quiz.mjs";
import { HANZI_HOME_SCRIPT } from "./hanzi-home.mjs";

const VIEWS = [["home", "🎯", "hzHome"], ["lab", "🧩", "hzLab"], ["draw", "✍️", "hzDrawView"], ["dict", "📖", "hzDict"]];

export function hanziPanel(h) {
  const view = ([key, icon, label], index) => `<button class="hz-view" type="button" data-hzgo="${key}" aria-pressed="${index === 0}"><span class="hz-view-ico" aria-hidden="true">${icon}</span><span class="hz-view-lbl">${h.uiBi(label)}</span></button>`;
  const pane = ([key], index) => `<section class="hz-pane" data-hzpane="${key}"${index === 0 ? "" : " hidden"}></section>`;
  return `<div id="hanzi" data-say-lang="zh-CN" data-src="${h.esc(h.src)}" data-extra="${h.esc(h.extra)}">
    <div class="hz-load" role="status">
      <p class="hz-load-msg">${h.uiBi("hzLoading")}</p>
      <button class="st-btn hz-retry" type="button" hidden>${h.uiBi("hzRetry")}</button>
    </div>
    <div class="hz-app" hidden>
      <div class="hz-hud"></div>
      <div class="hz-views" role="group" aria-label="${h.esc(h.uiStr(h.PRIMARY, "hzViewsAria"))}">
        ${VIEWS.map(view).join("")}
      </div>
      ${VIEWS.map(pane).join("\n      ")}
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
  var HZ_INTERVALS = [0, 1, 3, 7, 14, 30], HZ_KNOWN_BOX = 3, HZ_MAX_BOX = 5, HZ_XP_RIGHT = 5;
  var HZ_OTHER = 8, HZ_LEVELS = [1, 2, 3, 4, 5, 6, 7, HZ_OTHER], HZ_STUDY_LEVELS = HZ_LEVELS.slice(0, 7);
  var HZ_GOALS = [30, 50, 100], HZ_DAYS_KEPT = 60, HZ_RANK_XP = 25, HZ_TOAST_MS = 2600, HZ_EXTRA_DELAY_MS = 500, HZ_GLOSS_MAX = 16;
  var hzDb = null, hzState = load(HZ_KEY), hzLoading = false, hzRenderers = {}, hzToastBox = null;
  ["srs", "words", "best", "forged", "days", "ach"].forEach(function (key) { if (!hzState[key]) hzState[key] = {}; });
  if (hzState.view === "play") hzState.view = "home";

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
  function hzPick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function hzUnique(list) { return list.filter(function (item, pos) { return list.indexOf(item) === pos; }); }
  function hzMeaning(entry) { return (curLang() === "pt" && entry.pt) || entry.en; }
  // The first sense only, short enough to sit under a piece.
  function hzGloss(entry) {
    var first = hzMeaning(entry).split(";")[0].split(",")[0].trim();
    return first.length > HZ_GLOSS_MAX ? first.slice(0, HZ_GLOSS_MAX - 1) + "…" : first;
  }
  function hzPlain(text) {
    return String(text).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/v/g, "u");
  }
  function hzLevelName(level) {
    if (level === HZ_OTHER) return hzT("hzOther");
    return level === 7 ? hzT("hzLv7") : "HSK " + level;
  }
  function hzLevel() { return hzState.level || 1; }
  function hzPartsKey(bits) { return bits.slice().sort().join(""); }
  function hzWordOf(text) { return hzDb.byWord[text] || (hzDb.extra && hzDb.extra[text]) || null; }
  // The font-size button zooms the panels: lengths measured on screen have to
  // be divided by this before they go back into styles inside a panel.
  function hzZoom() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ui-scale")) || 1; }
  function hzBuzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (err) { /* no haptics on this device */ } }

  // ---------- data ----------
  function hzIndex(raw) {
    var db = { chars: [], byChar: {}, words: [], byWord: {}, charWords: {}, byParts: {}, extra: null, extraList: null, extraByChar: null };
    raw.chars.forEach(function (row) {
      var entry = { ch: row[0], py: row[1], en: row[2], lv: row[3], rad: row[4], parts: row[5], kind: row[6], hint: row[7], pt: row[8], bits: Array.from(row[5]) };
      db.byChar[entry.ch] = entry;
      if (entry.lv > 0) db.chars.push(entry);
    });
    // A character can be forged in the lab when it splits into a few known pieces.
    db.chars.forEach(function (entry) {
      entry.forge = entry.bits.length >= 2 && entry.bits.length <= HZ_BENCH_MAX && entry.bits.indexOf(entry.ch) < 0;
      if (!entry.forge) return;
      var key = hzPartsKey(entry.bits);
      (db.byParts[key] = db.byParts[key] || []).push(entry);
    });
    raw.words.forEach(function (row) {
      var word = { w: row[0], py: row[1], en: row[2], lv: row[3], pt: row[4], chars: Array.from(row[0]) };
      db.words.push(word);
      db.byWord[word.w] = word;
      word.chars.forEach(function (ch, pos) {
        if (word.chars.indexOf(ch) === pos) (db.charWords[ch] = db.charWords[ch] || []).push(word);
      });
    });
    return db;
  }
  // Bonus words: everything in CC-CEDICT that can be written with HSK characters.
  function hzIndexExtra(raw) {
    var extra = {}, byChar = {}, list = [];
    raw.words.forEach(function (row) {
      var word = { w: row[0], py: row[1], en: row[2], lv: row[3], pt: "", chars: Array.from(row[0]), bonus: true };
      extra[word.w] = word;
      list.push(word);
      word.chars.forEach(function (ch, pos) {
        if (word.chars.indexOf(ch) === pos) (byChar[ch] = byChar[ch] || []).push(word);
      });
    });
    hzDb.extra = extra;
    hzDb.extraList = list;
    hzDb.extraByChar = byChar;
  }
  // One cached copy per file: a new version replaces only its own older copy.
  function hzFetch(url) {
    if (!window.caches) return fetch(url);
    var file = "/" + url.split("?")[0].split("/").pop();
    return caches.open(HZ_CACHE).then(function (cache) {
      return cache.match(url).then(function (hit) {
        if (hit) return hit;
        return fetch(url).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return cache.keys().then(function (old) {
            var stale = old.filter(function (req) { return req.url.split("?")[0].slice(-file.length) === file; });
            return Promise.all(stale.map(function (req) { return cache.delete(req); }));
          }).then(function () { return cache.put(url, res.clone()); }).then(function () { return res; });
        });
      });
    }).catch(function () { return fetch(url); });
  }
  function hzJson(url) {
    return hzFetch(url).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }
  function hzLoadFailed(err) {
    hzLoading = false;
    if (window.console) console.warn("Hanzi data failed to load", err);
    hzRoot.querySelector(".hz-load-msg").textContent = hzT("hzLoadError");
    hzRoot.querySelector(".hz-retry").hidden = false;
  }
  function hzExtraLoad() {
    var url = hzRoot.getAttribute("data-extra");
    if (!url || hzDb.extra) return;
    hzJson(url).then(function (raw) {
      hzIndexExtra(raw);
      hzLabExtraReady();
    }).catch(function (err) { if (window.console) console.warn("Hanzi bonus words failed to load", err); });
  }
  function hzOpen() {
    if (!hzRoot || hzDb || hzLoading) return;
    hzLoading = true;
    hzRoot.querySelector(".hz-load-msg").textContent = hzT("hzLoading");
    hzRoot.querySelector(".hz-retry").hidden = true;
    hzJson(hzRoot.getAttribute("data-src")).then(function (raw) {
      hzDb = hzIndex(raw);
      hzLoading = false;
      hzRoot.querySelector(".hz-load").hidden = true;
      hzRoot.querySelector(".hz-app").hidden = false;
      hzAchSync();
      hzRefresh();
      setTimeout(hzExtraLoad, HZ_EXTRA_DELAY_MS);
    }).catch(hzLoadFailed);
  }

  // ---------- progress: Leitner boxes, one promotion per review date ----------
  function hzSave() { save(HZ_KEY, hzState); }
  function hzToday() { return isoOf(new Date()); }
  function hzAddDays(iso, days) {
    var date = new Date(iso + "T12:00:00");
    date.setDate(date.getDate() + days);
    return isoOf(date);
  }
  function hzTouchStreak() {
    var today = hzToday();
    if (hzState.day === today) return;
    hzState.streak = hzState.day === hzAddDays(today, -1) ? (hzState.streak || 0) + 1 : 1;
    hzState.bestStreak = Math.max(hzState.bestStreak || 0, hzState.streak);
    hzState.day = today;
  }
  // A streak that missed yesterday is over, even before the next answer resets it.
  function hzStreak() {
    var today = hzToday();
    return hzState.day === today || hzState.day === hzAddDays(today, -1) ? (hzState.streak || 0) : 0;
  }
  function hzBox(key) { return hzState.srs[key] ? hzState.srs[key][0] : -1; }
  function hzIsDue(key) { return !!hzState.srs[key] && hzState.srs[key][1] <= hzToday(); }
  function hzSrs(key, correct) {
    var today = hzToday(), item = hzState.srs[key];
    var box = item ? item[0] : 0, wasDue = !item || item[1] <= today;
    if (correct) { if (wasDue) box = Math.min(box + 1, HZ_MAX_BOX); } else box = Math.max(box - 1, 0);
    var nextReview = correct && !wasDue ? item[1] : hzAddDays(today, correct ? HZ_INTERVALS[box] : 0);
    hzState.srs[key] = [box, nextReview];
    hzTouchStreak();
    hzSave();
  }
  function hzGrade(key, correct) {
    hzSrs(key, correct);
    if (correct) hzAddXp(HZ_XP_RIGHT);
  }
  function hzSetKnown(key) {
    hzState.srs[key] = [HZ_KNOWN_BOX, hzAddDays(hzToday(), HZ_INTERVALS[HZ_KNOWN_BOX])];
    hzSave();
  }
  function hzDueKeys() {
    return Object.keys(hzState.srs).filter(hzIsDue);
  }
  function hzCounts() {
    var counts = { learning: 0, known: 0, words: Object.keys(hzState.words).length, forged: Object.keys(hzState.forged).length, drawn: Object.keys(hzArt).length, boards: hzState.boards || 0, streak: Math.max(hzState.bestStreak || 0, hzStreak()) };
    Object.keys(hzState.srs).forEach(function (key) {
      if (!hzDb.byChar[key]) return;
      if (hzState.srs[key][0] >= HZ_KNOWN_BOX) counts.known++; else counts.learning++;
    });
    return counts;
  }

  // ---------- XP, ranks and the daily goal ----------
  // Rank n starts at 25 * n * (n - 1) XP: 0, 50, 150, 300, 500...
  function hzRank(xp) { return Math.floor((1 + Math.sqrt(1 + 4 * xp / HZ_RANK_XP)) / 2); }
  function hzRankFloor(rank) { return HZ_RANK_XP * rank * (rank - 1); }
  function hzGoal() { return hzState.goal || HZ_GOALS[1]; }
  function hzTodayXp() { return hzState.days[hzToday()] || 0; }
  function hzTrimDays() {
    var keys = Object.keys(hzState.days).sort();
    keys.slice(0, Math.max(0, keys.length - HZ_DAYS_KEPT)).forEach(function (key) { delete hzState.days[key]; });
  }
  function hzAddXp(amount) {
    if (!amount) return;
    var before = hzState.xp || 0, earned = hzTodayXp();
    hzState.xp = before + amount;
    hzState.days[hzToday()] = earned + amount;
    hzTouchStreak();
    hzTrimDays();
    hzSave();
    hzHud();
    hzXpPop(amount);
    if (hzRank(hzState.xp) > hzRank(before)) hzToast("🎉", hzT("hzRankUp", hzRank(hzState.xp)));
    if (earned < hzGoal() && earned + amount >= hzGoal()) hzToast("🎯", hzT("hzGoalHit"));
    hzAchCheck();
  }
  function hzXpPop(amount) {
    var anchor = hzRoot.querySelector(".hz-hud-rank");
    if (!anchor) return;
    var pop = hzEl("span", "hz-xp-pop", "+" + amount + " XP");
    anchor.appendChild(pop);
    setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 1000);
  }
  // Toasts sit on the body: a panel is zoomed and animated, which would move a fixed box.
  function hzToast(icon, text) {
    if (!hzToastBox) {
      hzToastBox = hzEl("div", "hz-toasts");
      hzToastBox.setAttribute("aria-live", "polite");
      document.body.appendChild(hzToastBox);
    }
    var toast = hzEl("div", "hz-toast");
    toast.appendChild(hzEl("span", "hz-toast-ico", icon));
    toast.appendChild(hzEl("span", "", text));
    hzToastBox.appendChild(toast);
    setTimeout(function () { toast.classList.add("is-out"); }, HZ_TOAST_MS);
    setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, HZ_TOAST_MS + 320);
  }
  function hzRing(cls, percent) {
    var ring = hzEl("span", cls), filled = Math.max(0, Math.min(100, Math.round(percent)));
    var arc = filled ? '<circle class="hz-ring-fg" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="' + filled + ' 100"/>' : "";
    ring.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="hz-ring-bg" cx="18" cy="18" r="15"/>' + arc + "</svg>";
    return ring;
  }

  // ---------- pinyin switch ----------
  // Small pinyin (.hz-py) disappears; the big one (.hz-peek) blurs and a tap shows it once.
  function hzPinyinApply() { document.body.classList.toggle("hz-nopy", !!hzState.nopy); }
  function hzPinyinToggle() {
    hzState.nopy = !hzState.nopy;
    hzSave();
    hzPinyinApply();
    q(".hz-peek.is-shown").forEach(function (node) { node.classList.remove("is-shown"); });
    hzHud();
    hzToast("拼", hzT(hzState.nopy ? "hzPinyinOff" : "hzPinyinOn"));
  }
  function hzPeek(tag, cls, text) {
    var node = hzEl(tag, cls + " hz-peek", text);
    node.title = hzT("hzPinyinPeek");
    return node;
  }

  // ---------- shell ----------
  function hzHud() {
    if (!hzRoot || !hzDb) return;
    var box = hzRoot.querySelector(".hz-hud"), xp = hzState.xp || 0, rank = hzRank(xp), floor = hzRankFloor(rank), next = hzRankFloor(rank + 1);
    var level = hzEl("div", "hz-hud-rank"), bar = hzEl("span", "hz-hud-bar"), fill = hzEl("i");
    box.innerHTML = "";
    level.appendChild(hzEl("b", "", hzT("hzRankShort", rank)));
    fill.style.width = Math.round((xp - floor) * 100 / (next - floor)) + "%";
    bar.appendChild(fill);
    level.appendChild(bar);
    level.appendChild(hzEl("span", "hz-hud-xp", xp + " XP"));
    box.appendChild(level);
    var streak = hzEl("span", "hz-hud-chip" + (hzStreak() ? " is-on" : ""), "🔥 " + hzStreak());
    streak.title = hzT("hzStatStreak");
    box.appendChild(streak);
    var goal = hzBtn("hz-hud-chip hz-hud-goal" + (hzTodayXp() >= hzGoal() ? " is-on" : ""), "", function () { hzGo("home"); });
    goal.setAttribute("aria-label", hzT("hzGoalToday") + ": " + hzTodayXp() + " / " + hzGoal() + " XP");
    goal.appendChild(hzRing("hz-ring", hzTodayXp() * 100 / hzGoal()));
    goal.appendChild(hzEl("span", "", hzTodayXp() + "/" + hzGoal()));
    box.appendChild(goal);
    var pinyin = hzBtn("hz-hud-py", "", hzPinyinToggle);
    pinyin.setAttribute("aria-pressed", String(!hzState.nopy));
    pinyin.setAttribute("aria-label", hzT("hzPinyinAria"));
    pinyin.appendChild(hzEl("span", "hz-hud-py-lbl", "pīnyīn"));
    pinyin.appendChild(hzEl("span", "hz-switch"));
    box.appendChild(pinyin);
  }
  // Where the page has to scroll for the strip to sit at the top: a board then fits the screen.
  function hzTop() {
    var hud = hzRoot.querySelector(".hz-hud");
    return hzRoot.querySelector(".hz-app").getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(hud).top) || 0);
  }
  function hzFocus() { window.scrollTo(0, hzTop()); }
  function hzGo(name) {
    hzState.view = name;
    hzSave();
    hzRefresh();
    if (name === "lab" || window.scrollY > hzTop()) hzFocus();
  }
  function hzRefresh() {
    if (!hzRoot || !hzDb) return;
    hzHud();
    var current = hzRenderers[hzState.view] ? hzState.view : "home";
    q(".hz-view", hzRoot).forEach(function (btn) { btn.setAttribute("aria-pressed", String(btn.getAttribute("data-hzgo") === current)); });
    q(".hz-pane", hzRoot).forEach(function (pane) { pane.hidden = pane.getAttribute("data-hzpane") !== current; });
    hzRenderers[current]();
  }
  // A language switch mid-game would mix languages: only idle panes redraw.
  function hzLangChanged() {
    if (!hzRoot || !hzDb) return;
    var view = hzState.view || "home";
    hzHud();
    if ((view === "home" && hzGame && !hzGame.over) || (view === "draw" && hzDraw)) return;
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
  function hzLevelSelect(onPick) {
    var select = hzEl("select", "hz-level");
    select.setAttribute("aria-label", hzT("hzLevelAria"));
    HZ_STUDY_LEVELS.forEach(function (level) {
      var option = hzEl("option", "", hzLevelName(level));
      option.value = level;
      option.selected = level === hzLevel();
      select.appendChild(option);
    });
    select.addEventListener("change", function () {
      hzState.level = Number(select.value);
      hzSave();
      onPick();
    });
    return select;
  }
  function hzSayBtn(text, cls) {
    var btn = hzBtn("say-btn " + (cls || ""), "🔊", function (ev) { ev.stopPropagation(); sayLocal(text); });
    btn.setAttribute("aria-label", hzT("hzListen"));
    btn.hidden = !canSpeak;
    return btn;
  }
  function hzProgress(done, total, cls) {
    var bar = hzEl("div", "st-prog " + (cls || "")), fill = hzEl("i");
    fill.style.width = (total ? Math.min(100, done * 100 / total) : 0) + "%";
    bar.appendChild(fill);
    return bar;
  }
  // A short burst of confetti over a card, for the moments worth celebrating.
  function hzConfetti(host) {
    var colors = ["var(--accent)", "var(--hz-gold)", "var(--hz-right)", "var(--hz-pink)"], layer = hzEl("div", "hz-confetti");
    for (var index = 0; index < 22; index++) {
      var bit = hzEl("i");
      bit.style.left = (4 + Math.random() * 92) + "%";
      bit.style.background = colors[index % colors.length];
      bit.style.animationDelay = Math.round(Math.random() * 180) + "ms";
      bit.style.setProperty("--hz-spin", Math.round(Math.random() * 540 - 270) + "deg");
      layer.appendChild(bit);
    }
    host.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 1500);
  }
  if (hzRoot) {
    hzPinyinApply();
    q(".hz-view", hzRoot).forEach(function (btn) {
      btn.addEventListener("click", function () { hzGo(btn.getAttribute("data-hzgo")); });
    });
    hzRoot.querySelector(".hz-retry").addEventListener("click", hzOpen);
    document.addEventListener("click", function (ev) {
      var peek = ev.target.closest ? ev.target.closest(".hz-peek") : null;
      if (peek && document.body.classList.contains("hz-nopy")) peek.classList.toggle("is-shown");
    });
  }
`;

// The page can open straight on this tab (study focus): the data loads at once.
const HANZI_BOOT_SCRIPT = `
  if (hzRoot && document.body.getAttribute("data-view") === "hanzi") hzOpen();
`;

export const HANZI_SCRIPT = `${HANZI_CORE_SCRIPT}${HANZI_DICT_SCRIPT}${HANZI_DRAG_SCRIPT}${HANZI_LAB_SCRIPT}${HANZI_DRAW_SCRIPT}${HANZI_QUIZ_SCRIPT}${HANZI_GAMES_SCRIPT}${HANZI_HOME_SCRIPT}${HANZI_BOOT_SCRIPT}`;
