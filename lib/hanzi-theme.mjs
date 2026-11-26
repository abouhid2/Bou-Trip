// =====================================================================
// hanzi-theme.mjs: styles of the Hanzi tab. Built on the app's tokens.
// The --hz-* tokens live on :root because toasts and the dragged piece
// are drawn on the body, outside the tab.
// =====================================================================
const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%237e7e99' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`;

const SHELL_CSS = `
  /* ---------- Hanzi tab: shell ---------- */
  :root {
    --hz-right: #12855b; --hz-wrong: #cf3f3f; --hz-gold: #b97a04; --hz-pink: #db2777; --hz-warn: #b45309;
    --hz-hero: linear-gradient(135deg, #4338ca, #7c3aed 55%, #c026d3);
    --hz-font: "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", var(--font);
  }
  :root[data-theme="dark"] { --hz-right: #3ccf97; --hz-wrong: #ff8080; --hz-gold: #f5c451; --hz-pink: #f472b6; --hz-warn: #fbbf24; }
  body[data-view="hanzi"] .rail, body[data-view="hanzi"] .legend, body[data-view="hanzi"] .dec-bar { display: none; }
  .panel[data-tab="hanzi"] { max-width: 640px; margin: 0 auto; }
  #hanzi [lang="zh-CN"], .hz-ghost [lang="zh-CN"] { font-family: var(--hz-font); }
  .hz-load { padding: var(--sp-6) 0; text-align: center; color: var(--text-2); font-size: 14px; }
  .hz-load .hz-retry { margin-top: var(--sp-4); }

  /* Top strip: rank, streak, daily goal and the pinyin switch. Stays in reach while scrolling. */
  .hz-hud { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 calc(-1 * var(--sp-4)) var(--sp-2); padding: var(--sp-2) var(--sp-4); background: var(--bg); }
  .hz-hud-rank { position: relative; flex: 1 1 96px; min-width: 0; display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 4px var(--sp-2); }
  .hz-hud-rank b { grid-area: 1 / 1; font-size: 13px; font-weight: 800; white-space: nowrap; }
  .hz-hud-xp { grid-area: 1 / 2; font-size: 11.5px; font-weight: 600; color: var(--text-2); font-variant-numeric: tabular-nums; }
  .hz-hud-bar { grid-area: 2 / 1 / 3 / 3; height: 6px; border-radius: var(--r-full); background: var(--surface-2); overflow: hidden; }
  .hz-hud-bar i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--accent), var(--hz-pink)); transition: width 420ms var(--ease); }
  .hz-xp-pop { position: absolute; right: 0; top: -2px; font-size: 12.5px; font-weight: 800; color: var(--hz-gold); pointer-events: none; animation: hz-xp 1000ms var(--ease) forwards; }
  .hz-hud-chip { -webkit-appearance: none; appearance: none; flex: none; display: inline-flex; align-items: center; gap: 5px; min-height: 38px; padding: 0 10px; font: inherit; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--text-2); border: 1px solid var(--border); border-radius: var(--r-full); background: var(--surface); }
  .hz-hud-chip.is-on { color: var(--text); border-color: var(--hz-gold); }
  span.hz-hud-chip:not(.is-on) { filter: grayscale(1); }
  button.hz-hud-chip { cursor: pointer; }
  .hz-ring { display: inline-flex; width: 20px; height: 20px; }
  .hz-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
  .hz-ring-bg { fill: none; stroke: var(--surface-2); stroke-width: 5; }
  .hz-ring-fg { fill: none; stroke: var(--hz-right); stroke-width: 5; transition: stroke-dasharray 420ms var(--ease); }
  .hz-hud-py { -webkit-appearance: none; appearance: none; flex: none; display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 8px 0 11px; font: inherit; font-size: 12.5px; font-weight: 700; color: var(--text); border: 1px solid var(--border); border-radius: var(--r-full); background: var(--surface); cursor: pointer; }
  .hz-hud-py[aria-pressed="false"] .hz-hud-py-lbl { color: var(--muted); text-decoration: line-through; }
  .hz-switch { position: relative; width: 30px; height: 18px; border-radius: var(--r-full); background: var(--border-strong); transition: background var(--dur) var(--ease); }
  .hz-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: var(--shadow-sm); transition: transform var(--dur) var(--ease); }
  .hz-hud-py[aria-pressed="true"] .hz-switch { background: var(--accent); }
  .hz-hud-py[aria-pressed="true"] .hz-switch::after { transform: translateX(12px); }

  /* Pinyin off: the small one goes away, the big one blurs until tapped. */
  body.hz-nopy .hz-py { display: none; }
  body.hz-nopy .hz-peek { filter: blur(7px); cursor: pointer; -webkit-user-select: none; user-select: none; transition: filter var(--dur) var(--ease); }
  body.hz-nopy .hz-peek.is-shown { filter: none; }

  .hz-views { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; padding: 3px; margin-bottom: var(--sp-3); border-radius: var(--r-lg); background: var(--surface-2); }
  .hz-view { -webkit-appearance: none; appearance: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-width: 0; min-height: 54px; padding: 4px 2px; font: inherit; font-size: 12px; font-weight: 700; color: var(--text-2); border: 0; border-radius: var(--r-md); background: none; cursor: pointer; }
  .hz-view-ico { font-size: 18px; line-height: 1.15; }
  .hz-view[aria-pressed="true"] { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }

  .hz-toasts { position: fixed; top: max(var(--sp-3), env(safe-area-inset-top)); left: 0; right: 0; z-index: 3000; display: flex; flex-direction: column; align-items: center; gap: var(--sp-2); padding: 0 var(--sp-4); pointer-events: none; }
  .hz-toast { display: inline-flex; align-items: center; gap: var(--sp-2); max-width: 100%; padding: 10px var(--sp-4); font-size: 14px; font-weight: 700; line-height: 1.3; color: var(--bg); border-radius: var(--r-full); background: var(--text); box-shadow: var(--shadow-lg); animation: hz-toast var(--dur) var(--ease); transition: opacity 300ms var(--ease), transform 300ms var(--ease); }
  .hz-toast.is-out { opacity: 0; transform: translateY(-8px); }
  .hz-toast-ico { flex: none; font-size: 17px; }
  .hz-confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  .hz-confetti i { position: absolute; top: -12px; width: 7px; height: 11px; border-radius: 2px; animation: hz-fall 1300ms cubic-bezier(.3, .6, .6, 1) forwards; }

  .hz-chips { display: flex; gap: 6px; overflow-x: auto; margin: 0 calc(-1 * var(--sp-4)) var(--sp-3); padding: 2px var(--sp-4); scrollbar-width: none; }
  .hz-chips::-webkit-scrollbar { display: none; }
  .hz-chip { -webkit-appearance: none; appearance: none; flex: none; font: inherit; font-size: 13px; font-weight: 600; min-height: 44px; padding: 0 var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-full); background: var(--surface); color: var(--text-2); cursor: pointer; }
  .hz-chip[aria-pressed="true"] { background: var(--text); border-color: var(--text); color: var(--bg); }
  .hz-chip[lang="zh-CN"] { font-size: 16px; color: var(--text); }
  .hz-level { -webkit-appearance: none; appearance: none; flex: none; min-height: 46px; padding: 0 30px 0 14px; font: inherit; font-size: 16px; font-weight: 700; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-full); background: var(--surface) ${CHEVRON} no-repeat right 11px center; cursor: pointer; }
  .hz-count, .hz-empty { font-size: 13px; color: var(--text-2); margin-bottom: var(--sp-2); }
  .hz-h { font-size: 13px; font-weight: 700; color: var(--text-2); margin: var(--sp-4) 0 var(--sp-2); }
  .hz-hint { font-size: 13.5px; line-height: 1.45; color: var(--text-2); margin-bottom: var(--sp-2); }
  .hz-card { display: flex; flex-direction: column; gap: var(--sp-3); padding: var(--sp-3) var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-lg); background: var(--surface); }
  .hz-stars { display: flex; justify-content: center; gap: 3px; font-size: 26px; line-height: 1; color: var(--border-strong); }
  .hz-stars .is-on { color: var(--hz-gold); }
  .st-btn.hz-go { display: block; flex: none; width: 100%; max-width: none; min-height: 52px; margin-top: var(--sp-3); color: var(--accent-fg); border-color: var(--accent); background: var(--accent); box-shadow: 0 3px 0 color-mix(in oklab, var(--accent) 68%, #000); transition: transform var(--dur-fast) var(--ease), box-shadow var(--dur-fast) var(--ease); }
  .st-btn.hz-go:active { transform: translateY(2px); box-shadow: 0 1px 0 color-mix(in oklab, var(--accent) 68%, #000); }
  .td-act:disabled { opacity: .45; cursor: default; }
  .hz-reveal { margin-top: var(--sp-2); }
  .hz-credits { margin-top: var(--sp-6); font-size: 11.5px; line-height: 1.5; color: var(--text-2); }
`;

