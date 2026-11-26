// =====================================================================
// hanzi-lab.mjs: browser code for the combine lab. Each board is a tray
// of pieces and a list of clues: drag pieces onto the bench to build the
// answer of each clue. Two games share the board: characters into words,
// and components into characters. Anything else the tray can build is a
// bonus (other HSK words plus the CC-CEDICT words, loaded on the side).
// =====================================================================
export const HANZI_LAB_SCRIPT = `
  // ---------- Hanzi tab: combine lab ----------
  var HZ_BENCH_MAX = 4, HZ_TARGETS = 5, HZ_TARGETS_MAX = 6, HZ_TRAY_SIZE = 10, HZ_GROW_NEW = 2, HZ_SEED_POOL = 500;
  var HZ_MISS_MS = 1100, HZ_WIN_MS = 620, HZ_COLLECTION_SHOWN = 24, HZ_COLLECTION_PAGE = 60, HZ_BONUS_SHOWN = 40;
  // A cleared tray is worth about one quiz lesson (some 50 XP).
  var HZ_XP_TARGET = 5, HZ_XP_HINTED = 2, HZ_XP_BONUS = 3, HZ_XP_AGAIN = 1, HZ_XP_BOARD = 8, HZ_XP_PERFECT = 5, HZ_COMBO_STEP = 1, HZ_COMBO_CAP = 3, HZ_STAR_HINTS = 2;
  var hzLab = null, hzLabTimer = null, hzLabSeed = "", hzLabShown = HZ_COLLECTION_SHOWN;

  // Two games on the same board: characters into words (w), components into characters (c).
  var hzLabKits = {
    w: {
      sheet: "w", ordered: true,
      pool: function (level) { return hzDb.words.filter(function (word) { return word.lv <= level && word.chars.length <= HZ_BENCH_MAX; }); },
      id: function (word) { return word.w; },
      bits: function (word) { return word.chars; },
      owned: function (id) { return !!hzState.words[id]; },
      own: function (id) { hzState.words[id] = 1; },
      find: function (bench) { var word = hzWordOf(bench.join("")); return word ? [word] : []; },
      seeded: function (piece) { return (hzDb.charWords[piece] || []).filter(function (word) { return word.chars.length <= HZ_BENCH_MAX; }); }
    },
    c: {
      sheet: "c", ordered: false,
      pool: function (level) { return hzDb.chars.filter(function (entry) { return entry.lv <= level && entry.forge; }); },
      id: function (entry) { return entry.ch; },
      bits: function (entry) { return entry.bits; },
      owned: function (id) { return !!hzState.forged[id]; },
      own: function (id) { hzState.forged[id] = 1; },
      find: function (bench) { return hzDb.byParts[hzPartsKey(bench)] || []; },
      seeded: function () { return []; }
    }
  };
  function hzLabMode() { return hzState.labMode === "c" ? "c" : "w"; }
  function hzLabKit() { return hzLabKits[hzLab.mode]; }
  function hzLabFits(bits, tray) { return bits.every(function (bit) { return tray.indexOf(bit) >= 0; }); }
  // Is the bench a part of these pieces, with at least one still missing?
  function hzLabPartOf(bench, bits) {
    var left = bits.slice();
    return bench.length < bits.length && bench.every(function (bit) {
      var pos = left.indexOf(bit);
      if (pos >= 0) left.splice(pos, 1);
      return pos >= 0;
    });
  }
  function hzLabOrders(list) {
    if (list.length < 2) return [list];
    var out = [];
    list.forEach(function (item, pos) {
      hzLabOrders(list.slice(0, pos).concat(list.slice(pos + 1))).forEach(function (rest) { out.push([item].concat(rest)); });
    });
    return out;
  }

  // ---------- dealing a board ----------
  // Every answer the tray can build, whatever its level.
  function hzLabAnswers(mode, tray) {
    var seen = {}, out = [];
    function take(item, id, bits) {
      if (seen[id] || bits.length < 2 || bits.length > HZ_BENCH_MAX || !hzLabFits(bits, tray)) return;
      seen[id] = true;
      out.push(item);
    }
    if (mode === "c") {
      hzDb.chars.forEach(function (entry) { if (entry.forge && entry.lv < HZ_OTHER) take(entry, entry.ch, entry.bits); });
      return out;
    }
    tray.forEach(function (ch) {
      (hzDb.charWords[ch] || []).forEach(function (word) { take(word, word.w, word.chars); });
      ((hzDb.extraByChar && hzDb.extraByChar[ch]) || []).forEach(function (word) { take(word, word.w, word.chars); });
    });
    return out;
  }
  // Two clues with the same wording could not be told apart.
  function hzLabSameClue(chosen, item) {
    return chosen.some(function (other) { return hzMeaning(other) === hzMeaning(item); });
  }
  // Grows the tray one answer at a time: first the ones that reuse a piece, so
  // few pieces hide several answers, then anything that still fits.
  function hzLabGrow(kit, chosen, tray, candidates) {
    [1, 0].forEach(function (shared) {
      candidates.forEach(function (item) {
        if (chosen.length >= HZ_TARGETS || chosen.indexOf(item) >= 0 || hzLabSameClue(chosen, item)) return;
        var bits = hzUnique(kit.bits(item)), added = bits.filter(function (bit) { return tray.indexOf(bit) < 0; });
        if (bits.length - added.length < shared || added.length > HZ_GROW_NEW || tray.length + added.length > HZ_TRAY_SIZE) return;
        chosen.push(item);
        added.forEach(function (bit) { tray.push(bit); });
      });
    });
  }
  function hzLabPad(kit, chosen, tray, candidates) {
    candidates.forEach(function (item) {
      if (chosen.indexOf(item) >= 0) return;
      kit.bits(item).forEach(function (bit) { if (tray.length < HZ_TRAY_SIZE && tray.indexOf(bit) < 0) tray.push(bit); });
    });
  }
  function hzLabPool(board) {
    var targets = board.targets.map(function (target) { return target.item; });
    board.pool = hzLabAnswers(board.mode, board.tray).filter(function (item) { return targets.indexOf(item) < 0; });
    board.bonus.forEach(function (item) { if (board.pool.indexOf(item) < 0) board.pool.push(item); });
  }
  function hzLabNew(seedPiece) {
    var mode = hzLabMode(), kit = hzLabKits[mode], level = hzLevel(), pool = kit.pool(level);
    var open = pool.filter(function (item) { return !kit.owned(kit.id(item)); });
    var source = open.length >= HZ_TARGETS ? open : pool;
    var fresh = source.filter(function (item) { return item.lv === level; });
    if (fresh.length < HZ_TARGETS) fresh = source;
    var seeds = seedPiece ? kit.seeded(seedPiece) : [], candidates = hzShuffle(fresh).slice(0, HZ_SEED_POOL);
    var seedsInLevel = seeds.filter(function (item) { return item.lv <= level; });
    if (seedsInLevel.length) seeds = seedsInLevel;
    var first = hzPick(seeds.length ? seeds : fresh), chosen = [first], tray = hzUnique(kit.bits(first));
    hzLabGrow(kit, chosen, tray, candidates);
    hzLabPad(kit, chosen, tray, candidates);
    // Other level answers that happen to fit join the clues, fresh ones first.
    var fits = hzLabAnswers(mode, tray).filter(function (item) { return !item.bonus && item.lv <= level && chosen.indexOf(item) < 0; });
    fits.sort(function (left, right) { return kit.owned(kit.id(left)) - kit.owned(kit.id(right)); });
    fits.forEach(function (item) { if (chosen.length < HZ_TARGETS_MAX && !hzLabSameClue(chosen, item)) chosen.push(item); });
    var board = {
      mode: mode, level: level, tray: hzShuffle(tray), bench: [], bonus: [], pool: [], combo: 0, misses: 0, hints: 0, xp: 0,
      msg: "", kind: "", focus: "", glow: "", last: null, flash: null, done: false, replay: open.length < HZ_TARGETS,
      targets: hzShuffle(chosen).map(function (item) { return { id: kit.id(item), item: item, bits: kit.bits(item), found: false, shown: 0, hinted: false }; })
    };
    hzLabPool(board);
    return board;
  }
  // The bonus words arrive after the first board: its bonus list grows then.
  function hzLabExtraReady() {
    if (!hzLab || hzLab.mode !== "w") return;
    hzLabPool(hzLab);
    if (hzState.view === "lab" && !hzDragS) hzRenderLab();
  }
  function hzLabStartWith(ch) {
    hzState.labMode = "w";
    hzLabSeed = ch;
    hzLab = null;
    hzGo("lab");
  }

  // ---------- judging the bench ----------
  function hzLabHit(bench) {
    var board = hzLab, kit = hzLabKit(), found = kit.find(bench);
    if (!found.length) return null;
    var target = board.targets.filter(function (item) { return !item.found && found.indexOf(item.item) >= 0; })[0];
    if (target) return { target: target, item: target.item };
    var used = board.bonus.concat(board.targets.map(function (item) { return item.item; }));
    var unused = found.filter(function (item) { return used.indexOf(item) < 0; });
    var pick = unused.filter(function (item) { return !kit.owned(kit.id(item)); })[0] || unused[0];
    return pick ? { item: pick } : { item: found[0], again: true };
  }
  function hzLabGrowing(bench) {
    return hzLab.targets.some(function (target) { return !target.found && hzLabPartOf(bench, target.bits); });
  }
  function hzLabNear(bench) {
    var kit = hzLabKit();
    if (kit.ordered && hzLabOrders(bench).some(function (order) { return kit.find(order).length > 0; })) return "order";
    return hzLabGrowing(bench) ? "go" : "";
  }
  function hzLabSay(text, kind) {
    hzLab.msg = text;
    hzLab.kind = kind;
  }
  // A hit scores at once; a miss waits a moment, so a bench that is still being
  // arranged is not counted against the player.
  function hzLabCheck() {
    var board = hzLab, bench = board.bench;
    clearTimeout(hzLabTimer);
    hzLabSay("", "");
    if (bench.length < 2) return;
    var hit = hzLabHit(bench);
    if (hit) { hzLabScore(hit); return; }
    var near = hzLabNear(bench);
    if (near === "order") hzLabSay(hzT("hzLabOrder"), "warn");
    else if (near === "go") hzLabSay(hzT("hzKeepGoing"), "go");
    else hzLabTimer = setTimeout(hzLabMiss, HZ_MISS_MS);
  }
  function hzLabMiss() {
    var board = hzLab;
    if (!board || board.bench.length < 2 || hzState.view !== "lab") return;
    if (hzDragS) { hzLabTimer = setTimeout(hzLabMiss, HZ_MISS_MS / 2); return; }
    board.misses++;
    board.combo = 0;
    hzLabSay(hzT(board.mode === "c" ? "hzNopeChar" : "hzNope", board.bench.join(board.mode === "c" ? " + " : "")), "no");
    board.shake = true;
    hzRenderLab();
    board.shake = false;
    hzBuzz(30);
  }
  // Stars follow the hints only: trying combinations is the point of the lab,
  // so a miss costs the combo and the perfect bonus, never a star.
  function hzLabComplete(board) {
    board.perfect = !board.hints && !board.misses;
    board.done = true;
    board.stars = !board.hints ? 3 : board.hints <= HZ_STAR_HINTS ? 2 : 1;
    board.reward = HZ_XP_BOARD + (board.perfect ? HZ_XP_PERFECT : 0);
    board.xp += board.reward;
    hzState.boards = (hzState.boards || 0) + 1;
  }
  function hzLabLine(hit, xp) {
    return [hit.item.w || hit.item.ch, hzMeaning(hit.item), "+" + xp + " XP"].join(" · ");
  }
  function hzLabScore(hit) {
    var board = hzLab, kit = hzLabKit(), target = hit.target, id = kit.id(hit.item), isNew = !kit.owned(id), xp = HZ_XP_AGAIN;
    // A bonus on the way to a longer clue stays on the bench: "星期" towards "星期天".
    var keep = !target && hzLabGrowing(board.bench);
    if (hit.again) {
      hzLabSay(hzT("hzFoundAgain"), "go");
      if (!keep) hzLabFlash(board, "again");
      return;
    }
    board.combo++;
    if (target) {
      target.found = true;
      xp = target.hinted ? HZ_XP_HINTED : HZ_XP_TARGET + Math.min(board.combo - 1, HZ_COMBO_CAP) * HZ_COMBO_STEP;
      hzSrs(id, !target.hinted);
    } else {
      board.bonus.push(hit.item);
      if (board.pool.indexOf(hit.item) < 0) board.pool.push(hit.item);
      if (isNew) xp = HZ_XP_BONUS;
    }
    kit.own(id);
    board.xp += xp;
    board.focus = "";
    board.glow = "";
    board.last = { id: id, item: hit.item, xp: xp, target: !!target, isNew: isNew };
    if (keep) hzLabSay((target ? "✓ " : "✨ ") + hzLabLine(hit, xp), "win");
    else hzLabFlash(board, "win");
    var cleared = !board.done && board.targets.every(function (item) { return item.found; });
    if (cleared) hzLabComplete(board);
    hzSave();
    hzAddXp(xp + (cleared ? board.reward : 0));
    sayLocal(id);
    hzBuzz(18);
  }
  // The pieces glow on the bench for a moment before it empties.
  function hzLabFlash(board, kind) {
    board.flash = { bits: board.bench.slice(), kind: kind };
    board.bench = [];
    hzLabTimer = setTimeout(function () {
      board.flash = null;
      if (hzLab === board && hzState.view === "lab" && !hzDragS) hzRenderLab();
    }, HZ_WIN_MS);
  }

  // ---------- moves ----------
  function hzLabTouch() {
    hzLab.flash = null;
    hzLab.last = null;
  }
  function hzLabAdd(piece, source) {
    var board = hzLab, from = source.getBoundingClientRect();
    if (board.bench.length >= HZ_BENCH_MAX && !board.flash) {
      hzLabSay(hzT("hzLabFull"), "warn");
      hzRenderLab();
      return;
    }
    hzLabTouch();
    board.bench.push(piece);
    hzLabCheck();
    hzRenderLab();
    var bits = q(".hz-bit", hzPane("lab"));
    hzFlyFrom(bits[bits.length - 1], from);
  }
  function hzLabRemove(index) {
    hzLabTouch();
    hzLab.bench.splice(index, 1);
    hzLabCheck();
    hzRenderLab();
  }
  // from is the bench position for a bench piece, the piece itself for a tray one.
  function hzLabDrop(source, from, index) {
    var bench = hzLab.bench;
    if (source === "bench") {
      var piece = bench.splice(from, 1)[0];
      if (index >= 0) bench.splice(index, 0, piece);
      hzLabTouch();
    } else if (index >= 0 && bench.length < HZ_BENCH_MAX) {
      hzLabTouch();
      bench.splice(index, 0, from);
    }
    hzLabCheck();
    hzRenderLab();
  }
  function hzLabClear() {
    hzLabTouch();
    hzLab.bench = [];
    hzLabCheck();
    hzRenderLab();
  }
  function hzLabSkip() {
    clearTimeout(hzLabTimer);
    hzLab = null;
    hzRenderLab();
  }
  function hzLabHintable() {
    return hzLab.targets.filter(function (target) { return !target.found && target.shown < target.bits.length - 1; });
  }
  // Shows one more piece of a clue (never the last one). Costs the combo and the full XP.
  function hzLabHint(target) {
    var board = hzLab, open = hzLabHintable();
    var pick = target || open.sort(function (left, right) { return left.shown - right.shown; })[0];
    if (!pick || open.indexOf(pick) < 0) return;
    pick.shown++;
    pick.hinted = true;
    board.hints++;
    board.combo = 0;
    board.glow = pick.bits[pick.shown - 1];
    board.focus = pick.id;
    hzRenderLab();
  }
  // "女 mulher + 子 filho": how the answer is put together, a ready-made mnemonic.
  function hzLabRecipe(item) {
    return hzLabKit().bits(item).map(function (bit) {
      var entry = hzDb.byChar[bit];
      return entry ? bit + " " + hzGloss(entry) : bit;
    }).join(" + ");
  }
  function hzLabDrawList(items) {
    var chars = [];
    items.forEach(function (item) { chars = chars.concat(item.chars || [item.ch]); });
    return hzUnique(chars).map(function (ch) { return hzDb.byChar[ch]; }).filter(Boolean);
  }

  // ---------- drawing the board ----------
  function hzLabZone() { return hzPane("lab").querySelector(".hz-bench"); }
  function hzLabArea() { return hzPane("lab").querySelector(".hz-forge"); }
  function hzLabTail() { return hzLabZone().querySelector(".hz-slot.is-empty"); }
  function hzLabPiece(piece, cls) {
    var entry = hzDb.byChar[piece], node = hzEl("button", cls);
    node.type = "button";
    node.appendChild(hzHan("span", "hz-piece-ch", piece));
    if (hzLab.mode === "c") node.appendChild(hzEl("span", "hz-piece-sub", entry ? hzGloss(entry) : ""));
    else node.appendChild(hzEl("span", "hz-piece-sub hz-py", entry ? entry.py.split(", ")[0] : ""));
    return node;
  }
  function hzLabBar() {
    var bar = hzEl("div", "hz-lab-bar"), seg = hzEl("div", "hz-seg");
    seg.setAttribute("role", "group");
    seg.setAttribute("aria-label", hzT("hzLabModeAria"));
    [["w", "词", "hzLabWords"], ["c", "字", "hzLabChars"]].forEach(function (mode) {
      var btn = hzBtn("hz-seg-btn", "", function () { hzState.labMode = mode[0]; hzSave(); hzRenderLab(); });
      btn.setAttribute("aria-pressed", String(hzLabMode() === mode[0]));
      btn.appendChild(hzHan("b", "", mode[1]));
      btn.appendChild(hzEl("span", "", hzT(mode[2])));
      seg.appendChild(btn);
    });
    bar.appendChild(seg);
    bar.appendChild(hzLevelSelect(hzRenderLab));
    return bar;
  }
  function hzLabStatus() {
    var board = hzLab, row = hzEl("div", "hz-lab-status"), dots = hzEl("span", "hz-dots");
    var found = board.targets.filter(function (target) { return target.found; }).length;
    board.targets.forEach(function (target) { dots.appendChild(hzEl("i", target.found ? "is-on" : "")); });
    row.appendChild(dots);
    row.appendChild(hzEl("span", "hz-lab-count", found + "/" + board.targets.length));
    if (board.combo > 1) row.appendChild(hzEl("span", "hz-combo", "🔥 ×" + board.combo));
    var bonus = hzEl("span", "hz-lab-bonus" + (board.bonus.length ? " is-on" : ""), "✨ " + board.bonus.length + "/" + board.pool.length);
    bonus.title = hzT("hzBonus");
    row.appendChild(bonus);
    return row;
  }
  function hzLabSlots(target) {
    var slots = hzHan("span", "hz-clue-slots");
    if (target.found && hzLab.mode === "c") { slots.appendChild(hzEl("i", "is-full", target.id)); return slots; }
    target.bits.forEach(function (bit, pos) {
      var open = target.found || pos < target.shown;
      slots.appendChild(hzEl("i", open ? "is-full" : "", open ? bit : ""));
    });
    return slots;
  }
  function hzLabClue(target) {
    var board = hzLab, focused = board.focus === target.id && !target.found, fresh = board.flash && board.last && board.last.id === target.id;
    var card = hzEl("div", "hz-clue" + (target.found ? " is-found" : "") + (focused ? " is-focus" : "") + (fresh ? " is-new" : ""));
    var main = hzBtn("hz-clue-main", "", function () {
      if (target.found) { hzSheetOpen([hzLabKit().sheet, target.id], true); return; }
      board.focus = focused ? "" : target.id;
      hzRenderLab();
    });
    var text = hzEl("span", "hz-clue-txt");
    text.appendChild(hzEl("span", "hz-clue-tr", hzMeaning(target.item)));
    if (target.found) text.appendChild(hzEl("span", "hz-clue-py hz-py", target.item.py));
    main.appendChild(hzLabSlots(target));
    main.appendChild(text);
    card.appendChild(main);
    if (!focused) return card;
    var acts = hzEl("div", "hz-clue-acts"), hint = hzBtn("td-act", "💡 " + hzT("hzLabReveal"), function () { hzLabHint(target); });
    hint.disabled = target.shown >= target.bits.length - 1;
    if (canSpeak) acts.appendChild(hzBtn("td-act", "🔊 " + hzT("hzListen"), function () { sayLocal(target.id); }));
    acts.appendChild(hint);
    card.appendChild(acts);
    return card;
  }
  function hzLabClues() {
    var grid = hzEl("div", "hz-clues");
    hzLab.targets.forEach(function (target) { grid.appendChild(hzLabClue(target)); });
    return grid;
  }
  function hzLabChip(item) {
    var kit = hzLabKit(), id = kit.id(item), chip = hzHan("button", "hz-chip", id);
    chip.type = "button";
    chip.addEventListener("click", function () { hzSheetOpen([kit.sheet, id], true); });
    return chip;
  }
  function hzStars(count, cls) {
    var row = hzEl("p", cls);
    for (var pos = 0; pos < 3; pos++) row.appendChild(hzEl("span", pos < count ? "is-on" : "", "★"));
    return row;
  }
  function hzLabDoneCard() {
    var board = hzLab, card = hzEl("div", "hz-done"), list = hzEl("div", "hz-collection"), acts = hzEl("div", "hz-done-acts");
    card.appendChild(hzStars(board.stars, "hz-stars"));
    card.appendChild(hzEl("p", "hz-done-title", hzT(board.perfect ? "hzLabPerfect" : "hzLabDone")));
    card.appendChild(hzEl("p", "hz-done-sub", "+" + board.xp + " XP"));
    board.targets.forEach(function (target) { list.appendChild(hzLabChip(target.item)); });
    card.appendChild(list);
    acts.appendChild(hzBtn("st-btn hz-go", hzT("hzLabNext") + " →", hzLabSkip));
    acts.appendChild(hzBtn("td-act", "✍️ " + hzT("hzLabDrawAll"), function () {
      hzDrawStart(hzLabDrawList(board.targets.map(function (target) { return target.item; })));
    }));
    card.appendChild(acts);
    if (!board.cheered) { board.cheered = true; hzConfetti(card); }
    return card;
  }
  function hzLabResult() {
    var board = hzLab, last = board.last, card = hzEl("div", "hz-result" + (last.target ? "" : " is-bonus")), acts = hzEl("div", "hz-result-acts");
    var main = hzBtn("hz-result-main", "", function () { hzSheetOpen([hzLabKit().sheet, last.id], true); }), info = hzEl("span", "hz-result-info");
    var label = last.target ? "✓ " + hzT("hzFound") : "✨ " + hzT(last.isNew ? "hzBonusFound" : "hzFoundAgain");
    main.appendChild(hzHan("span", "hz-result-w", last.id));
    info.appendChild(hzEl("span", "hz-result-tag", label + " · +" + last.xp + " XP"));
    info.appendChild(hzEl("span", "hz-result-py hz-py", last.item.py));
    info.appendChild(hzEl("span", "hz-result-tr", hzMeaning(last.item)));
    info.appendChild(hzHan("span", "hz-result-how", hzLabRecipe(last.item)));
    main.appendChild(info);
    card.appendChild(main);
    acts.appendChild(hzSayBtn(last.id));
    acts.appendChild(hzBtn("td-act", "✍️ " + hzT("hzDrawIt"), function () { hzDrawStart(hzLabDrawList([last.item])); }));
    card.appendChild(acts);
    return card;
  }
  function hzLabBenchBit(piece, index) {
    var bit = hzLabPiece(piece, "hz-piece hz-bit");
    if (hzLab.flash) return bit;
    bit.setAttribute("aria-label", piece + ": " + hzT("hzLabTakeOut"));
    bit.addEventListener("click", function () { if (!hzDragJustEnded()) hzLabRemove(index); });
    hzDragBind(bit, {
      sortable: true, index: index, zone: hzLabZone, area: hzLabArea, items: ".hz-bit", tail: hzLabTail,
      onDrop: function (to) { hzLabDrop("bench", index, to); }, onCancel: hzRenderLab
    });
    return bit;
  }
  function hzLabForge() {
    var board = hzLab, bits = board.flash ? board.flash.bits : board.bench, showResult = !bits.length && !!board.last;
    var forge = hzEl("div", "hz-forge" + (board.flash ? " is-" + board.flash.kind : "") + (board.shake ? " is-shake" : "") + (board.kind ? " is-" + board.kind : ""));
    var bench = hzEl("div", "hz-bench");
    bits.forEach(function (piece, index) { bench.appendChild(hzLabBenchBit(piece, index)); });
    if (!board.flash && !showResult && bits.length < HZ_BENCH_MAX) {
      bench.appendChild(hzEl("span", "hz-slot is-empty", bits.length ? "+" : ""));
      if (!bits.length) bench.appendChild(hzEl("span", "hz-slot is-empty"));
    }
    if (showResult) forge.appendChild(hzLabResult());
    forge.appendChild(bench);
    if (!bits.length && !showResult) forge.appendChild(hzEl("p", "hz-forge-tip", hzT("hzLabDrop")));
    return forge;
  }
  function hzLabTray() {
    var board = hzLab, tray = hzEl("div", "hz-tray hz-tray-lab");
    board.tray.forEach(function (piece) {
      var cls = "hz-piece" + (piece === board.glow ? " is-hint" : "") + (board.bench.indexOf(piece) >= 0 ? " is-used" : "");
      var node = hzLabPiece(piece, cls);
      node.addEventListener("click", function () { if (!hzDragJustEnded()) hzLabAdd(piece, node); });
      hzDragBind(node, {
        zone: hzLabZone, area: hzLabArea, items: ".hz-bit", tail: hzLabTail,
        full: function () { return hzLab.bench.length >= HZ_BENCH_MAX; },
        onDrop: function (to) { hzLabDrop("tray", piece, to); }, onCancel: hzRenderLab
      });
      tray.appendChild(node);
    });
    return tray;
  }
  function hzLabTools() {
    var board = hzLab, tools = hzEl("div", "hz-tools");
    tools.appendChild(hzBtn("td-act", "🔀 " + hzT("hzShuffle"), function () { board.tray = hzShuffle(board.tray); hzRenderLab(); }));
    if (!board.done) {
      var hint = hzBtn("td-act", "💡 " + hzT("hzHint"), function () { hzLabHint(null); });
      hint.disabled = !hzLabHintable().length;
      tools.appendChild(hint);
    }
    if (board.bench.length) tools.appendChild(hzBtn("td-act", "✕ " + hzT("hzClear"), hzLabClear));
    tools.appendChild(hzBtn("td-act", "⏭ " + hzT(board.done ? "hzLabNext" : "hzLabSkip"), hzLabSkip));
    return tools;
  }
  // Bonus answers left on the tray, shown once the clues are done: level ones first.
  function hzLabMissed() {
    var board = hzLab, kit = hzLabKit(), box = hzEl("div", "hz-missed");
    var left = board.pool.filter(function (item) { return board.bonus.indexOf(item) < 0; });
    left.sort(function (a, b) { return (!!a.bonus - !!b.bonus) || a.lv - b.lv; });
    if (board.mode === "c") { box.appendChild(hzGrid(left, HZ_BONUS_SHOWN)); return box; }
    left.slice(0, HZ_BONUS_SHOWN).forEach(function (word) { box.appendChild(hzWordRow(word)); });
    if (left.length > HZ_BONUS_SHOWN) box.appendChild(hzEl("p", "hz-count", "+" + (left.length - HZ_BONUS_SHOWN)));
    return box;
  }
  function hzLabBonus() {
    var board = hzLab, box = hzEl("div", "hz-block"), list = hzEl("div", "hz-collection"), left = board.pool.length - board.bonus.length;
    if (!board.pool.length) return box;
    box.appendChild(hzEl("h3", "hz-h", "✨ " + hzT("hzBonus") + " · " + board.bonus.length + "/" + board.pool.length));
    if (!board.bonus.length && !board.done) box.appendChild(hzEl("p", "hz-hint", hzT(board.mode === "c" ? "hzBonusTipChar" : "hzBonusTip")));
    board.bonus.forEach(function (item) { list.appendChild(hzLabChip(item)); });
    box.appendChild(list);
    if (!board.done || left <= 0) return box;
    if (board.reveal) box.appendChild(hzLabMissed());
    else box.appendChild(hzBtn("td-act hz-reveal", hzT("hzBonusReveal", left), function () { board.reveal = true; hzRenderLab(); }));
    return box;
  }
  function hzLabCollection() {
    var isChar = hzLab.mode === "c", kit = hzLabKit(), keys = Object.keys(isChar ? hzState.forged : hzState.words).reverse();
    var box = hzEl("div", "hz-block"), list = hzEl("div", "hz-collection"), level = hzLevel();
    var all = kit.pool(level).filter(function (item) { return item.lv === level; });
    var owned = all.filter(function (item) { return kit.owned(kit.id(item)); }).length;
    box.appendChild(hzEl("h3", "hz-h", hzT(isChar ? "hzForgedList" : "hzCollection") + " · " + keys.length));
    box.appendChild(hzMeter(hzLevelName(level), owned, all.length));
    if (!keys.length) return box;
    list.className += " hz-collection-gap";
    keys.slice(0, hzLabShown).forEach(function (key) {
      var chip = hzHan("button", "hz-chip", key);
      chip.type = "button";
      chip.addEventListener("click", function () { hzSheetOpen([kit.sheet, key], true); });
      list.appendChild(chip);
    });
    box.appendChild(list);
    if (keys.length > hzLabShown) box.appendChild(hzBtn("td-act hz-reveal", hzT("hzMore"), function () { hzLabShown += HZ_COLLECTION_PAGE; hzRenderLab(); }));
    return box;
  }
  function hzRenderLab() {
    var pane = hzPane("lab");
    if (!hzLab || hzLab.mode !== hzLabMode() || hzLab.level !== hzLevel()) {
      clearTimeout(hzLabTimer);
      hzLab = hzLabNew(hzLabSeed);
      hzLabSeed = "";
    }
    var board = hzLab, message = hzEl("p", "hz-msg" + (board.kind ? " is-" + board.kind : ""), board.msg);
    message.setAttribute("role", "status");
    pane.innerHTML = "";
    pane.appendChild(hzLabBar());
    if (!hzState.boards) pane.appendChild(hzEl("p", "bc-intro hz-lab-intro", hzT(board.mode === "c" ? "hzLabIntroChar" : "hzLabIntro")));
    if (board.replay && !board.done) pane.appendChild(hzEl("p", "hz-hint", hzT("hzLevelDone")));
    pane.appendChild(hzLabStatus());
    pane.appendChild(board.done ? hzLabDoneCard() : hzLabClues());
    pane.appendChild(hzLabForge());
    pane.appendChild(message);
    pane.appendChild(hzLabTray());
    pane.appendChild(hzLabTools());
    pane.appendChild(hzLabBonus());
    pane.appendChild(hzLabCollection());
  }
  hzRenderers.lab = hzRenderLab;
`;
