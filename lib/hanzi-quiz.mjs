// =====================================================================
// hanzi-quiz.mjs: browser code for the quiz. New characters are taught
// before they are asked, and the question gets harder as the Leitner box
// grows: meaning, then pinyin, then writing it, then recognising it by ear.
// =====================================================================
export const HANZI_QUIZ_SCRIPT = `
  // ---------- Hanzi tab: quiz ----------
  var HZ_ROUND = 10, HZ_NEW_PER_ROUND = 4, HZ_CHOICES = 4, HZ_AUTO_NEXT_MS = 800;
  var hzGame = null;

  function hzLevelChars() { return hzDb.chars.filter(function (entry) { return entry.lv === hzLevel(); }); }
  function hzPickRound() {
    var pool = hzLevelChars(), due = [], fresh = [], seen = [];
    pool.forEach(function (entry) {
      if (hzIsDue(entry.ch)) due.push(entry);
      else if (!hzState.srs[entry.ch]) fresh.push(entry);
      else seen.push(entry);
    });
    var picked = hzShuffle(due).slice(0, HZ_ROUND);
    picked = picked.concat(fresh.slice(0, Math.min(HZ_NEW_PER_ROUND, HZ_ROUND - picked.length)));
    picked = picked.concat(hzShuffle(seen).slice(0, HZ_ROUND - picked.length));
    return hzShuffle(picked.concat(fresh.slice(HZ_NEW_PER_ROUND, HZ_NEW_PER_ROUND + HZ_ROUND - picked.length)));
  }
  function hzDueChars() {
    return hzDueKeys().map(function (key) { return hzDb.byChar[key]; }).filter(function (entry) { return entry && Array.from(entry.ch).length === 1; });
  }
  function hzQuizKind(entry) {
    var box = Math.max(hzBox(entry.ch), 0);
    if (box === 0) return "meaning";
    if (box === 1) return "pinyin";
    return box >= HZ_KNOWN_BOX && canSpeak ? "sound" : "char";
  }
  // Distractors share the radical when possible: telling lookalikes apart is the skill being trained.
  function hzDistractors(entry, kind) {
    var seenValues = {}, pool = hzShuffle(hzDb.chars.filter(function (other) { return other.lv === entry.lv && other.ch !== entry.ch; }));
    var similar = pool.filter(function (other) { return other.rad === entry.rad; }).slice(0, 2);
    var answer = hzChoiceValue(entry, kind), picked = [];
    seenValues[answer] = true;
    similar.concat(pool).forEach(function (other) {
      var value = hzChoiceValue(other, kind);
      if (picked.length >= HZ_CHOICES - 1 || seenValues[value]) return;
      seenValues[value] = true;
      picked.push(other);
    });
    return picked;
  }
  function hzChoiceValue(entry, kind) {
    if (kind === "meaning") return hzMeaning(entry);
    return kind === "pinyin" ? entry.py : entry.ch;
  }
  function hzGameShell(title) {
    var pane = hzPane("play"), head = hzEl("div", "hz-game-head");
    pane.innerHTML = "";
    head.appendChild(hzBtn("td-act", "← " + hzT("hzExit"), hzRenderPlay));
    head.appendChild(hzEl("span", "hz-game-pos", title));
    pane.appendChild(head);
    return pane;
  }
  function hzProgress(pane, done, total) {
    var bar = hzEl("div", "st-prog hz-prog"), fill = hzEl("i");
    fill.style.width = (done * 100 / total) + "%";
    bar.appendChild(fill);
    pane.appendChild(bar);
  }
  function hzQuizStart(list) {
    if (!list.length) return;
    hzGame = { list: list, pos: 0, right: 0, missed: [], streak: 0 };
    hzQuizStep();
  }
  function hzQuizHeader() {
    var flame = hzGame.streak > 1 ? "   🔥 " + hzGame.streak : "";
    var pane = hzGameShell((hzGame.pos + 1) + " / " + hzGame.list.length + flame);
    hzProgress(pane, hzGame.pos, hzGame.list.length);
    return pane;
  }
  function hzQuizStep() {
    if (hzGame.pos >= hzGame.list.length) { hzGameEnd({ right: hzGame.right, missed: hzGame.missed }, function () { hzQuizStart(hzPickRound()); }); return; }
    var entry = hzGame.list[hzGame.pos];
    if (hzBox(entry.ch) < 0) hzQuizTeach(entry); else hzQuizAsk(entry);
  }
  function hzCardBits(card, entry) {
    card.appendChild(hzEl("p", "hz-q-py", entry.py));
    card.appendChild(hzEl("p", "hz-q-tr", hzMeaning(entry)));
    if (entry.hint) card.appendChild(hzEl("p", "hz-hint", entry.hint));
  }
  function hzQuizTeach(entry) {
    var pane = hzQuizHeader(), card = hzEl("div", "hz-q-card");
    card.appendChild(hzEl("p", "hz-q-tag", hzT("hzNewChar")));
    card.appendChild(hzHan("p", "hz-q-han", entry.ch));
    hzCardBits(card, entry);
    card.appendChild(hzSayBtn(entry.ch));
    pane.appendChild(card);
    pane.appendChild(hzBtn("st-btn hz-go", hzT("hzGotIt"), function () { hzState.srs[entry.ch] = [0, isoOf(new Date())]; hzSave(); hzQuizAsk(entry); }));
    sayLocal(entry.ch);
  }
  function hzQuizPrompt(entry, kind) {
    var card = hzEl("div", "hz-q-card"), labels = { meaning: "hzWhichMeaning", pinyin: "hzWhichPinyin", char: "hzWhichChar", sound: "hzWhichSound" };
    card.appendChild(hzEl("p", "hz-q-tag", hzT(labels[kind])));
    if (kind === "char") { card.appendChild(hzEl("p", "hz-q-tr", hzMeaning(entry))); return card; }
    if (kind === "sound") { card.appendChild(hzSayBtn(entry.ch, "hz-say-big")); sayLocal(entry.ch); return card; }
    card.appendChild(hzHan("p", "hz-q-han", entry.ch));
    return card;
  }
  function hzQuizAsk(entry) {
    var pane = hzQuizHeader(), kind = hzQuizKind(entry), grid = hzEl("div", "hz-choices hz-choices-" + kind);
    pane.appendChild(hzQuizPrompt(entry, kind));
    var options = hzShuffle([entry].concat(hzDistractors(entry, kind)));
    options.forEach(function (option) {
      var label = hzChoiceValue(option, kind), isHan = kind === "char" || kind === "sound";
      var btn = (isHan ? hzHan : hzEl)("button", "hz-choice", label);
      btn.type = "button";
      btn.addEventListener("click", function () { hzQuizAnswer(entry, option, btn, grid, pane); });
      btn.setAttribute("data-answer", option === entry ? "1" : "0");
      grid.appendChild(btn);
    });
    pane.appendChild(grid);
  }
  function hzQuizReveal(entry, pane) {
    var card = hzEl("div", "hz-q-reveal");
    card.appendChild(hzHan("p", "hz-q-han-sm", entry.ch));
    hzCardBits(card, entry);
    pane.appendChild(card);
    pane.appendChild(hzBtn("st-btn hz-go", hzT("hzNext"), hzQuizAdvance));
  }
  function hzQuizAdvance() {
    hzGame.pos++;
    hzQuizStep();
  }
  function hzQuizAnswer(entry, option, btn, grid, pane) {
    var correct = option === entry;
    q(".hz-choice", grid).forEach(function (other) {
      other.disabled = true;
      if (other.getAttribute("data-answer") === "1") other.classList.add("is-right");
    });
    if (!correct) btn.classList.add("is-wrong");
    hzGrade(entry.ch, correct);
    sayLocal(entry.ch);
    if (correct) {
      hzGame.right++; hzGame.streak++;
      var game = hzGame;
      setTimeout(function () { if (hzGame === game) hzQuizAdvance(); }, HZ_AUTO_NEXT_MS);
      return;
    }
    hzGame.streak = 0;
    hzGame.missed.push(entry);
    hzQuizReveal(entry, pane);
  }
`;
