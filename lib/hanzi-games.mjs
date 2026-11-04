// =====================================================================
// hanzi-games.mjs: browser code for the Play pane: the games menu, the
// timed pairs game, "build the word", and the shared end-of-game screen.
// =====================================================================
export const HANZI_GAMES_SCRIPT = `
  // ---------- Hanzi tab: games ----------
  var HZ_PAIRS = 6, HZ_BUILD_ROUND = 8, HZ_BUILD_TILES = 8;

  function hzGameCard(icon, title, desc, onClick, disabled) {
    var card = hzBtn("hz-game-card", "", onClick);
    card.disabled = !!disabled;
    card.appendChild(hzEl("span", "hz-game-ico", icon));
    var text = hzEl("span", "hz-game-txt");
    text.appendChild(hzEl("b", "", title));
    text.appendChild(hzEl("span", "", desc));
    card.appendChild(text);
    return card;
  }
  function hzRenderPlay() {
    var pane = hzPane("play"), due = hzDueChars(), best = hzState.best["l" + hzLevel()];
    hzGame = null;
    pane.innerHTML = "";
    pane.appendChild(hzGameCard("🔁", hzT("hzReview"), due.length ? hzT("hzReviewDue", due.length) : hzT("hzReviewNone"), function () { hzQuizStart(hzShuffle(due).slice(0, HZ_ROUND * 2)); }, !due.length));
    pane.appendChild(hzLevelChips(hzLevel(), HZ_LEVELS.slice(0, 7), function (level) { hzState.level = level; hzSave(); hzLab.tray = []; hzRenderPlay(); }));
    pane.appendChild(hzGameCard("❓", hzT("hzQuiz"), hzT("hzQuizDesc"), function () { hzQuizStart(hzPickRound()); }));
    pane.appendChild(hzGameCard("🧩", hzT("hzPairs"), hzT("hzPairsDesc") + (best ? " · " + hzT("hzBest", best) : ""), hzPairsStart));
    pane.appendChild(hzGameCard("🏗️", hzT("hzBuild"), hzT("hzBuildDesc"), hzBuildStart));
  }
  hzRenderers.play = function () { if (!hzGame) hzRenderPlay(); };

  function hzGameEnd(result, replay) {
    var pane = hzGameShell(""), card = hzEl("div", "hz-end");
    hzGame = { over: true };
    card.appendChild(hzEl("p", "hz-end-score", result.time ? hzT("hzTime", result.time) : hzT("hzResult", result.right)));
    if (result.time) card.appendChild(hzEl("p", "hz-end-sub", hzT("hzMistakes", result.mistakes)));
    pane.appendChild(card);
    if (result.missed && result.missed.length) {
      var block = hzEl("div", "hz-block");
      block.appendChild(hzEl("h3", "hz-h", hzT("hzToReview")));
      block.appendChild(hzGrid(result.missed, result.missed.length));
      pane.appendChild(block);
    }
    pane.appendChild(hzBtn("st-btn hz-go", hzT("hzPlayAgain"), replay));
    pane.appendChild(hzBtn("td-act hz-end-menu", hzT("hzMenu"), hzRenderPlay));
    hzStats();
  }

  // ---------- pairs ----------
  function hzPairsPick() {
    var pool = hzLevelChars(), studied = pool.filter(function (entry) { return !!hzState.srs[entry.ch]; }), used = {}, picked = [];
    hzShuffle(studied).concat(pool.slice(0, HZ_PAIRS * 2)).forEach(function (entry) {
      var meaning = hzMeaning(entry);
      if (picked.length >= HZ_PAIRS || used[meaning] || used[entry.ch]) return;
      used[meaning] = used[entry.ch] = true;
      picked.push(entry);
    });
    return picked;
  }
  function hzPairsStart() {
    var entries = hzPairsPick();
    hzGame = { entries: entries, left: entries.length, mistakes: 0, missed: [], started: Date.now(), sel: null };
    var pane = hzGameShell(""), board = hzEl("div", "hz-pairs"), left = hzEl("div", "hz-pair-col"), right = hzEl("div", "hz-pair-col");
    hzShuffle(entries).forEach(function (entry) { left.appendChild(hzPairBtn(entry, true)); });
    hzShuffle(entries).forEach(function (entry) { right.appendChild(hzPairBtn(entry, false)); });
    board.appendChild(left);
    board.appendChild(right);
    pane.appendChild(board);
  }
  function hzPairBtn(entry, isHan) {
    var btn = (isHan ? hzHan : hzEl)("button", isHan ? "hz-pair is-han" : "hz-pair", isHan ? entry.ch : hzMeaning(entry));
    btn.type = "button";
    btn.addEventListener("click", function () { hzPairTap(entry, isHan, btn); });
    return btn;
  }
  function hzPairTap(entry, isHan, btn) {
    var held = hzGame.sel;
    if (isHan) sayLocal(entry.ch);
    if (held && held.isHan === isHan) held.btn.classList.remove("is-sel");
    if (!held || held.isHan === isHan) { hzGame.sel = { entry: entry, isHan: isHan, btn: btn }; btn.classList.add("is-sel"); return; }
    hzGame.sel = null;
    held.btn.classList.remove("is-sel");
    if (held.entry === entry) hzPairHit(entry, btn, held.btn); else hzPairMiss(entry, isHan, held, btn);
  }
  function hzPairHit(entry, btn, heldBtn) {
    btn.classList.add("is-done"); heldBtn.classList.add("is-done");
    btn.disabled = heldBtn.disabled = true;
    if (hzGame.missed.indexOf(entry) < 0) hzGrade(entry.ch, true);
    hzGame.left--;
    if (!hzGame.left) hzPairsEnd();
  }
  function hzPairMiss(entry, isHan, held, btn) {
    var hanEntry = isHan ? entry : held.entry;
    hzGame.mistakes++;
    if (hzGame.missed.indexOf(hanEntry) < 0) { hzGame.missed.push(hanEntry); hzGrade(hanEntry.ch, false); }
    btn.classList.add("is-wrong"); held.btn.classList.add("is-wrong");
    setTimeout(function () { btn.classList.remove("is-wrong"); held.btn.classList.remove("is-wrong"); }, 400);
  }
  function hzPairsEnd() {
    var seconds = Math.max(1, Math.round((Date.now() - hzGame.started) / 1000)), key = "l" + hzLevel();
    if (!hzGame.mistakes && (!hzState.best[key] || seconds < hzState.best[key])) hzState.best[key] = seconds;
    hzSave();
    hzGameEnd({ time: seconds, mistakes: hzGame.mistakes, missed: hzGame.missed }, hzPairsStart);
  }

  // ---------- build the word ----------
  function hzBuildPick() {
    var level = hzLevel(), pool = hzDb.words.filter(function (word) { return word.lv <= level && word.chars.length <= 4; });
    var due = pool.filter(function (word) { return hzIsDue(word.w); });
    var fresh = pool.filter(function (word) { return !hzState.srs[word.w]; });
    return hzShuffle(due).concat(hzShuffle(fresh)).slice(0, HZ_BUILD_ROUND);
  }
  function hzBuildStart() {
    var list = hzBuildPick();
    hzGame = { list: list, pos: 0, right: 0, missed: [], picked: [], tiles: [], slip: false };
    hzBuildNext();
  }
  function hzBuildNext() {
    if (hzGame.pos >= hzGame.list.length) { hzGameEnd({ right: hzGame.right, missed: hzBuildMissedChars() }, hzBuildStart); return; }
    var word = hzGame.list[hzGame.pos], extra = hzRandomPieces(HZ_BUILD_TILES - word.chars.length, word.chars);
    hzGame.tiles = hzShuffle(word.chars.concat(extra)).map(function (ch, idx) { return { ch: ch, id: idx, used: false }; });
    hzGame.picked = [];
    hzGame.slip = false;
    hzBuildDraw();
  }
  function hzBuildMissedChars() {
    var chars = [];
    hzGame.missed.forEach(function (word) { chars = chars.concat(word.chars); });
    return hzUnique(chars).map(function (ch) { return hzDb.byChar[ch]; }).filter(Boolean);
  }
  function hzBuildSlots(word) {
    var bench = hzEl("div", "hz-bench");
    word.chars.forEach(function (_ch, pos) {
      var tile = hzGame.picked[pos], slot = hzBtn("hz-slot" + (tile ? " is-full" : ""), tile ? tile.ch : "", function () { hzBuildUndo(pos); });
      slot.lang = "zh-CN";
      slot.disabled = !tile;
      bench.appendChild(slot);
    });
    return bench;
  }
  function hzBuildDraw() {
    var word = hzGame.list[hzGame.pos], pane = hzGameShell((hzGame.pos + 1) + " / " + hzGame.list.length), card = hzEl("div", "hz-q-card"), tray = hzEl("div", "hz-tray");
    hzProgress(pane, hzGame.pos, hzGame.list.length);
    card.appendChild(hzEl("p", "hz-q-tag", hzT("hzBuildAsk")));
    card.appendChild(hzEl("p", "hz-q-tr", hzMeaning(word)));
    if (hzGame.slip) card.appendChild(hzEl("p", "hz-q-py", word.py));
    pane.appendChild(card);
    pane.appendChild(hzBuildSlots(word));
    hzGame.tiles.forEach(function (tile) {
      var piece = hzHan("button", "hz-piece hz-piece-ch", tile.ch);
      piece.type = "button";
      piece.disabled = tile.used;
      piece.addEventListener("click", function () { hzBuildTap(tile, word); });
      tray.appendChild(piece);
    });
    pane.appendChild(tray);
  }
  function hzBuildUndo(pos) {
    var removed = hzGame.picked.splice(pos, 1)[0];
    if (removed) removed.used = false;
    hzBuildDraw();
  }
  function hzBuildTap(tile, word) {
    tile.used = true;
    hzGame.picked.push(tile);
    if (hzGame.picked.length < word.chars.length) { hzBuildDraw(); return; }
    var attempt = hzGame.picked.map(function (item) { return item.ch; }).join("");
    if (attempt === word.w) hzBuildRight(word); else hzBuildWrong();
  }
  function hzBuildRight(word) {
    if (!hzGame.slip) hzGame.right++; else hzGame.missed.push(word);
    hzGrade(word.w, !hzGame.slip);
    hzState.words[word.w] = 1;
    hzSave();
    sayLocal(word.w);
    hzBuildDraw();
    var pane = hzPane("play"), done = hzEl("div", "hz-q-reveal is-right");
    done.appendChild(hzHan("p", "hz-q-han-sm", word.w));
    done.appendChild(hzEl("p", "hz-q-py", word.py));
    pane.appendChild(done);
    q(".hz-piece, .hz-slot", pane).forEach(function (btn) { btn.disabled = true; });
    pane.appendChild(hzBtn("st-btn hz-go", hzT("hzNext"), function () { hzGame.pos++; hzBuildNext(); }));
  }
  function hzBuildWrong() {
    hzGame.slip = true;
    hzGame.picked.forEach(function (item) { item.used = false; });
    hzGame.picked = [];
    hzBuildDraw();
    var bench = hzPane("play").querySelector(".hz-bench");
    bench.classList.add("is-shake");
    setTimeout(function () { bench.classList.remove("is-shake"); }, 400);
  }
`;
