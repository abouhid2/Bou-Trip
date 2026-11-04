// =====================================================================
// hanzi-lab.mjs: browser code for the combine lab. Pieces join into real
// HSK words, which go into the collection. The tray always holds a few real
// partners for the piece in hand, so most tries are worth thinking about.
// =====================================================================
export const HANZI_LAB_SCRIPT = `
  // ---------- Hanzi tab: combine lab ----------
  var HZ_TRAY = 12, HZ_PARTNERS = 5, HZ_COLLECTION_SHOWN = 60;
  var hzLab = { seq: [], tray: [], msg: "", msgKind: "", found: null, hint: "", wrong: "" };

  function hzLevel() { return hzState.level || 1; }
  function hzLabWords() { return hzDb.words.filter(function (word) { return word.lv <= hzLevel(); }); }
  function hzOpenWords() { return hzLabWords().filter(function (word) { return !hzState.words[word.w]; }); }
  function hzUnique(list) { return list.filter(function (item, pos) { return list.indexOf(item) === pos; }); }
  function hzRandomPieces(count, excluded) {
    var open = hzOpenWords(), pool = [];
    hzShuffle(open.length ? open : hzLabWords()).slice(0, count * 2).forEach(function (word) { pool = pool.concat(word.chars); });
    return hzUnique(pool).filter(function (ch) { return excluded.indexOf(ch) < 0; }).slice(0, count);
  }
  // Characters that continue the sequence in hand, from words still to find.
  function hzPartners(seq) {
    var prefix = seq.join(""), size = seq.length, partners = [];
    hzOpenWords().forEach(function (word) {
      if (word.w.indexOf(prefix) === 0 && word.chars.length > size) partners.push(word.chars[size]);
      if (size === 1 && word.chars.length === 2 && word.chars[1] === seq[0]) partners.push(word.chars[0]);
    });
    return hzUnique(partners);
  }
  function hzWordsLeft(ch) {
    return hzOpenWords().filter(function (word) { return word.chars.indexOf(ch) >= 0; }).length;
  }
  function hzLabDeal() {
    var partners = hzLab.seq.length ? hzShuffle(hzPartners(hzLab.seq)).slice(0, HZ_PARTNERS) : [];
    var fill = hzRandomPieces(HZ_TRAY - partners.length, partners.concat(hzLab.seq));
    hzLab.tray = hzShuffle(partners.concat(fill));
    hzLab.hint = "";
    hzLab.wrong = "";
  }
  function hzLabSelect(ch) {
    hzLab.seq = [ch];
    hzLab.found = null;
    hzLab.msg = "";
    hzLabDeal();
    hzRenderLab();
  }
  function hzLabStartWith(ch) {
    hzState.view = "lab";
    hzLabSelect(ch);
    hzGo("lab");
  }
  function hzLabFound(word) {
    var isNew = !hzState.words[word.w];
    if (isNew) {
      hzState.words[word.w] = 1;
      hzState.xp = (hzState.xp || 0) + HZ_XP_WORD;
      hzTouchStreak();
      hzSave();
    }
    sayLocal(word.w);
    hzLab.found = { word: word, isNew: isNew };
    hzLab.msg = "";
    hzLab.seq = hzWordsLeft(hzLab.seq[0]) ? [hzLab.seq[0]] : [];
    hzLabDeal();
    hzStats();
  }
  function hzLabTry(ch) {
    var attempt = hzLab.seq.concat([ch]), joined = attempt.join(""), flipped = ch + hzLab.seq[0];
    hzLab.found = null;
    if (hzDb.byWord[joined]) hzLabFound(hzDb.byWord[joined]);
    else if (attempt.length === 2 && hzDb.byWord[flipped]) hzLabFound(hzDb.byWord[flipped]);
    else if (hzDb.prefixes[joined] && hzPartners(attempt).length) {
      hzLab.seq = attempt;
      hzLab.msg = hzT("hzKeepGoing");
      hzLab.msgKind = "go";
      hzLabDeal();
    } else {
      hzLab.msg = hzT("hzNope", joined);
      hzLab.msgKind = "no";
      hzLab.wrong = ch;
    }
    hzRenderLab();
  }
  function hzLabTap(ch) {
    if (hzLab.seq.length) hzLabTry(ch); else hzLabSelect(ch);
  }
  function hzLabHint() {
    var partners = hzLab.seq.length ? hzPartners(hzLab.seq) : [];
    var inTray = partners.filter(function (ch) { return hzLab.tray.indexOf(ch) >= 0; });
    hzLab.hint = inTray.length ? inTray[Math.floor(Math.random() * inTray.length)] : "";
    hzRenderLab();
  }
  function hzLabClear() {
    hzLab.seq = []; hzLab.found = null; hzLab.msg = "";
    hzLabDeal();
    hzRenderLab();
  }
  function hzLabBench() {
    var bench = hzEl("div", "hz-bench");
    hzLab.seq.forEach(function (ch) { bench.appendChild(hzHan("span", "hz-slot is-full", ch)); });
    bench.appendChild(hzEl("span", "hz-slot", "?"));
    return bench;
  }
  function hzLabStatus() {
    if (!hzLab.seq.length) return hzT(hzOpenWords().length ? "hzLabPick" : "hzLevelDone");
    var left = hzWordsLeft(hzLab.seq[0]);
    return left ? hzT("hzLabLeft", left) : hzT("hzLabNone");
  }
  function hzLabResult() {
    var found = hzLab.found, card = hzBtn("hz-found", "", function () { hzSheetOpen(["w", found.word.w], true); });
    card.appendChild(hzEl("span", "hz-found-tag", hzT(found.isNew ? "hzFound" : "hzFoundAgain")));
    card.appendChild(hzHan("span", "hz-found-w", found.word.w));
    card.appendChild(hzEl("span", "hz-found-py", found.word.py));
    card.appendChild(hzEl("span", "hz-found-tr", hzMeaning(found.word)));
    return card;
  }
  function hzLabTrayNode() {
    var tray = hzEl("div", "hz-tray");
    hzLab.tray.forEach(function (ch) {
      var entry = hzDb.byChar[ch], cls = "hz-piece" + (ch === hzLab.hint ? " is-hint" : "") + (ch === hzLab.wrong ? " is-wrong" : "");
      var piece = hzBtn(cls, "", function () { hzLabTap(ch); });
      piece.appendChild(hzHan("span", "hz-piece-ch", ch));
      piece.appendChild(hzEl("span", "hz-piece-py", entry ? entry.py.split(", ")[0] : ""));
      tray.appendChild(piece);
    });
    return tray;
  }
  function hzLabCollection() {
    var keys = Object.keys(hzState.words).reverse(), box = hzEl("div", "hz-block");
    if (!keys.length) return box;
    box.appendChild(hzEl("h3", "hz-h", hzT("hzCollection") + " · " + keys.length));
    var list = hzEl("div", "hz-collection");
    keys.slice(0, HZ_COLLECTION_SHOWN).forEach(function (key) {
      var chip = hzHan("button", "hz-chip", key);
      chip.type = "button";
      chip.addEventListener("click", function () { hzSheetOpen(["w", key], true); });
      list.appendChild(chip);
    });
    box.appendChild(list);
    return box;
  }
  function hzLabTools() {
    var tools = hzEl("div", "hz-tools");
    tools.appendChild(hzBtn("td-act", "🔀 " + hzT("hzShuffle"), function () { hzLabDeal(); hzRenderLab(); }));
    if (hzLab.seq.length) {
      tools.appendChild(hzBtn("td-act", "💡 " + hzT("hzHint"), hzLabHint));
      tools.appendChild(hzBtn("td-act", "✕ " + hzT("hzClear"), hzLabClear));
    }
    return tools;
  }
  function hzRenderLab() {
    var pane = hzPane("lab");
    if (!hzLab.tray.length) hzLabDeal();
    pane.innerHTML = "";
    pane.appendChild(hzEl("p", "bc-intro", hzT("hzLabIntro")));
    pane.appendChild(hzLevelChips(hzLevel(), HZ_LEVELS.slice(0, 7), function (level) {
      hzState.level = level; hzSave(); hzLab.seq = []; hzLab.found = null; hzLab.msg = ""; hzLabDeal(); hzRenderLab();
    }));
    pane.appendChild(hzLabBench());
    pane.appendChild(hzEl("p", "hz-status", hzLabStatus()));
    if (hzLab.found) pane.appendChild(hzLabResult());
    var message = hzEl("p", "hz-msg is-" + hzLab.msgKind, hzLab.msg);
    message.setAttribute("role", "status");
    pane.appendChild(message);
    pane.appendChild(hzLabTrayNode());
    pane.appendChild(hzLabTools());
    pane.appendChild(hzLabCollection());
  }
  hzRenderers.lab = hzRenderLab;
`;