const HOME_CSS = `
  /* ---------- Hanzi tab: today ---------- */
  .hz-hero { display: flex; flex-direction: column; gap: var(--sp-3); padding: var(--sp-4); margin-bottom: var(--sp-3); color: #fff; border-radius: var(--r-lg); background: var(--hz-hero); box-shadow: var(--shadow-md); }
  .hz-hero-top { display: flex; align-items: center; gap: var(--sp-3); }
  .hz-hero-ring { position: relative; flex: none; width: 58px; height: 58px; }
  .hz-hero-ring b { position: absolute; inset: 0; display: grid; place-items: center; font-size: 22px; font-weight: 800; }
  .hz-hero-ring .hz-ring-bg { stroke: rgba(255, 255, 255, .26); stroke-width: 3.5; }
  .hz-hero-ring .hz-ring-fg { stroke: #fff; stroke-width: 3.5; stroke-linecap: round; }
  .hz-hero-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
  .hz-hero-title { font-size: 19px; font-weight: 800; letter-spacing: -.2px; }
  .hz-hero-sub { font-size: 13px; opacity: .9; }
  .hz-hero-streak { flex: none; padding: 6px var(--sp-3); font-size: 15px; font-weight: 800; font-variant-numeric: tabular-nums; border-radius: var(--r-full); background: rgba(255, 255, 255, .18); }
  .hz-hero-streak:not(.is-on) { opacity: .7; filter: grayscale(1); }
  .hz-week { display: grid; grid-template-columns: repeat(7, 1fr); gap: var(--sp-1); }
  .hz-week-day { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 11px; font-weight: 600; text-transform: uppercase; opacity: .9; }
  .hz-week-day i { display: grid; place-items: center; width: 28px; height: 28px; font-style: normal; font-size: 13px; font-weight: 800; border-radius: 50%; background: rgba(255, 255, 255, .16); }
  .hz-week-day.is-on i { color: #4338ca; background: #fff; }
  .hz-week-day.is-today i { box-shadow: 0 0 0 2px rgba(255, 255, 255, .75); }
  .hz-goal-head { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-2); margin-bottom: 6px; font-size: 13px; font-weight: 700; }
  .hz-goal-edit { -webkit-appearance: none; appearance: none; flex: none; min-height: 34px; padding: 0 var(--sp-3); font: inherit; font-size: 12px; font-weight: 700; color: #fff; border: 0; border-radius: var(--r-full); background: rgba(255, 255, 255, .18); cursor: pointer; }
  .st-prog.hz-goal-bar { height: 8px; background: rgba(255, 255, 255, .24); }
  .st-prog.hz-goal-bar i { background: #fff; transition: width 420ms var(--ease); }

  .hz-cta-card { -webkit-appearance: none; appearance: none; display: flex; align-items: center; gap: var(--sp-3); width: 100%; padding: var(--sp-3) var(--sp-4); margin-bottom: var(--sp-3); font: inherit; text-align: left; color: var(--bg); border: 0; border-radius: var(--r-lg); background: var(--text); box-shadow: var(--shadow-md); cursor: pointer; transition: transform var(--dur-fast) var(--ease); }
  .hz-cta-card:active { transform: scale(.985); }
  .hz-cta-ico { flex: none; display: grid; place-items: center; width: 44px; height: 44px; font-size: 20px; border-radius: 50%; background: rgba(128, 128, 150, .28); }
  .hz-cta-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
  .hz-cta-txt b { font-size: 16px; }
  .hz-cta-txt span { font-size: 13px; line-height: 1.35; opacity: .82; }
  .hz-cta-go { flex: none; font-size: 20px; font-weight: 800; }
  .hz-acts { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-2); }
  .hz-act { -webkit-appearance: none; appearance: none; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; min-height: 106px; padding: var(--sp-3); font: inherit; text-align: left; color: var(--text); border: 1px solid var(--border); border-radius: var(--r-lg); background: var(--surface); box-shadow: var(--shadow-sm); cursor: pointer; transition: transform var(--dur-fast) var(--ease), border-color var(--dur-fast) var(--ease); }
  .hz-act:hover { border-color: var(--border-strong); }
  .hz-act:active { transform: scale(.98); }
  .hz-act:disabled { opacity: .55; cursor: default; box-shadow: none; }
  .hz-act-ico { margin-bottom: var(--sp-1); font-size: 24px; line-height: 1; }
  .hz-act b { font-size: 15px; }
  .hz-act-desc { font-size: 12.5px; line-height: 1.35; color: var(--text-2); }
  .hz-meter-head { display: flex; justify-content: space-between; gap: var(--sp-2); margin-bottom: 5px; font-size: 13px; color: var(--text-2); }
  .hz-meter-head b { color: var(--text); font-variant-numeric: tabular-nums; }
  .hz-meter .st-prog, .hz-mile .st-prog { height: 6px; }
  .hz-miles { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-2); }
  .hz-mile { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 2px var(--sp-2); min-width: 0; padding: var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); }
  .hz-mile.is-done { border-color: var(--hz-gold); }
  .hz-mile-ico { grid-row: 1 / 3; font-size: 22px; }
  .hz-mile b { font-size: 13px; line-height: 1.25; }
  .hz-mile-n { font-size: 12px; color: var(--text-2); font-variant-numeric: tabular-nums; }
  .hz-mile .st-prog { margin-top: var(--sp-1); }
  @media (min-width: 520px) { .hz-acts, .hz-miles { grid-template-columns: repeat(3, 1fr); } }
`;

