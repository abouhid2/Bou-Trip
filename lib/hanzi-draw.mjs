// =====================================================================
// hanzi-draw.mjs: browser code for the Draw pane. A character is traced
// once over its outline and from then on drawn from memory, stroke by
// stroke (Hanzi Writer checks each one). The player's own strokes are
// kept on the device and shown in a gallery, so progress is visible.
// =====================================================================
export const HANZI_DRAW_SCRIPT = `
  // ---------- Hanzi tab: drawing from memory ----------
  var HZ_ART_KEY = "boutrip-hanzi-art", HZ_DRAW_PREFIX = "d:", HZ_DRAW_ROUND = 6, HZ_DRAW_SIZE = 280, HZ_DRAW_MIN = 200;
  var HZ_ART_STEP = 34, HZ_ART_PAGE = 48, HZ_ART_MAX = 1500, HZ_DRAW_SLIPS = 2, HZ_DRAW_NEXT_MS = 700, HZ_DRAW_LENIENCY = 1.2;
  var HZ_XP_TRACE = 1, HZ_XP_DRAW = [0, 3, 5, 8];
  var hzArt = load(HZ_ART_KEY), hzDraw = null, hzArtShown = HZ_ART_PAGE;

  function hzDrawKey(ch) { return HZ_DRAW_PREFIX + ch; }
  function hzDrawn(ch) { return hzBox(hzDrawKey(ch)) >= 0; }

  // ---------- the player's own strokes ----------
  // Hanzi Writer hands the stroke in its 1024-unit character box, y pointing up.
  function hzArtPack(points) {
    var kept = [], last = null;
    points.forEach(function (point, pos) {
      var far = !last || Math.abs(point.x - last.x) + Math.abs(point.y - last.y) >= HZ_ART_STEP;
      if (!far && pos < points.length - 1) return;
      kept.push(Math.round(point.x) + "," + Math.round(point.y));
      last = point;
    });
    if (kept.length === 1) kept.push(kept[0]);
    return kept.join(" ");
  }
  function hzArtSave(ch, stars, strokes) {
    delete hzArt[ch];
    hzArt[ch] = [stars, hzToday(), strokes];
    var keys = Object.keys(hzArt);
    keys.slice(0, Math.max(0, keys.length - HZ_ART_MAX)).forEach(function (key) { delete hzArt[key]; });
    save(HZ_ART_KEY, hzArt);
  }
  function hzArtSvg(strokes, cls) {
    var space = "http://www.w3.org/2000/svg", svg = document.createElementNS(space, "svg"), group = document.createElementNS(space, "g");
    svg.setAttribute("viewBox", "0 0 1024 1024");
    svg.setAttribute("class", cls);
    svg.setAttribute("aria-hidden", "true");
    group.setAttribute("transform", "translate(0, 900) scale(1, -1)");
    strokes.forEach(function (stroke) {
      var line = document.createElementNS(space, "polyline");
      line.setAttribute("points", stroke);
      group.appendChild(line);
    });
    svg.appendChild(group);
    return svg;
  }
  function hzArtTile(ch) {
    var art = hzArt[ch], tile = hzBtn("hz-art-tile", "", function () { hzSheetOpen(["c", ch], true); }), cap = hzEl("span", "hz-art-cap");
    tile.appendChild(hzArtSvg(art[2], "hz-art"));
    cap.appendChild(hzHan("b", "", ch));
    cap.appendChild(hzEl("span", "hz-art-stars", "★★★".slice(0, art[0])));
    tile.appendChild(cap);
    return tile;
  }
  function hzArtGrid(chars) {
    var grid = hzEl("div", "hz-art-grid");
    chars.forEach(function (ch) { if (hzArt[ch]) grid.appendChild(hzArtTile(ch)); });
    return grid;
  }

  // ---------- choosing what to draw ----------
  function hzDrawDue() {
    return hzDueKeys().filter(function (key) { return key.indexOf(HZ_DRAW_PREFIX) === 0; })
      .map(function (key) { return hzDb.byChar[key.slice(HZ_DRAW_PREFIX.length)]; }).filter(Boolean);
  }
  // Characters already met in the lab or in the quiz, newest first, never drawn.
  function hzDrawMet() {
    var seen = {}, out = [];
    function take(ch) {
      var entry = hzDb.byChar[ch];
      if (seen[ch] || !entry || entry.lv < 1 || hzDrawn(ch)) return;
      seen[ch] = true;
      out.push(entry);
    }
    Object.keys(hzState.forged).reverse().forEach(take);
    Object.keys(hzState.words).reverse().forEach(function (word) { Array.from(word).forEach(take); });
    Object.keys(hzState.srs).forEach(take);
    return out;
  }
  function hzDrawPick() {
    var picked = hzShuffle(hzDrawDue()).slice(0, HZ_DRAW_ROUND), level = hzDb.chars.filter(function (entry) { return entry.lv === hzLevel(); });
    var fresh = level.filter(function (entry) { return !hzDrawn(entry.ch); });
    hzDrawMet().concat(fresh, hzShuffle(level)).forEach(function (entry) {
      if (picked.length < HZ_DRAW_ROUND && picked.indexOf(entry) < 0) picked.push(entry);
    });
    return picked;
  }

  // ---------- a session ----------
  function hzDrawStart(list) {
    if (!list || !list.length) return;
    if (hzSheet().open) hzSheet().close();
    hzDraw = { list: list, pos: 0, done: [], xp0: hzState.xp || 0 };
    hzGo("draw");
    hzDrawBegin();
    hzFocus();
  }
  function hzDrawExit() {
    hzDraw = null;
    hzRenderDraw();
  }
  // A character never drawn before is traced first, then drawn from memory.
  function hzDrawBegin() {
    var draw = hzDraw;
    if (draw.pos >= draw.list.length) { hzDrawEnd(); return; }
    draw.entry = draw.list[draw.pos];
    draw.phase = hzDrawn(draw.entry.ch) ? "memory" : "trace";
    hzDrawCard();
  }
  function hzDrawNext() {
    hzDraw.pos++;
    hzDrawBegin();
  }
  function hzDrawActs() {
    var row = hzEl("div", "hz-tools hz-draw-acts");
    row.appendChild(hzBtn("td-act", "👁 " + hzT("hzDrawWatch"), hzDrawPeek));
    row.appendChild(hzBtn("td-act", "↺ " + hzT("hzDrawRedo"), hzDrawCard));
    row.appendChild(hzBtn("td-act", hzT("hzDrawSkip") + " →", hzDrawNext));
    return row;
  }
  function hzDrawCard() {
    var draw = hzDraw, entry = draw.entry, pane = hzPane("draw"), head = hzEl("div", "hz-game-head"), card = hzEl("div", "hz-q-card hz-draw-card"), sub = hzEl("div", "hz-draw-sub");
    draw.writer = null;
    draw.result = null;
    draw.peeked = false;
    pane.innerHTML = "";
    head.appendChild(hzBtn("td-act", "← " + hzT("hzExit"), hzDrawExit));
    head.appendChild(hzEl("span", "hz-game-pos", (draw.pos + 1) + " / " + draw.list.length));
    pane.appendChild(head);
    pane.appendChild(hzProgress(draw.pos, draw.list.length, "hz-prog"));
    card.appendChild(hzEl("p", "hz-q-tag", hzT(draw.phase === "trace" ? "hzDrawTrace" : "hzDrawMemory")));
    card.appendChild(hzEl("p", "hz-q-tr", hzMeaning(entry)));
    sub.appendChild(hzPeek("span", "hz-q-py", entry.py));
    sub.appendChild(hzSayBtn(entry.ch));
    card.appendChild(sub);
    pane.appendChild(card);
    var stage = hzHan("div", "hz-stage hz-draw-stage"), foot = hzEl("div", "hz-draw-foot");
    pane.appendChild(stage);
    pane.appendChild(hzEl("p", "hz-stroke-note hz-draw-note"));
    foot.appendChild(hzDrawActs());
    pane.appendChild(foot);
    hzDrawMount(stage);
  }
  function hzDrawNote(text) {
    var note = hzPane("draw").querySelector(".hz-draw-note");
    if (note) note.textContent = text;
  }
  function hzDrawFail(stage, ch) {
    stage.textContent = ch;
    hzDrawNote(hzT("hzStrokeError"));
  }
  function hzDrawMount(stage) {
    var draw = hzDraw, entry = draw.entry, phase = draw.phase, css = getComputedStyle(document.documentElement);
    var size = Math.max(HZ_DRAW_MIN, Math.min(HZ_DRAW_SIZE, stage.clientWidth || HZ_DRAW_SIZE));
    hzWriterLoad().then(function (Writer) {
      if (hzDraw !== draw || draw.entry !== entry || draw.phase !== phase || !stage.parentNode) return;
      stage.innerHTML = "";
      draw.writer = Writer.create(stage, entry.ch, {
        width: size, height: size, padding: 18, showCharacter: false, showOutline: phase === "trace",
        strokeColor: css.getPropertyValue("--text").trim(), outlineColor: css.getPropertyValue("--border-strong").trim(),
        highlightColor: css.getPropertyValue("--accent").trim(), drawingColor: css.getPropertyValue("--accent").trim(),
        drawingWidth: Math.round(size / 18), showHintAfterMisses: phase === "trace" ? 1 : HZ_DRAW_SLIPS, highlightOnComplete: true,
        onLoadCharDataError: function () { hzDrawFail(stage, entry.ch); }
      });
      hzDrawQuiz(draw);
    }).catch(function () { hzDrawFail(stage, entry.ch); });
  }
  function hzDrawQuiz(draw) {
    draw.strokes = [];
    hzDrawNote("");
    draw.writer.quiz({
      leniency: HZ_DRAW_LENIENCY,
      onCorrectStroke: function (data) { draw.strokes.push(hzArtPack(data.drawnPath.points)); },
      onMistake: function (data) { hzDrawNote(hzT("hzMistakes", data.totalMistakes)); hzBuzz(12); },
      onComplete: function (summary) { if (hzDraw === draw) hzDrawDone(summary.totalMistakes); }
    });
  }
  // Watching the strokes is allowed, but the drawing then counts as helped.
  function hzDrawPeek() {
    var draw = hzDraw;
    if (!draw.writer || draw.result) return;
    draw.peeked = true;
    draw.writer.animateCharacter({
      onComplete: function () {
        setTimeout(function () {
          if (hzDraw !== draw || draw.result || !draw.writer) return;
          draw.writer.hideCharacter();
          hzDrawQuiz(draw);
        }, HZ_DRAW_NEXT_MS);
      }
    });
  }
  function hzDrawDone(mistakes) {
    var draw = hzDraw, entry = draw.entry;
    if (draw.phase === "trace") {
      hzAddXp(HZ_XP_TRACE);
      draw.phase = "memory";
      setTimeout(function () { if (hzDraw === draw && draw.entry === entry) hzDrawCard(); }, HZ_DRAW_NEXT_MS);
      return;
    }
    var stars = draw.peeked || mistakes > HZ_DRAW_SLIPS ? 1 : mistakes ? 2 : 3;
    hzSrs(hzDrawKey(entry.ch), stars > 1);
    hzArtSave(entry.ch, stars, draw.strokes);
    draw.result = { stars: stars };
    if (draw.done.indexOf(entry.ch) < 0) draw.done.push(entry.ch);
    hzAddXp(HZ_XP_DRAW[stars]);
    sayLocal(entry.ch);
    hzDrawResult();
  }
  function hzDrawResult() {
    var draw = hzDraw, foot = hzPane("draw").querySelector(".hz-draw-foot"), box = hzEl("div", "hz-draw-result"), text = hzEl("div", "hz-draw-result-txt"), acts = hzEl("div", "hz-done-acts");
    var stars = draw.result.stars, last = draw.pos >= draw.list.length - 1;
    foot.innerHTML = "";
    box.appendChild(hzArtSvg(draw.strokes, "hz-art hz-art-mine"));
    text.appendChild(hzStars(stars, "hz-stars"));
    text.appendChild(hzEl("p", "hz-draw-verdict", hzT(["", "hzDrawOk1", "hzDrawOk2", "hzDrawOk3"][stars])));
    text.appendChild(hzEl("p", "hz-draw-saved", hzT("hzDrawSaved") + " · +" + HZ_XP_DRAW[stars] + " XP"));
    box.appendChild(text);
    foot.appendChild(box);
    acts.appendChild(hzBtn("st-btn hz-go", hzT(last ? "hzDrawFinish" : "hzNext") + " →", hzDrawNext));
    acts.appendChild(hzBtn("td-act", "↺ " + hzT("hzDrawRedo"), hzDrawCard));
    foot.appendChild(acts);
    if (stars === 3) hzConfetti(box);
    if (foot.getBoundingClientRect().bottom > window.innerHeight) foot.scrollIntoView({ block: "end", behavior: "smooth" });
  }
  function hzDrawEnd() {
    var draw = hzDraw, pane = hzPane("draw"), card = hzEl("div", "hz-end");
    hzDraw = null;
    pane.innerHTML = "";
    card.appendChild(hzEl("p", "hz-end-score", hzT("hzDrawRound", draw.done.length)));
    card.appendChild(hzEl("p", "hz-end-sub", "+" + ((hzState.xp || 0) - draw.xp0) + " XP"));
    pane.appendChild(card);
    pane.appendChild(hzArtGrid(draw.done));
    pane.appendChild(hzBtn("st-btn hz-go", "✍️ " + hzT("hzDrawAgain"), function () { hzDrawStart(hzDrawPick()); }));
    pane.appendChild(hzBtn("td-act hz-end-menu", hzT("hzDrawGallery"), hzRenderDraw));
    if (draw.done.length) hzConfetti(card);
  }

  // ---------- the pane at rest: start button and gallery ----------
  function hzDrawHero() {
    var hero = hzEl("div", "hz-draw-hero"), text = hzEl("div", "hz-draw-hero-txt");
    hero.appendChild(hzHan("span", "hz-draw-hero-ch", "永"));
    text.appendChild(hzEl("b", "", hzT("hzDrawTitle")));
    text.appendChild(hzEl("span", "", hzT("hzDrawIntro")));
    hero.appendChild(text);
    return hero;
  }
  function hzDrawGalleryBlock() {
    var keys = Object.keys(hzArt).reverse(), block = hzEl("div", "hz-block");
    block.appendChild(hzEl("h3", "hz-h", hzT("hzDrawMine") + " · " + keys.length));
    if (!keys.length) { block.appendChild(hzEl("p", "hz-empty", hzT("hzDrawEmpty"))); return block; }
    block.appendChild(hzArtGrid(keys.slice(0, hzArtShown)));
    if (keys.length > hzArtShown) block.appendChild(hzBtn("st-btn hz-more", hzT("hzMore"), function () { hzArtShown += HZ_ART_PAGE; hzRenderDraw(); }));
    return block;
  }
  function hzRenderDraw() {
    var pane = hzPane("draw"), due = hzDrawDue().length, label = "✍️ " + hzT("hzDrawStart") + (due ? " · " + hzT("hzReviewDue", due) : "");
    pane.innerHTML = "";
    pane.appendChild(hzDrawHero());
    pane.appendChild(hzLevelChips(hzLevel(), HZ_STUDY_LEVELS, function (level) { hzState.level = level; hzSave(); hzRenderDraw(); }));
    pane.appendChild(hzBtn("st-btn hz-go hz-cta", label, function () { hzDrawStart(hzDrawPick()); }));
    pane.appendChild(hzDrawGalleryBlock());
  }
  hzRenderers.draw = function () { if (!hzDraw) hzRenderDraw(); };
`;
