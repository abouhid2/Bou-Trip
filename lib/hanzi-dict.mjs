// =====================================================================
// hanzi-dict.mjs: browser code for the dictionary pane (level filter,
// search, character grid) and the character / word detail sheet.
// =====================================================================
export const HANZI_DICT_SCRIPT = `
  // ---------- Hanzi tab: dictionary ----------
  var HZ_PAGE = 120, HZ_SEARCH_WORDS = 40, HZ_SHEET_WORDS = 14, HZ_SHEET_BONUS = 30, HZ_WRITER_URL = "https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.2/dist/hanzi-writer.min.js", HZ_WRITER_SIZE = 168;
  var hzDict = { level: 1, query: "", shown: HZ_PAGE }, hzSearchTimer = null, hzSheetStack = [], hzSheetMore = {}, hzWriterReady = null;

  function hzStateClass(key) {
    var box = hzBox(key);
    return box < 0 ? "" : box >= HZ_KNOWN_BOX ? " is-known" : " is-learning";
  }
  function hzListed() {
    if (hzDict.level === "mine") return hzDb.chars.filter(function (entry) { return !!hzState.srs[entry.ch]; });
    if (hzDict.level === "all") return hzDb.chars;
    return hzDb.chars.filter(function (entry) { return entry.lv === hzDict.level; });
  }
  function hzLatin(query) { return hzPlain(query).replace(/[^a-z ]/g, "").trim(); }
  function hzMeaningMatchers(latin) {
    return { whole: new RegExp("(^|[^a-z])" + latin + "([^a-z]|$)"), start: new RegExp("(^|[^a-z])" + latin) };
  }
  function hzScoreChar(entry, latin, match) {
    var readings = hzPlain(entry.py).split(", "), meaning = hzPlain(hzMeaning(entry) + " " + entry.en);
    if (readings.indexOf(latin) >= 0) return 0;
    if (match.whole.test(meaning)) return 1;
    if (readings.some(function (reading) { return reading.indexOf(latin) === 0; })) return 2;
    return match.start.test(meaning) ? 3 : -1;
  }
  function hzSearchChars(query) {
    var han = Array.from(query).filter(function (ch) { return !!hzDb.byChar[ch]; });
    if (han.length) return han.filter(function (ch, pos) { return han.indexOf(ch) === pos; }).map(function (ch) { return hzDb.byChar[ch]; });
    var latin = hzLatin(query), buckets = [[], [], [], []];
    if (!latin) return [];
    var match = hzMeaningMatchers(latin);
    hzDb.chars.forEach(function (entry) {
      var score = hzScoreChar(entry, latin, match);
      if (score >= 0) buckets[score].push(entry);
    });
    return buckets[0].concat(buckets[1], buckets[2], buckets[3]);
  }
  function hzScoreWord(word, latin, match) {
    if (hzPlain(word.py).replace(/ /g, "").indexOf(latin.replace(/ /g, "")) === 0) return 0;
    var meaning = hzPlain(hzMeaning(word) + " " + word.en);
    if (match.whole.test(meaning)) return 1;
    return match.start.test(meaning) ? 2 : -1;
  }
  // HSK words first, then the bonus ones (CC-CEDICT), once they have loaded.
  function hzAllWords() { return hzDb.words.concat(hzDb.extraList || []); }
  function hzSearchWords(query) {
    var latin = hzLatin(query), buckets = [[], [], []], all = hzAllWords(), exact = all.filter(function (word) { return word.w.indexOf(query) >= 0; });
    if (exact.length || !latin) return exact.slice(0, HZ_SEARCH_WORDS);
    var match = hzMeaningMatchers(latin);
    all.forEach(function (word) {
      var score = hzScoreWord(word, latin, match);
      if (score >= 0) buckets[score].push(word);
    });
    return buckets[0].concat(buckets[1], buckets[2]).slice(0, HZ_SEARCH_WORDS);
  }
  function hzTile(entry) {
    var tile = hzBtn("hz-tile" + hzStateClass(entry.ch), "", function () { hzSheetOpen(["c", entry.ch], true); });
    tile.appendChild(hzHan("span", "hz-tile-ch", entry.ch));
    tile.appendChild(hzEl("span", "hz-tile-py hz-py", entry.py.split(", ")[0]));
    return tile;
  }
  function hzWordRow(word) {
    var row = hzBtn("hz-word" + (hzState.words[word.w] ? " is-found" : ""), "", function () { hzSheetOpen(["w", word.w], !hzSheetStack.length); });
    row.appendChild(hzHan("span", "hz-word-w", word.w));
    var info = hzEl("span", "hz-word-info");
    info.appendChild(hzEl("span", "hz-word-py hz-py", word.py));
    info.appendChild(hzEl("span", "hz-word-tr", hzMeaning(word)));
    row.appendChild(info);
    if (word.bonus) row.appendChild(hzEl("span", "hz-word-tag", "✨"));
    return row;
  }
  function hzGrid(list, limit) {
    var grid = hzEl("div", "hz-grid");
    list.slice(0, limit).forEach(function (entry) { grid.appendChild(hzTile(entry)); });
    return grid;
  }
  function hzResults(box) {
    var query = hzDict.query.trim();
    box.innerHTML = "";
    var chars = query ? hzSearchChars(query) : hzListed(), words = query ? hzSearchWords(query) : [];
    if (query && chars.length) box.appendChild(hzEl("h3", "hz-h", hzT("hzChars")));
    if (!query) box.appendChild(hzEl("p", "hz-count", hzT("hzCount", chars.length)));
    box.appendChild(hzGrid(chars, hzDict.shown));
    if (chars.length > hzDict.shown) box.appendChild(hzBtn("st-btn hz-more", hzT("hzMore"), function () { hzDict.shown += HZ_PAGE; hzResults(box); }));
    if (words.length) {
      box.appendChild(hzEl("h3", "hz-h", hzT("hzWords")));
      words.forEach(function (word) { box.appendChild(hzWordRow(word)); });
    }
    if (query && !chars.length && !words.length) box.appendChild(hzEl("p", "hz-empty", hzT("hzNoResult")));
  }
  function hzRenderDict() {
    var pane = hzPane("dict"), results = hzEl("div", "hz-results"), input = hzEl("input", "hz-search");
    pane.innerHTML = "";
    input.type = "search";
    input.value = hzDict.query;
    input.placeholder = hzT("hzSearch");
    input.setAttribute("aria-label", hzT("hzSearchAria"));
    input.addEventListener("input", function () {
      clearTimeout(hzSearchTimer);
      hzSearchTimer = setTimeout(function () { hzDict.query = input.value; hzDict.shown = HZ_PAGE; hzResults(results); }, 140);
    });
    pane.appendChild(input);
    pane.appendChild(hzLevelChips(hzDict.level, HZ_LEVELS.concat(["all", "mine"]), function (level) {
      hzDict.level = level; hzDict.query = ""; hzDict.shown = HZ_PAGE; hzRenderDict();
    }));
    pane.appendChild(results);
    hzResults(results);
  }
  hzRenderers.dict = hzRenderDict;

  // ---------- detail sheet ----------
  function hzSheet() { return hzRoot.querySelector(".hz-sheet"); }
  function hzSheetOpen(target, reset) {
    if (reset) hzSheetStack = [];
    hzSheetStack.push(target);
    hzSheetDraw();
    if (!hzSheet().open) hzSheet().showModal();
  }
  function hzSheetBar(sheet) {
    var bar = hzEl("div", "hz-sheet-bar");
    if (hzSheetStack.length > 1) bar.appendChild(hzBtn("td-act", "← " + hzT("hzBack"), function () { hzSheetStack.pop(); hzSheetDraw(); }));
    bar.appendChild(hzBtn("td-act hz-sheet-x", "✕ " + hzT("hzClose"), function () { sheet.close(); }));
    return bar;
  }
  // keep = same page redrawn (a list grew): the scroll stays where it was.
  function hzSheetDraw(keep) {
    var sheet = hzSheet(), target = hzSheetStack[hzSheetStack.length - 1], scroll = sheet.scrollTop;
    sheet.innerHTML = "";
    sheet.appendChild(hzSheetBar(sheet));
    sheet.appendChild(target[0] === "c" ? hzCharBody(hzDb.byChar[target[1]]) : hzWordBody(hzWordOf(target[1])));
    sheet.scrollTop = keep === true ? scroll : 0;
  }
  function hzPartChip(ch, label) {
    var part = hzDb.byChar[ch], chip = hzBtn("hz-part", "", function () { if (part) hzSheetOpen(["c", ch]); });
    chip.disabled = !part;
    chip.appendChild(hzHan("b", "", ch));
    var text = hzEl("span", "hz-part-txt");
    if (label) text.appendChild(hzEl("i", "hz-part-role", label));
    if (part && part.py) text.appendChild(hzEl("span", "hz-part-py hz-py", part.py.split(", ")[0]));
    if (part) text.appendChild(hzEl("span", "", hzMeaning(part)));
    chip.appendChild(text);
    return chip;
  }
  function hzBuiltBlock(entry) {
    var parts = Array.from(entry.parts), block = hzEl("div", "hz-block");
    if (!parts.length && !entry.hint) return block;
    block.appendChild(hzEl("h3", "hz-h", hzT("hzBuilt")));
    if (entry.hint) block.appendChild(hzEl("p", "hz-hint", entry.hint));
    var row = hzEl("div", "hz-parts");
    parts.forEach(function (ch, pos) {
      var label = entry.kind === "p" ? hzT(pos === 0 ? "hzMeaningPart" : "hzSoundPart") : "";
      row.appendChild(hzPartChip(ch, label));
    });
    block.appendChild(row);
    return block;
  }
  // A list that starts short and grows on request; the sheet remembers how far it was opened.
  function hzSheetList(block, key, words, size) {
    var shown = hzSheetMore[key] || size;
    words.slice(0, shown).forEach(function (word) { block.appendChild(hzWordRow(word)); });
    if (words.length > shown) block.appendChild(hzBtn("td-act hz-reveal", hzT("hzMoreCount", words.length - shown), function () {
      hzSheetMore[key] = shown + size * 3;
      hzSheetDraw(true);
    }));
  }
  function hzWordsBlock(entry) {
    var words = hzDb.charWords[entry.ch] || [], bonus = (hzDb.extraByChar && hzDb.extraByChar[entry.ch]) || [], block = hzEl("div", "hz-block");
    if (words.length) {
      block.appendChild(hzEl("h3", "hz-h", hzT("hzWordsWith", entry.ch) + " · " + words.length));
      hzSheetList(block, "w" + entry.ch, words, HZ_SHEET_WORDS);
    }
    if (!bonus.length) return block;
    block.appendChild(hzEl("h3", "hz-h", "✨ " + hzT("hzBonusWith", entry.ch) + " · " + bonus.length));
    if (hzSheetMore["x" + entry.ch]) hzSheetList(block, "x" + entry.ch, bonus, HZ_SHEET_BONUS);
    else block.appendChild(hzBtn("td-act hz-reveal", hzT("hzBonusShow", bonus.length), function () {
      hzSheetMore["x" + entry.ch] = HZ_SHEET_BONUS;
      hzSheetDraw(true);
    }));
    return block;
  }
  function hzCharActions(entry) {
    var row = hzEl("div", "hz-sheet-acts"), mastered = hzBox(entry.ch) >= HZ_KNOWN_BOX;
    var know = hzBtn("st-btn hz-know", mastered ? "✓ " + hzT("hzKnown") : hzT("hzKnowIt"), function () {
      hzSetKnown(entry.ch); hzHud(); hzSheetDraw();
    });
    know.disabled = mastered;
    row.appendChild(know);
    row.appendChild(hzBtn("st-btn", "✍️ " + hzT("hzDrawIt"), function () { hzDrawStart([entry]); }));
    if (hzDb.charWords[entry.ch]) row.appendChild(hzBtn("st-btn", "🧩 " + hzT("hzCombineIt"), function () {
      hzSheet().close(); hzLabStartWith(entry.ch);
    }));
    return row;
  }
  function hzStrokeBox(entry) {
    var wrap = hzEl("div", "hz-strokes"), stage = hzHan("div", "hz-stage", entry.ch), note = hzEl("p", "hz-stroke-note");
    var acts = hzEl("div", "hz-stroke-acts");
    acts.appendChild(hzSayBtn(entry.ch));
    acts.appendChild(hzBtn("td-act", hzT("hzStrokes"), function () { hzStrokePlay(entry.ch, stage, note, false); }));
    acts.appendChild(hzBtn("td-act", hzT("hzTrace"), function () { hzStrokePlay(entry.ch, stage, note, true); }));
    wrap.appendChild(stage);
    wrap.appendChild(acts);
    wrap.appendChild(note);
    return wrap;
  }
  // The player's last drawing of this character, next to the printed one.
  function hzMineBlock(entry) {
    var art = hzArt[entry.ch], block = hzEl("div", "hz-block"), row = hzEl("div", "hz-mine");
    if (!art) return block;
    block.appendChild(hzEl("h3", "hz-h", hzT("hzDrawYours")));
    row.appendChild(hzArtSvg(art[2], "hz-art hz-art-mine"));
    row.appendChild(hzHan("span", "hz-mine-model", entry.ch));
    row.appendChild(hzStars(art[0], "hz-stars"));
    block.appendChild(row);
    return block;
  }
  function hzCharBody(entry) {
    var body = hzEl("div", "hz-sheet-body");
    body.appendChild(hzStrokeBox(entry));
    body.appendChild(hzPeek("p", "hz-big-py", entry.py));
    body.appendChild(hzEl("p", "hz-big-tr", hzMeaning(entry)));
    if (entry.lv > 0) body.appendChild(hzEl("p", "hz-tag", hzLevelName(entry.lv)));
    body.appendChild(hzCharActions(entry));
    body.appendChild(hzMineBlock(entry));
    body.appendChild(hzBuiltBlock(entry));
    body.appendChild(hzWordsBlock(entry));
    return body;
  }
  function hzWordBody(word) {
    var body = hzEl("div", "hz-sheet-body"), head = hzEl("div", "hz-word-head"), block = hzEl("div", "hz-block"), row = hzEl("div", "hz-parts");
    head.appendChild(hzHan("div", "hz-big-w", word.w));
    head.appendChild(hzSayBtn(word.w));
    body.appendChild(head);
    body.appendChild(hzPeek("p", "hz-big-py", word.py));
    body.appendChild(hzEl("p", "hz-big-tr", hzMeaning(word)));
    body.appendChild(hzEl("p", "hz-tag", word.bonus ? "✨ " + hzT("hzBonus") : hzLevelName(word.lv)));
    block.appendChild(hzEl("h3", "hz-h", hzT("hzInWord")));
    word.chars.forEach(function (ch) { row.appendChild(hzPartChip(ch, "")); });
    block.appendChild(row);
    body.appendChild(block);
    return body;
  }
  function hzWriterLoad() {
    if (hzWriterReady) return hzWriterReady;
    hzWriterReady = new Promise(function (resolve, reject) {
      var tag = document.createElement("script");
      tag.src = HZ_WRITER_URL;
      tag.onload = function () { resolve(window.HanziWriter); };
      tag.onerror = function () { hzWriterReady = null; reject(new Error("hanzi-writer failed to load")); };
      document.head.appendChild(tag);
    });
    return hzWriterReady;
  }
  function hzStrokeFail(stage, ch, note) {
    stage.textContent = ch;
    note.textContent = hzT("hzStrokeError");
  }
  function hzStrokePlay(ch, stage, note, trace) {
    var css = getComputedStyle(document.documentElement);
    note.textContent = "";
    hzWriterLoad().then(function (Writer) {
      stage.innerHTML = "";
      var writer = Writer.create(stage, ch, {
        width: HZ_WRITER_SIZE, height: HZ_WRITER_SIZE, padding: 8, showCharacter: false, showOutline: true,
        strokeColor: css.getPropertyValue("--text").trim(), outlineColor: css.getPropertyValue("--border-strong").trim(),
        highlightColor: css.getPropertyValue("--accent").trim(), drawingColor: css.getPropertyValue("--accent").trim(),
        strokeAnimationSpeed: 1.4, delayBetweenStrokes: 180, onLoadCharDataError: function () { hzStrokeFail(stage, ch, note); }
      });
      if (trace) writer.quiz(); else writer.animateCharacter();
    }).catch(function () { hzStrokeFail(stage, ch, note); });
  }
  if (hzRoot) hzSheet().addEventListener("close", function () { hzSheetStack = []; hzSheetMore = {}; });
`;