const LAB_CSS = `
  /* ---------- Hanzi tab: combine lab ---------- */
  .hz-lab-bar { display: flex; align-items: center; gap: var(--sp-2); margin-bottom: var(--sp-2); }
  .hz-seg { flex: 1; min-width: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 2px; padding: 3px; border-radius: var(--r-md); background: var(--surface-2); }
  .hz-seg-btn { -webkit-appearance: none; appearance: none; display: flex; align-items: center; justify-content: center; gap: 6px; min-width: 0; min-height: 40px; font: inherit; font-size: 13.5px; font-weight: 700; color: var(--text-2); border: 0; border-radius: var(--r-sm); background: none; cursor: pointer; }
  .hz-seg-btn b { font-size: 17px; font-weight: 500; }
  .hz-seg-btn[aria-pressed="true"] { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }
  .hz-lab-intro { margin-bottom: var(--sp-2); font-size: 13px; line-height: 1.4; }
  .hz-lab-status { display: flex; align-items: center; gap: var(--sp-2); min-height: 24px; margin-bottom: var(--sp-2); font-size: 12.5px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--text-2); }
  .hz-dots { display: inline-flex; gap: var(--sp-1); }
  .hz-dots i { width: 9px; height: 9px; border-radius: 50%; background: var(--border-strong); }
  .hz-dots i.is-on { background: var(--hz-right); }
  .hz-combo { color: var(--hz-gold); animation: hz-pop var(--dur) var(--ease); }
  .hz-lab-bonus { margin-left: auto; }
  .hz-lab-bonus.is-on { color: var(--hz-gold); }

  .hz-clues { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .hz-clue { min-width: 0; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); }
  .hz-clue.is-focus { grid-column: 1 / -1; border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
  .hz-clue.is-found { border-color: color-mix(in oklab, var(--hz-right) 55%, var(--border)); background: color-mix(in oklab, var(--hz-right) 9%, var(--surface)); }
  .hz-clue.is-new { animation: hz-win 520ms var(--ease); }
  .hz-clue-main { -webkit-appearance: none; appearance: none; display: flex; align-items: center; gap: var(--sp-2); width: 100%; min-height: 48px; padding: var(--sp-1) var(--sp-2); font: inherit; text-align: left; color: var(--text); border: 0; border-radius: inherit; background: none; cursor: pointer; }
  .hz-clue-slots { flex: none; display: flex; gap: 3px; }
  .hz-clue-slots i { display: grid; place-items: center; width: 20px; height: 26px; font-style: normal; font-size: 15px; border: 1.5px dashed var(--border-strong); border-radius: 5px; }
  .hz-clue-slots i.is-full { border-style: solid; border-color: var(--hz-gold); }
  .hz-clue.is-found .hz-clue-slots { gap: 0; }
  .hz-clue.is-found .hz-clue-slots i { width: auto; min-width: 21px; font-size: 20px; border: 0; }
  .hz-clue-txt { min-width: 0; display: flex; flex-direction: column; }
  .hz-clue-tr { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; font-size: 12.5px; font-weight: 600; line-height: 1.25; }
  .hz-clue.is-focus .hz-clue-tr { display: block; font-size: 14px; }
  .hz-clue-py { font-size: 11.5px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hz-clue-acts { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 var(--sp-2) var(--sp-2); }
  .hz-clue-acts .td-act, .hz-tools .td-act, .hz-result-acts .td-act { min-height: 42px; padding: 0 14px; font-size: 13.5px; }

  /* The bench: where pieces are dropped, reordered and judged. */
  .hz-forge { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 108px; padding: var(--sp-2) var(--sp-3); margin: var(--sp-2) 0; border: 2px dashed var(--border-strong); border-radius: var(--r-lg); background: var(--surface-2); transition: border-color var(--dur) var(--ease), background var(--dur) var(--ease); }
  .hz-forge.is-over { border-color: var(--accent); background: var(--accent-soft); }
  .hz-forge.is-full, .hz-forge.is-no { border-color: var(--hz-wrong); }
  .hz-forge.is-warn { border-color: var(--hz-warn); }
  .hz-forge.is-win { border-style: solid; border-color: var(--hz-right); background: color-mix(in oklab, var(--hz-right) 12%, var(--surface)); }
  .hz-forge.is-win .hz-bit { border-color: var(--hz-right); background: color-mix(in oklab, var(--hz-right) 14%, var(--surface)); box-shadow: 0 2px 0 var(--hz-right); animation: hz-win 520ms var(--ease); }
  .hz-forge.is-over .hz-result, .hz-forge.is-over .hz-forge-tip { display: none; }
  .hz-forge.is-over .hz-bench { min-height: 68px; }
  .hz-forge-tip { font-size: 13px; color: var(--muted); text-align: center; }
  .hz-bench { display: flex; justify-content: center; gap: var(--sp-2); max-width: 100%; }
  .hz-slot { -webkit-appearance: none; appearance: none; flex: 0 1 64px; display: flex; align-items: center; justify-content: center; width: 64px; min-width: 0; height: 68px; font: inherit; font-size: 22px; color: var(--muted); border: 2px dashed var(--border-strong); border-radius: var(--r-md); background: none; }
  .hz-slot.is-full { font-size: 32px; color: var(--text); border: 2px solid var(--accent); background: var(--accent-soft); }
  .hz-slot.is-hole, .hz-piece.is-hole { border: 2px dashed var(--accent); background: var(--accent-soft); box-shadow: none; }
  .hz-piece.is-hole > * { visibility: hidden; }
  .hz-piece.is-out { display: none; }

  .hz-tray { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--sp-2); }
  .hz-tray-lab { grid-template-columns: repeat(5, 1fr); gap: 6px; }
  .hz-piece { -webkit-appearance: none; appearance: none; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-width: 0; min-height: 68px; padding: var(--sp-1) 2px; font: inherit; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-md); background: var(--surface); box-shadow: 0 2px 0 var(--border-strong); cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; transition: transform var(--dur-fast) var(--ease), box-shadow var(--dur-fast) var(--ease), opacity var(--dur-fast) var(--ease); }
  .hz-piece:active { transform: translateY(2px); box-shadow: none; }
  .hz-piece:disabled { opacity: .3; cursor: default; }
  .hz-piece-ch { font-size: 28px; line-height: 1.2; }
  .hz-piece-sub { max-width: 100%; padding: 0 2px; font-size: 11px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hz-piece.is-used { background: var(--surface-2); }
  .hz-piece.is-lifted { opacity: .3; }
  .hz-piece.is-hint { border-color: var(--hz-gold); box-shadow: 0 0 0 3px color-mix(in oklab, var(--hz-gold) 35%, transparent); animation: hz-pulse 900ms ease-in-out 3; }
  .hz-bit { flex: 0 1 64px; width: 64px; border-color: var(--accent); background: var(--surface); box-shadow: 0 2px 0 var(--accent); }
  .hz-ghost { position: fixed; left: 0; top: 0; z-index: 4000; pointer-events: none; will-change: transform; }
  .hz-ghost > * { margin: 0; border-color: var(--accent); box-shadow: var(--shadow-lg); transform: scale(1.12) rotate(-4deg); transition: transform 130ms var(--ease), opacity 130ms var(--ease); }
  .hz-ghost.is-leaving > * { opacity: .6; }
  .hz-ghost.is-settling { transition: transform 150ms var(--ease); }
  .hz-ghost.is-settling > * { transform: none; }
  .hz-ghost.is-gone > * { transform: scale(.4); opacity: 0; }
  body.hz-dragging { -webkit-user-select: none; user-select: none; cursor: grabbing; }

  .hz-msg { min-height: 20px; margin-bottom: var(--sp-2); font-size: 13px; font-weight: 600; line-height: 1.4; text-align: center; color: var(--text-2); }
  .hz-msg.is-no { color: var(--hz-wrong); }
  .hz-msg.is-go { color: var(--accent); }
  .hz-msg.is-warn { color: var(--hz-warn); }
  .hz-msg.is-win { color: var(--hz-right); }
  .hz-result { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--sp-2); width: 100%; animation: hz-pop var(--dur) var(--ease); }
  .hz-result-main { -webkit-appearance: none; appearance: none; flex: 1 1 180px; min-width: 0; display: flex; align-items: center; gap: var(--sp-3); padding: 0; font: inherit; text-align: left; color: var(--text); border: 0; background: none; cursor: pointer; }
  .hz-result-w { flex: none; font-size: 34px; line-height: 1.15; }
  .hz-result-info { min-width: 0; display: flex; flex-direction: column; }
  .hz-result-tag { font-size: 12px; font-weight: 800; color: var(--hz-right); }
  .hz-result.is-bonus .hz-result-tag { color: var(--hz-gold); }
  .hz-result-py { font-size: 13px; color: var(--text-2); }
  .hz-result-tr { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-size: 14px; font-weight: 600; line-height: 1.3; }
  .hz-result-how { margin-top: 2px; font-size: 12px; line-height: 1.35; color: var(--text-2); }
  .hz-result-acts { flex: none; display: flex; align-items: center; gap: 6px; }
  .hz-result-acts .say-btn { width: 42px; height: 42px; margin: 0; font-size: 15px; }
  .hz-tools { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--sp-2); margin-top: var(--sp-3); }
  .hz-collection { display: flex; flex-wrap: wrap; gap: 6px; }
  .hz-collection-gap { margin-top: var(--sp-3); }
  .hz-done { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; gap: var(--sp-1); padding: var(--sp-4); text-align: center; border: 1px solid var(--hz-right); border-radius: var(--r-lg); background: var(--surface); animation: hz-pop var(--dur) var(--ease); }
  .hz-done-title { font-size: 18px; font-weight: 800; }
  .hz-done-sub { font-size: 14px; font-weight: 800; color: var(--hz-gold); }
  .hz-done .hz-collection { justify-content: center; margin: var(--sp-2) 0 0; }
  .hz-done-acts { display: flex; flex-direction: column; align-items: center; gap: var(--sp-2); width: 100%; }
  .hz-missed { margin-top: var(--sp-2); }
`;

