// =====================================================================
// hanzi-home.mjs: browser code for the Today pane, the front door of the
// Hanzi tab: rank and daily goal, the next thing worth doing, every way
// to practise, progress in the level, and the next milestones.
// The quiz and the games draw into this same pane while they run.
// =====================================================================
export const HANZI_HOME_SCRIPT = `
  // ---------- Hanzi tab: today ----------
  var HZ_WEEK = 7;
  var HZ_MILESTONES = [
    { id: "w", icon: "🧩", label: "hzAchWords", steps: [10, 50, 200, 1000, 5000], value: function (counts) { return counts.words; } },
    { id: "f", icon: "🔨", label: "hzAchForged", steps: [10, 50, 200, 1000], value: function (counts) { return counts.forged; } },
    { id: "d", icon: "✍️", label: "hzAchDrawn", steps: [10, 50, 200, 1000], value: function (counts) { return counts.drawn; } },
    { id: "k", icon: "📘", label: "hzAchKnown", steps: [25, 100, 300, 1000], value: function (counts) { return counts.known; } },
    { id: "s", icon: "🔥", label: "hzAchStreak", steps: [3, 7, 30, 100], value: function (counts) { return counts.streak; } },
    { id: "b", icon: "🏆", label: "hzAchBoards", steps: [5, 25, 100, 500], value: function (counts) { return counts.boards; } }
  ];

  // ---------- milestones ----------
  function hzMilestones() {
    var counts = hzCounts();
    return HZ_MILESTONES.map(function (group) {
      var value = group.value(counts), reached = group.steps.filter(function (step) { return value >= step; });
      var next = group.steps[reached.length] || group.steps[group.steps.length - 1];
      return { group: group, value: value, reached: reached, next: next, done: reached.length === group.steps.length };
    });
  }
  function hzAchEach(onNew) {
    hzMilestones().forEach(function (item) {
      item.reached.forEach(function (step) {
        var key = item.group.id + step;
        if (hzState.ach[key]) return;
        hzState.ach[key] = 1;
        onNew(item.group, step);
      });
    });
  }
  // Progress made before milestones existed is recorded without a fanfare.
  function hzAchSync() {
    hzAchEach(function () {});
    hzSave();
  }
  function hzAchCheck() {
    var fresh = 0;
    hzAchEach(function (group, step) {
      fresh++;
      hzToast(group.icon, hzT("hzAchUnlocked") + " " + hzT(group.label, step));
    });
    if (fresh) hzSave();
  }

  // ---------- hero: rank, streak, week, daily goal ----------
  function hzWeek() {
    var row = hzEl("div", "hz-week"), today = hzToday();
    for (var back = HZ_WEEK - 1; back >= 0; back--) {
      var iso = hzAddDays(today, -back), date = new Date(iso + "T12:00:00"), cell = hzEl("span", "hz-week-day");
      if (hzState.days[iso]) cell.className += " is-on";
      if (!back) cell.className += " is-today";
      cell.appendChild(hzEl("i", "", hzState.days[iso] ? "✓" : ""));
      cell.appendChild(hzEl("span", "", date.toLocaleDateString(curLang(), { weekday: "narrow" })));
      row.appendChild(cell);
    }
    return row;
  }
  function hzGoalRow() {
    var row = hzEl("div", "hz-goal"), head = hzEl("div", "hz-goal-head"), earned = hzTodayXp(), goal = hzGoal();
    head.appendChild(hzEl("span", "", (earned >= goal ? "🎯 " + hzT("hzGoalHit") : hzT("hzGoalToday")) + " · " + earned + "/" + goal + " XP"));
    head.appendChild(hzBtn("hz-goal-edit", hzT("hzGoalChange"), function () {
      hzState.goal = HZ_GOALS[(HZ_GOALS.indexOf(goal) + 1) % HZ_GOALS.length];
      hzSave();
      hzHud();
      hzRenderHome();
    }));
    row.appendChild(head);
    row.appendChild(hzProgress(earned, goal, "hz-goal-bar"));
    return row;
  }
  function hzHero() {
    var hero = hzEl("div", "hz-hero"), top = hzEl("div", "hz-hero-top"), text = hzEl("div", "hz-hero-txt");
    var xp = hzState.xp || 0, rank = hzRank(xp), floor = hzRankFloor(rank), next = hzRankFloor(rank + 1);
    var ring = hzRing("hz-ring hz-hero-ring", (xp - floor) * 100 / (next - floor));
    ring.appendChild(hzEl("b", "", String(rank)));
    top.appendChild(ring);
    text.appendChild(hzEl("b", "hz-hero-title", hzT("hzRankLong", rank)));
    text.appendChild(hzEl("span", "hz-hero-sub", xp + " XP · " + hzT("hzRankLeft", next - xp)));
    top.appendChild(text);
    top.appendChild(hzEl("span", "hz-hero-streak" + (hzStreak() ? " is-on" : ""), "🔥 " + hzStreak()));
    hero.appendChild(top);
    hero.appendChild(hzWeek());
    hero.appendChild(hzGoalRow());
    return hero;
  }

  // ---------- what to do next ----------
  function hzStartReview(due) { hzQuizStart(hzShuffle(due).slice(0, HZ_ROUND * 2)); }
  function hzStartLesson() { hzQuizStart(hzPickRound()); }
  function hzNextUp(due) {
    var cta = hzBtn("hz-cta-card", "", function () { if (due.length) hzStartReview(due); else hzStartLesson(); }), text = hzEl("span", "hz-cta-txt");
    cta.appendChild(hzEl("span", "hz-cta-ico", due.length ? "🔁" : "▶"));
    text.appendChild(hzEl("b", "", due.length ? hzT("hzReview") : hzT("hzLesson") + " · " + hzLevelName(hzLevel())));
    text.appendChild(hzEl("span", "", due.length ? hzT("hzReviewDue", due.length) : hzT("hzLessonDesc")));
    cta.appendChild(text);
    cta.appendChild(hzEl("span", "hz-cta-go", "→"));
    return cta;
  }
  function hzActivity(icon, title, desc, onClick, disabled) {
    var card = hzBtn("hz-act", "", onClick);
    card.disabled = !!disabled;
    card.appendChild(hzEl("span", "hz-act-ico", icon));
    card.appendChild(hzEl("b", "", title));
    card.appendChild(hzEl("span", "hz-act-desc", desc));
    return card;
  }
  function hzActivities(due, counts) {
    var grid = hzEl("div", "hz-acts"), best = hzState.best["l" + hzLevel()], drawDue = hzDrawDue().length;
    var wordsDue = hzDueKeys().filter(function (key) { return !!hzDb.byWord[key]; }).length;
    grid.appendChild(hzActivity("🧩", hzT("hzLab"), hzT("hzLabCard", counts.words + counts.forged), function () { hzGo("lab"); }));
    grid.appendChild(hzActivity("✍️", hzT("hzDrawView"), drawDue ? hzT("hzReviewDue", drawDue) : hzT("hzDrawCard", counts.drawn), function () { hzGo("draw"); }));
    grid.appendChild(hzActivity("📘", hzT("hzLesson"), hzT("hzQuizDesc"), hzStartLesson));
    grid.appendChild(hzActivity("🔁", hzT("hzReview"), due.length ? hzT("hzReviewDue", due.length) : hzT("hzReviewNone"), function () { hzStartReview(due); }, !due.length));
    grid.appendChild(hzActivity("⚡", hzT("hzPairs"), best ? hzT("hzBest", best) : hzT("hzPairsDesc"), hzPairsStart));
    grid.appendChild(hzActivity("🏗️", hzT("hzBuild"), wordsDue ? hzT("hzReviewDue", wordsDue) : hzT("hzBuildDesc"), hzBuildStart));
    return grid;
  }

  // ---------- progress in the level ----------
  function hzMeter(label, done, total) {
    var row = hzEl("div", "hz-meter"), head = hzEl("div", "hz-meter-head");
    head.appendChild(hzEl("span", "", label));
    head.appendChild(hzEl("b", "", done + " / " + total));
    row.appendChild(head);
    row.appendChild(hzProgress(done, total, ""));
    return row;
  }
  function hzLevelBlock() {
    var block = hzEl("div", "hz-block"), level = hzLevel(), card = hzEl("div", "hz-card");
    var chars = hzDb.chars.filter(function (entry) { return entry.lv === level; }), words = hzDb.words.filter(function (word) { return word.lv === level; });
    var met = chars.filter(function (entry) { return hzBox(entry.ch) >= 0; }).length, drawn = chars.filter(function (entry) { return hzDrawn(entry.ch); }).length;
    var found = words.filter(function (word) { return !!hzState.words[word.w]; }).length;
    block.appendChild(hzEl("h3", "hz-h", hzT("hzLevelTitle")));
    block.appendChild(hzLevelChips(level, HZ_STUDY_LEVELS, function (picked) { hzState.level = picked; hzSave(); hzRenderHome(); }));
    card.appendChild(hzMeter(hzT("hzMeterChars"), met, chars.length));
    card.appendChild(hzMeter(hzT("hzMeterWords"), found, words.length));
    card.appendChild(hzMeter(hzT("hzMeterDrawn"), drawn, chars.length));
    block.appendChild(card);
    return block;
  }
  function hzMilestoneBlock() {
    var block = hzEl("div", "hz-block"), grid = hzEl("div", "hz-miles"), list = hzMilestones();
    var total = list.reduce(function (sum, item) { return sum + item.reached.length; }, 0);
    block.appendChild(hzEl("h3", "hz-h", hzT("hzAchTitle") + " · " + total));
    list.forEach(function (item) {
      var cell = hzEl("div", "hz-mile" + (item.done ? " is-done" : ""));
      cell.appendChild(hzEl("span", "hz-mile-ico", item.group.icon));
      cell.appendChild(hzEl("b", "", hzT(item.group.label, item.next)));
      cell.appendChild(hzEl("span", "hz-mile-n", Math.min(item.value, item.next) + " / " + item.next));
      cell.appendChild(hzProgress(item.value, item.next, ""));
      grid.appendChild(cell);
    });
    block.appendChild(grid);
    return block;
  }
  function hzRenderHome() {
    var pane = hzPane("home"), due = hzDueChars(), counts = hzCounts();
    hzGame = null;
    pane.innerHTML = "";
    pane.appendChild(hzHero());
    pane.appendChild(hzNextUp(due));
    pane.appendChild(hzActivities(due, counts));
    pane.appendChild(hzLevelBlock());
    pane.appendChild(hzMilestoneBlock());
  }
  hzRenderers.home = function () { if (!hzGame) hzRenderHome(); };
`;
