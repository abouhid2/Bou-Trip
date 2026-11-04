// =====================================================================
// hanzi-theme.mjs: styles of the Hanzi tab. Built on the app's tokens.
// =====================================================================
export const HANZI_CSS = `
  /* ---------- Hanzi tab ---------- */
  body[data-view="hanzi"] .rail, body[data-view="hanzi"] .legend, body[data-view="hanzi"] .dec-bar { display: none; }
  .panel[data-tab="hanzi"] { max-width: 640px; margin: 0 auto; }
  #hanzi {
    --hz-right: #12855b; --hz-wrong: #cf3f3f;
    --hz-font: "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", var(--font);
  }
  :root[data-theme="dark"] #hanzi { --hz-right: #3ccf97; --hz-wrong: #ff8080; }
  #hanzi [lang="zh-CN"] { font-family: var(--hz-font); }
  .hz-load { padding: var(--sp-6) 0; text-align: center; color: var(--text-2); font-size: 14px; }
  .hz-load .hz-retry { margin-top: var(--sp-4); }
  .hz-retry[hidden], .hz-app[hidden], .hz-load[hidden], .hz-pane[hidden] { display: none; }

  .hz-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--sp-1); margin-bottom: var(--sp-3); }
  .hz-stat { display: flex; flex-direction: column; align-items: center; gap: 1px; text-align: center; }
  .hz-stat b { font-size: 17px; font-variant-numeric: tabular-nums; color: var(--text); }
  .hz-stat span { font-size: 11px; line-height: 1.2; color: var(--text-2); }

  .hz-views { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; padding: 3px; margin-bottom: var(--sp-4); border-radius: var(--r-md); background: var(--surface-2); }
  .hz-view { -webkit-appearance: none; appearance: none; font: inherit; font-size: 14px; font-weight: 700; min-height: 44px; border: 0; border-radius: var(--r-sm); background: none; color: var(--text-2); cursor: pointer; }
  .hz-view[aria-pressed="true"] { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }

  .hz-search { width: 100%; min-height: var(--tap); padding: 0 var(--sp-3); margin-bottom: var(--sp-3); font: inherit; font-size: 16px; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-md); background: var(--surface); }
  .hz-chips { display: flex; gap: 6px; overflow-x: auto; margin: 0 calc(-1 * var(--sp-4)) var(--sp-3); padding: 2px var(--sp-4); scrollbar-width: none; }
  .hz-chips::-webkit-scrollbar { display: none; }
  .hz-chip { -webkit-appearance: none; appearance: none; flex: none; font: inherit; font-size: 13px; font-weight: 600; min-height: 44px; padding: 0 var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-full); background: var(--surface); color: var(--text-2); cursor: pointer; }
  .hz-chip[aria-pressed="true"] { background: var(--text); border-color: var(--text); color: var(--bg); }
  .hz-count, .hz-empty { font-size: 13px; color: var(--text-2); margin-bottom: var(--sp-2); }
  .hz-h { font-size: 13px; font-weight: 700; color: var(--text-2); margin: var(--sp-4) 0 var(--sp-2); }

  .hz-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(68px, 1fr)); gap: 6px; }
  .hz-tile { -webkit-appearance: none; appearance: none; position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: var(--sp-2) 2px; font: inherit; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); color: var(--text); cursor: pointer; }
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

  .hz-sheet { width: min(560px, 100%); max-width: 100%; max-height: 92dvh; margin: auto auto 0; padding: 0 var(--sp-4) max(var(--sp-5), env(safe-area-inset-bottom)); border: 0; border-radius: var(--r-lg) var(--r-lg) 0 0; background: var(--bg); color: var(--text); overflow-y: auto; }
  .hz-sheet::backdrop { background: rgba(10, 10, 18, .45); }
  @media (min-width: 620px) { .hz-sheet { margin: auto; border-radius: var(--r-lg); } }
  .hz-sheet-bar { position: sticky; top: 0; z-index: 2; display: flex; gap: var(--sp-2); padding: var(--sp-3) 0 var(--sp-2); background: var(--bg); }
  .hz-sheet-x { margin-left: auto; }
  .hz-sheet-body { text-align: center; }
  .hz-sheet-body .hz-block { text-align: left; }
  .hz-strokes { display: flex; flex-direction: column; align-items: center; gap: var(--sp-2); }
  .hz-stage { display: flex; align-items: center; justify-content: center; width: 168px; height: 168px; font-size: 118px; line-height: 1; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); touch-action: none; }
  .hz-stroke-acts { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--sp-2); }
  .hz-stroke-acts .say-btn, .hz-word-head .say-btn { margin: 0; }
  .hz-stroke-note { font-size: 12.5px; color: var(--text-2); }
  .hz-stroke-note:empty { display: none; }
  .hz-big-py { margin-top: var(--sp-2); font-size: 21px; color: var(--text-2); }
  .hz-big-tr { margin-top: 2px; font-size: 17px; font-weight: 700; line-height: 1.35; }
  .hz-big-w { font-size: 52px; line-height: 1.2; }
  .hz-word-head { display: flex; align-items: center; justify-content: center; gap: var(--sp-3); }
  .hz-tag { display: inline-block; margin-top: var(--sp-2); padding: 2px var(--sp-2); font-size: 12px; font-weight: 700; color: var(--text-2); border-radius: var(--r-full); background: var(--surface-2); }
  .hz-sheet-acts { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--sp-2); margin-top: var(--sp-3); }
  .hz-hint { font-size: 13.5px; line-height: 1.45; color: var(--text-2); margin-bottom: var(--sp-2); }
  .hz-parts { display: flex; flex-direction: column; gap: 6px; }
  .hz-part { -webkit-appearance: none; appearance: none; display: flex; align-items: center; gap: var(--sp-2); width: 100%; padding: 6px var(--sp-3); font: inherit; font-size: 13px; text-align: left; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); color: var(--text-2); cursor: pointer; }
  .hz-part b { flex: none; font-size: 20px; font-weight: 500; color: var(--text); }

  .hz-bench { display: flex; justify-content: center; gap: var(--sp-2); min-height: 68px; margin: var(--sp-2) 0; }
  .hz-slot { -webkit-appearance: none; appearance: none; display: flex; align-items: center; justify-content: center; width: 64px; height: 64px; font: inherit; font-size: 32px; color: var(--muted); border: 2px dashed var(--border-strong); border-radius: var(--r-md); background: none; }
  .hz-slot.is-full { color: var(--text); border: 2px solid var(--accent); background: var(--accent-soft); }
  .hz-status { text-align: center; font-size: 13px; font-weight: 600; color: var(--text-2); margin-bottom: var(--sp-2); }
  .hz-msg { text-align: center; font-size: 13px; line-height: 1.4; margin-bottom: var(--sp-2); }
  .hz-msg.is-no { color: var(--hz-wrong); }
  .hz-msg.is-go { color: var(--accent); }
  .hz-found { -webkit-appearance: none; appearance: none; display: flex; flex-direction: column; align-items: center; gap: 1px; width: 100%; padding: var(--sp-3); margin-bottom: var(--sp-3); font: inherit; color: var(--text); border: 1px solid var(--hz-right); border-radius: var(--r-md); background: var(--surface); cursor: pointer; animation: hz-pop var(--dur) var(--ease); }
  .hz-found-tag { font-size: 12px; font-weight: 700; color: var(--hz-right); }
  .hz-found-w { font-size: 34px; line-height: 1.25; }
  .hz-found-py { font-size: 14px; color: var(--text-2); }
  .hz-found-tr { font-size: 14px; font-weight: 600; line-height: 1.35; }
  .hz-tray { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--sp-2); margin-top: var(--sp-2); }
  .hz-piece { -webkit-appearance: none; appearance: none; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 68px; padding: var(--sp-1); font: inherit; color: var(--text); border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); box-shadow: var(--shadow-sm); cursor: pointer; }
  .hz-piece:disabled { opacity: .3; cursor: default; }
  .hz-piece-ch { font-size: 28px; line-height: 1.2; }
  .hz-piece-py { font-size: 11.5px; color: var(--text-2); }
  .hz-piece.is-hint { border-color: var(--star); box-shadow: 0 0 0 2px var(--star); }
  .hz-piece.is-wrong { border-color: var(--hz-wrong); animation: hz-shake 320ms var(--ease); }
  .hz-tools { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--sp-2); margin-top: var(--sp-3); }
  .hz-collection { display: flex; flex-wrap: wrap; gap: 6px; }

  .hz-game-card { -webkit-appearance: none; appearance: none; display: flex; align-items: center; gap: var(--sp-3); width: 100%; padding: var(--sp-3); margin-bottom: var(--sp-2); font: inherit; text-align: left; color: var(--text); border: 1px solid var(--border); border-radius: var(--r-md); background: var(--surface); cursor: pointer; }
  .hz-game-card:disabled { opacity: .6; cursor: default; }
  .hz-game-ico { flex: none; font-size: 24px; }
  .hz-game-txt { display: flex; flex-direction: column; gap: 1px; }
  .hz-game-txt b { font-size: 15px; }
  .hz-game-txt span { font-size: 13px; line-height: 1.35; color: var(--text-2); }
  .hz-game-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--sp-2); }
  .hz-game-pos { font-size: 13px; font-weight: 700; color: var(--text-2); font-variant-numeric: tabular-nums; white-space: pre; }
  .hz-prog { margin-bottom: var(--sp-3); }
  .hz-q-card { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--sp-1); min-height: 132px; padding: var(--sp-4); text-align: center; border: 1px solid var(--border); border-radius: var(--r-lg); background: var(--surface); }
  .hz-q-card .say-btn { margin: var(--sp-2) 0 0; }
  .hz-q-tag { font-size: 12.5px; font-weight: 700; color: var(--text-2); }
  .hz-q-han { font-size: 72px; line-height: 1.15; }
  .hz-q-han-sm { font-size: 36px; line-height: 1.2; }
  .hz-q-py { font-size: 18px; color: var(--text-2); }
  .hz-q-tr { font-size: 18px; font-weight: 700; line-height: 1.35; }
  .say-btn.hz-say-big { width: 72px; height: 72px; font-size: 30px; }
  .hz-choices { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-2); margin-top: var(--sp-3); }
  .hz-choice { -webkit-appearance: none; appearance: none; min-height: 64px; padding: var(--sp-2); font: inherit; font-size: 14px; font-weight: 600; line-height: 1.3; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-md); background: var(--surface); cursor: pointer; }
  .hz-choices-pinyin .hz-choice { font-size: 18px; font-weight: 500; }
  .hz-choices-char .hz-choice, .hz-choices-sound .hz-choice { font-size: 36px; font-weight: 400; }
  .hz-choice.is-right { color: var(--hz-right); border: 2px solid var(--hz-right); }
  .hz-choice.is-wrong { color: var(--hz-wrong); border: 2px solid var(--hz-wrong); }
  .hz-choice.is-right::before { content: "✓ "; }
  .hz-choice.is-wrong::before { content: "✕ "; }
  .hz-q-reveal { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: var(--sp-3); margin-top: var(--sp-3); text-align: center; border-radius: var(--r-md); background: var(--surface-2); }
  .st-btn.hz-go { display: block; flex: none; width: 100%; max-width: none; min-height: var(--tap); margin-top: var(--sp-3); }
  .hz-pairs { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-2); }
  .hz-pair-col { display: flex; flex-direction: column; gap: var(--sp-2); }
  .hz-pair { -webkit-appearance: none; appearance: none; flex: 1; min-height: 64px; padding: var(--sp-2); font: inherit; font-size: 13px; font-weight: 600; line-height: 1.3; color: var(--text); border: 1px solid var(--border-strong); border-radius: var(--r-md); background: var(--surface); cursor: pointer; }
  .hz-pair.is-han { font-size: 30px; font-weight: 400; }
  .hz-pair.is-sel { border: 2px solid var(--accent); background: var(--accent-soft); }
  .hz-pair.is-wrong { border: 2px solid var(--hz-wrong); animation: hz-shake 320ms var(--ease); }
  .hz-pair.is-done { opacity: .25; cursor: default; }
  .is-shake { animation: hz-shake 320ms var(--ease); }
  .hz-end { padding: var(--sp-6) 0 var(--sp-3); text-align: center; }
  .hz-end-score { font-size: 28px; font-weight: 800; }
  .hz-end-sub { font-size: 14px; color: var(--text-2); }
  .hz-end-menu { display: block; margin: var(--sp-3) auto 0; }
  .hz-credits { margin-top: var(--sp-6); font-size: 11.5px; line-height: 1.5; color: var(--text-2); }
  @keyframes hz-shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
  @keyframes hz-pop { from { opacity: 0; transform: scale(.96); } }
  @media (prefers-reduced-motion: reduce) { .hz-found, .hz-piece.is-wrong, .hz-pair.is-wrong, .is-shake { animation: none; } }
  @media print { .panel[data-tab="hanzi"] { display: none !important; } }
`;