const DRAW_CSS = `
  /* ---------- Hanzi tab: drawing ---------- */
  .hz-draw-hero { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-4); margin-bottom: var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-lg); background: var(--surface); }
  .hz-draw-hero-ch { flex: none; display: grid; place-items: center; width: 64px; height: 64px; font-size: 40px; line-height: 1; color: #fff; border-radius: var(--r-md); background: var(--hz-hero); }
  .hz-draw-hero-txt { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .hz-draw-hero-txt b { font-size: 16px; }
  .hz-draw-hero-txt span { font-size: 13px; line-height: 1.45; color: var(--text-2); }
  .st-btn.hz-cta { min-height: 56px; margin-top: 0; font-size: 16px; }
  .hz-q-card.hz-draw-card { min-height: 0; padding: var(--sp-3); }
  .hz-draw-sub { display: flex; align-items: center; gap: var(--sp-2); min-height: 40px; }
  .hz-draw-sub .say-btn { width: 38px; height: 38px; margin: 0; font-size: 15px; }
  /* Practice grid (米字格): centre cross dashed, diagonals faint. */
  .hz-stage.hz-draw-stage {
    width: min(280px, 100%); height: auto; aspect-ratio: 1; margin: var(--sp-3) auto 0; font-size: 150px; border: 2px solid var(--border-strong);
    background-color: var(--surface);
    background-image:
      linear-gradient(to right, var(--border-strong) 50%, transparent 0),
      linear-gradient(to bottom, var(--border-strong) 50%, transparent 0),
      linear-gradient(to top right, transparent calc(50% - .5px), var(--border) calc(50% - .5px), var(--border) calc(50% + .5px), transparent calc(50% + .5px)),
      linear-gradient(to bottom right, transparent calc(50% - .5px), var(--border) calc(50% - .5px), var(--border) calc(50% + .5px), transparent calc(50% + .5px));
    background-size: 12px 1px, 1px 12px, 100% 100%, 100% 100%;
    background-position: center, center, center, center;
    background-repeat: repeat-x, repeat-y, no-repeat, no-repeat;
  }
  .hz-draw-note { min-height: 18px; margin-top: 6px; text-align: center; }
  .hz-draw-note:empty { display: block; }
  .hz-draw-acts { margin-top: var(--sp-1); }
  .hz-draw-result { position: relative; overflow: hidden; display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-lg); background: var(--surface); animation: hz-pop var(--dur) var(--ease); }
  .hz-draw-result-txt { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .hz-draw-result .hz-stars { justify-content: flex-start; font-size: 20px; }
  .hz-draw-verdict { font-size: 16px; font-weight: 800; }
  .hz-draw-saved { font-size: 12.5px; color: var(--text-2); }
  .hz-art { display: block; }
  .hz-art polyline { fill: none; stroke: var(--text); stroke-width: 54; stroke-linecap: round; stroke-linejoin: round; }
  .hz-art-mine { flex: none; width: 84px; height: 84px; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface-2); }
  .hz-art-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 6px; }
  .hz-art-tile { -webkit-appearance: none; appearance: none; display: flex; flex-direction: column; min-width: 0; padding: var(--sp-1) var(--sp-1) 3px; font: inherit; color: var(--text); border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); cursor: pointer; }
  .hz-art-tile .hz-art { width: 100%; height: auto; aspect-ratio: 1; }
  .hz-art-cap { display: flex; align-items: center; justify-content: space-between; padding: 0 3px; }
  .hz-art-cap b { font-size: 15px; font-weight: 500; }
  .hz-art-stars { font-size: 10px; letter-spacing: -1px; color: var(--hz-gold); }
  .hz-mine { display: flex; align-items: center; gap: var(--sp-3); }
  .hz-mine-model { display: grid; place-items: center; width: 84px; height: 84px; font-size: 58px; line-height: 1; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); }
  .hz-mine .hz-stars { font-size: 18px; }
`;

const DICT_CSS = `
  /* ---------- Hanzi tab: dictionary and detail sheet ---------- */
  .hz-search { width: 100%; min-height: var(--tap); padding: 0 var(--sp-3); margin-bottom: var(--sp-3); font: inherit; font-size: 16px; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-md); background: var(--surface); }
  .hz-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(68px, 1fr)); gap: 6px; }
  .hz-tile { -webkit-appearance: none; appearance: none; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 58px; padding: var(--sp-2) 2px; font: inherit; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); color: var(--text); cursor: pointer; }
  .hz-tile.is-learning { border-color: var(--accent); }
  .hz-tile.is-known { border-color: var(--star); background: var(--accent-soft); }
  .hz-tile-ch { font-size: 26px; line-height: 1.2; }
  .hz-tile-py { font-size: 11.5px; color: var(--text-2); }
  .hz-more { display: block; margin: var(--sp-4) auto 0; }

  .hz-word { -webkit-appearance: none; appearance: none; display: flex; align-items: center; gap: var(--sp-3); width: 100%; padding: var(--sp-2) var(--sp-3); margin-bottom: 6px; font: inherit; text-align: left; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); color: var(--text); cursor: pointer; }
  .hz-word.is-found { border-color: var(--accent); }
  .hz-word-w { flex: none; font-size: 20px; }
  .hz-word-info { display: flex; flex-direction: column; min-width: 0; }
  .hz-word-py { font-size: 12.5px; color: var(--text-2); }
  .hz-word-tr { font-size: 13.5px; line-height: 1.35; color: var(--text-2); }
  .hz-word-tag { flex: none; margin-left: auto; font-size: 13px; }

  .hz-sheet { width: min(560px, 100%); max-width: 100%; max-height: 92dvh; margin: auto auto 0; padding: 0 var(--sp-4) max(var(--sp-5), env(safe-area-inset-bottom)); border: 0; border-radius: var(--r-lg) var(--r-lg) 0 0; background: var(--bg); color: var(--text); overflow-y: auto; }
  .hz-sheet::backdrop { background: rgba(10, 10, 18, .45); }
  @media (min-width: 620px) { .hz-sheet { margin: auto; border-radius: var(--r-lg); } }
  .hz-sheet-bar { position: sticky; top: 0; z-index: 2; display: flex; gap: var(--sp-2); padding: var(--sp-3) 0 var(--sp-2); background: var(--bg); }
  .hz-sheet-x { margin-left: auto; }
  .hz-sheet-body { text-align: center; }
  .hz-sheet-body .hz-block { text-align: left; }
  .hz-strokes { display: flex; flex-direction: column; align-items: center; gap: var(--sp-2); }
  /* Hanzi Writer maps the finger in screen pixels: the stage steps out of the text zoom, like the map. */
  .hz-stage { display: flex; align-items: center; justify-content: center; width: 168px; height: 168px; font-size: 118px; line-height: 1; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); touch-action: none; zoom: calc(1 / var(--ui-scale, 1)); }
  .hz-stroke-acts { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--sp-2); }
  .hz-stroke-acts .say-btn, .hz-word-head .say-btn { margin: 0; }
  .hz-stroke-note { font-size: 12.5px; color: var(--text-2); }
  .hz-stroke-note:empty { display: none; }
  .hz-big-py { display: inline-block; margin-top: var(--sp-2); font-size: 21px; color: var(--text-2); }
  .hz-big-tr { margin-top: 2px; font-size: 17px; font-weight: 700; line-height: 1.35; }
  .hz-big-w { font-size: 52px; line-height: 1.2; }
  .hz-word-head { display: flex; align-items: center; justify-content: center; gap: var(--sp-3); }
  .hz-tag { display: inline-block; margin-top: var(--sp-2); padding: 2px var(--sp-2); font-size: 12px; font-weight: 700; color: var(--text-2); border-radius: var(--r-full); background: var(--surface-2); }
  .hz-sheet-acts { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--sp-2); margin-top: var(--sp-3); }
  .hz-sheet-acts .st-btn { flex: 1 1 130px; min-height: 48px; padding: 0 var(--sp-3); font-size: 14px; }
  .hz-parts { display: flex; flex-direction: column; gap: 6px; }
  .hz-part { -webkit-appearance: none; appearance: none; display: flex; align-items: center; gap: var(--sp-2); width: 100%; padding: 6px var(--sp-3); font: inherit; font-size: 13px; text-align: left; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); color: var(--text-2); cursor: pointer; }
  .hz-part b { flex: none; font-size: 20px; font-weight: 500; color: var(--text); }
  .hz-part-txt { min-width: 0; display: flex; flex-wrap: wrap; column-gap: 5px; }
  .hz-part-role { font-style: normal; font-weight: 700; color: var(--text); }
  .hz-part-role::after { content: ":"; }
  .hz-part-py::after { content: " ·"; }
`;

const GAMES_CSS = `
  /* ---------- Hanzi tab: quiz and games ---------- */
  .hz-game-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--sp-2); }
  .hz-game-pos { font-size: 13px; font-weight: 700; color: var(--text-2); font-variant-numeric: tabular-nums; white-space: pre; }
  .hz-prog { margin-bottom: var(--sp-3); }
  .st-prog.hz-prog { height: 8px; }
  .st-prog.hz-prog i { border-radius: inherit; background: linear-gradient(90deg, var(--accent), var(--hz-pink)); transition: width 320ms var(--ease); }
  .hz-q-card { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--sp-1); min-height: 132px; padding: var(--sp-4); text-align: center; border: 1px solid var(--border); border-radius: var(--r-lg); background: var(--surface); box-shadow: var(--shadow-sm); }
  .hz-q-card .say-btn { margin: var(--sp-2) 0 0; }
  .hz-q-tag { font-size: 12.5px; font-weight: 700; color: var(--text-2); }
  .hz-q-han { font-size: 72px; line-height: 1.15; }
  .hz-q-han-sm { font-size: 36px; line-height: 1.2; }
  .hz-q-py { font-size: 18px; color: var(--text-2); }
  .hz-q-tr { font-size: 18px; font-weight: 700; line-height: 1.35; }
  .say-btn.hz-say-big { width: 72px; height: 72px; font-size: 30px; }
  .hz-choices { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-2); margin-top: var(--sp-3); }
  .hz-choice { -webkit-appearance: none; appearance: none; min-height: 64px; padding: var(--sp-2); font: inherit; font-size: 14px; font-weight: 600; line-height: 1.3; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-md); background: var(--surface); box-shadow: 0 2px 0 var(--border-strong); cursor: pointer; transition: transform var(--dur-fast) var(--ease), box-shadow var(--dur-fast) var(--ease); }
  .hz-choice:active { transform: translateY(2px); box-shadow: none; }
  .hz-choices-pinyin .hz-choice { font-size: 18px; font-weight: 500; }
  .hz-choices-char .hz-choice, .hz-choices-sound .hz-choice { font-size: 36px; font-weight: 400; }
  .hz-choice.is-right { color: var(--hz-right); border: 2px solid var(--hz-right); box-shadow: none; }
  .hz-choice.is-wrong { color: var(--hz-wrong); border: 2px solid var(--hz-wrong); box-shadow: none; }
  .hz-choice.is-right::before { content: "✓ "; }
  .hz-choice.is-wrong::before { content: "✕ "; }
  .hz-q-reveal { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: var(--sp-3); margin-top: var(--sp-3); text-align: center; border-radius: var(--r-md); background: var(--surface-2); }
  .hz-pairs { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-2); }
  .hz-pair-col { display: flex; flex-direction: column; gap: var(--sp-2); }
  .hz-pair { -webkit-appearance: none; appearance: none; flex: 1; min-height: 64px; padding: var(--sp-2); font: inherit; font-size: 13px; font-weight: 600; line-height: 1.3; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-md); background: var(--surface); cursor: pointer; }
  .hz-pair.is-han { font-size: 30px; font-weight: 400; }
  .hz-pair.is-sel { border: 2px solid var(--accent); background: var(--accent-soft); }
  .hz-pair.is-wrong { border: 2px solid var(--hz-wrong); animation: hz-shake 320ms var(--ease); }
  .hz-pair.is-done { opacity: .25; cursor: default; }
  .is-shake { animation: hz-shake 320ms var(--ease); }
  .hz-end { position: relative; overflow: hidden; padding: var(--sp-6) 0 var(--sp-3); text-align: center; }
  .hz-end-score { font-size: 28px; font-weight: 800; }
  .hz-end-sub { font-size: 14px; font-weight: 700; color: var(--hz-gold); }
  .hz-end-menu { display: flex; margin: var(--sp-3) auto 0; }

  @keyframes hz-shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
  @keyframes hz-pop { from { opacity: 0; transform: scale(.96); } }
  @keyframes hz-win { 40% { transform: scale(1.1); } }
  @keyframes hz-pulse { 50% { transform: scale(1.06); } }
  @keyframes hz-xp { from { opacity: 0; transform: translateY(8px); } 25% { opacity: 1; } to { opacity: 0; transform: translateY(-16px); } }
  @keyframes hz-toast { from { opacity: 0; transform: translateY(-10px); } }
  @keyframes hz-fall { to { opacity: 0; transform: translateY(240px) rotate(var(--hz-spin, 200deg)); } }
  @media (min-width: 620px) { .hz-hud { top: 139px; } }
  /* Wide screens: more room, and the whole board (clues, bench, tray) fits without scrolling. */
  @media (min-width: 900px) {
    .panel[data-tab="hanzi"] { max-width: 860px; }
    .hz-clues { grid-template-columns: repeat(3, 1fr); }
    .hz-tray-lab { grid-template-columns: repeat(10, 1fr); }
    .hz-acts { grid-template-columns: repeat(3, 1fr); }
    .hz-art-grid { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); }
  }
  @media print { .panel[data-tab="hanzi"], .hz-toasts { display: none !important; } }
`;

export const HANZI_CSS = `${SHELL_CSS}${HOME_CSS}${LAB_CSS}${DRAW_CSS}${DICT_CSS}${GAMES_CSS}`;
