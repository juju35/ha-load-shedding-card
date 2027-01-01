// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

export const COMMON_STYLE = `
  :host { --ls-normal: var(--success-color, #43a047); --ls-limited: var(--warning-color, #ffa600); --ls-shed: var(--error-color, #db4437);
          --ls-waiting: var(--info-color, #1e88e5); --ls-unknown: var(--disabled-color, #9e9e9e); --ls-manual: #8e5bd0;
          --ls-tile: var(--secondary-background-color, #f1f1f1); --ls-line: color-mix(in srgb, var(--divider-color, rgba(127,127,127,.2)) 80%, transparent);
          --ls-text: var(--primary-text-color, #212121); --ls-muted: var(--secondary-text-color, #727272);
          display: block; min-width: 0; }
  :host([hide-title]) .titles .name, :host([hide-subtitle]) .titles .stats { display: none; }
  ha-card { overflow: hidden; position: relative; container-type: inline-size; }
  /* A size container has no width of its own content: in a parent sized by its content the card would fall to a
     few pixels. This empty grid gives it a natural width of 400 px without any minimum. */
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, 400px); height: 0; }
  .icon { width: 20px; height: 20px; fill: currentColor; flex: none; display: block; }
  button { all: unset; box-sizing: border-box; cursor: pointer; }
  button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
  /* --c is a state's colour, --ct the same made readable as a text. */
  .s-normal { --c: var(--ls-normal); } .s-limited { --c: var(--ls-limited); } .s-shed { --c: var(--ls-shed); }
  .s-waiting { --c: var(--ls-waiting); } .s-unknown { --c: var(--ls-unknown); }
  .s-normal, .s-limited, .s-shed, .s-waiting, .s-unknown { --ct: color-mix(in srgb, var(--c) 50%, var(--ls-text)); }
  .warning { padding: 16px; font-size: 14px; line-height: 20px; color: var(--ls-text); overflow-wrap: anywhere; }
`;

// The illustrated header: 90 px, the scene edge to edge down to its own ground, the house at the right and the title
// over the sky at its left. --house is how much of the 232 px house shows: a narrower card hides its last rooms, the
// quietest loads, and the narrowest cards keep the landscape alone.
export const HEADER_STYLE = `
  .banner { position: relative; height: 90px; overflow: hidden; --house: clamp(0px, 100cqw - 152px, 232px); --sky-text: #10273b; --sky-muted: #2f4457;
            background: linear-gradient(var(--sky-a), var(--sky-b)); }
  .banner.night { --sky-text: #ffffff; --sky-muted: #d5dde6; }
  .banner .scene { position: absolute; top: 0; left: calc(100cqw - var(--house) - 1380px); width: 1612px; height: 90px; }
  .head { position: absolute; left: 12px; top: 7px; right: calc(var(--house) + 2px); display: flex; align-items: center; gap: 10px; color: var(--sky-text); }
  .badge { width: 40px; height: 40px; flex: none; border-radius: 50%; display: grid; place-items: center; background: rgba(255,255,255,.85);
           color: color-mix(in srgb, var(--c) 75%, #10273b); }
  .night .badge { background: rgba(8,18,38,.65); color: color-mix(in srgb, var(--c) 70%, #ffffff); }
  .badge .icon { width: 24px; height: 24px; }
  .titles { flex: 1 1 0; min-width: 0; }
  .name { font-size: 15px; font-weight: 700; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .stats { font-size: 12px; line-height: 16px; color: var(--sky-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* The status pill, at the top right over the roof, at the left of the detail button. */
  .bst { box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; line-height: 18px;
         white-space: nowrap; color: #10273b; background: rgba(255,255,255,.92); }
  .night .bst { color: #ffffff; background: rgba(8,18,38,.8); }
  .bst .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--c); flex: none; }
  .bst .txt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .banner .bst { position: absolute; top: 7px; right: var(--pill-right, 10px); max-width: calc(var(--house) - var(--pill-right, 10px) - 4px); }
  .banner:has(.tool) { --pill-right: 42px; }
  .tool { position: absolute; top: 6px; right: 8px; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: #33506b; background: rgba(255,255,255,.8);
          box-shadow: inset 0 0 0 1px rgba(16,39,59,.2); }
  .tool:hover { background: rgba(255,255,255,.95); }
  .night .tool { color: #ffffff; background: rgba(8,18,38,.6); box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }
  .night .tool:hover { background: rgba(8,18,38,.8); }
  .tool .icon { width: 16px; height: 16px; }
  /* A narrow card: the pill goes under the title, in the place of the power. */
  @container (max-width: 339px) {
    .banner { --house: clamp(0px, 100cqw - 186px, 232px); }
    .banner .bst { top: 28px; right: auto; left: 62px; max-width: 122px; padding: 1px 8px; font-size: 11px; line-height: 16px; }
    .banner .head { top: 6px; } .banner .titles { align-self: flex-start; padding-top: 2px; } .banner .stats { display: none; }
  }
  @container (max-width: 259px) { .banner { --house: 0px; } .banner:has(.tool) .head { right: 40px; } .banner .bst { max-width: calc(100cqw - 70px); } }
  /* Two lines of a title and a button leave no room for the pill's label: its dot stays. */
  @container (max-width: 199px) { .banner .bst { padding: 4px; } .banner .bst .txt { display: none; } }

  /* ── Classic header (illustration: false) ── */
  .header { position: relative; display: flex; align-items: center; gap: 10px; padding: 12px 12px 0; }
  .header .badge { background: color-mix(in srgb, var(--c) 16%, transparent); color: var(--ct); }
  .header .stats { color: var(--ls-muted); }
  .header .bst { flex: 0 1 auto; min-width: 26px; background: color-mix(in srgb, var(--c) 15%, transparent); color: var(--ct); }
  .header .tool { position: static; flex: none; color: var(--ls-muted); background: none; box-shadow: inset 0 0 0 1px var(--divider-color, rgba(127,127,127,.3)); }
  .header.folded { padding-bottom: 12px; }
  @container (max-width: 299px) { .header .bst { padding: 5px; min-width: 0; } .header .bst .txt { display: none; } }
  @container (max-width: 199px) { .header { gap: 8px; } .header .bst { display: none; } }

  /* ── Animations (each one a divisor of 6 s) ── */
  .scene .flow { animation: ls-flow 1s linear infinite; }
  .scene .turn { animation: ls-turn 3s linear infinite; }
  .scene .light { animation: ls-light 3s ease-in-out infinite; }
  @keyframes ls-flow { to { stroke-dashoffset: -8; } }
  @keyframes ls-turn { to { transform: rotate(360deg); } }
  @keyframes ls-light { 50% { fill-opacity: .7; } }
  @media (prefers-reduced-motion: reduce) { .scene * { animation: none !important; } }
`;

export const CARD_STYLE = `
  .content { padding: 12px; display: flex; flex-direction: column; gap: 8px; color: var(--ls-text); font-size: 13px; line-height: 18px; }
  .sm { font-size: 12px; line-height: 16px; color: var(--ls-muted); }
  .line { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 12px; }
  .big { font-size: 22px; font-weight: 700; line-height: 28px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .big + span { font-weight: 500; }
  .gauge { position: relative; height: 12px; margin: 4px 0 6px; border-radius: 6px; background: color-mix(in srgb, var(--ls-text) 14%, transparent); }
  .gauge.old { background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--ls-text) 26%, transparent) 0 5px, color-mix(in srgb, var(--ls-text) 9%, transparent) 5px 10px); }
  .gauge > b { display: block; height: 100%; min-width: 12px; border-radius: 6px; background: var(--c); }
  .gauge > i { position: absolute; top: -3px; width: 2px; height: 18px; margin-left: -1px; background: var(--ls-text); }
  .tile { box-sizing: border-box; display: flex; width: 100%; gap: 8px; padding: 10px; border-radius: 10px; background: var(--ls-tile); min-width: 0; }
  button.tile:hover { background: color-mix(in srgb, var(--c) 8%, var(--ls-tile)); }
  .rank { flex: none; width: 18px; text-align: center; font-weight: 700; line-height: 34px; color: var(--ls-muted); font-variant-numeric: tabular-nums; }
  .col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 4px 8px; }
  .who { flex: 1 1 0; min-width: 0; }
  .nm { display: block; font-size: 14px; font-weight: 600; line-height: 18px; overflow-wrap: anywhere; }
  .now { display: block; font-size: 12px; line-height: 16px; color: var(--ct); overflow-wrap: anywhere; }
  .chip { flex: none; max-width: 100%; box-sizing: border-box; padding: 2px 9px; border-radius: 12px; font-size: 12px; font-weight: 600; line-height: 18px;
          background: color-mix(in srgb, var(--c) 16%, transparent); color: var(--ct); }
  .s-unknown .chip { padding: 1px 8px; background: none; border: 1px dashed color-mix(in srgb, var(--ls-text) 45%, transparent); color: var(--ls-muted); }
  .facts { display: grid; grid-template-columns: fit-content(40%) minmax(0, 1fr); gap: 3px 10px; font-size: 12px; line-height: 16px; }
  .facts > :nth-child(odd), .facts .none { color: var(--ls-muted); }
  .facts > * { overflow-wrap: anywhere; } .facts em { font-style: italic; }
  .own { display: block; } .own .now { font-weight: 600; } .own .gauge { display: block; height: 8px; margin: 3px 0 2px; } .own .gauge > b { min-width: 8px; } .own .gauge > i { height: 14px; }
  .cells { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } .cells .sm:empty::before { content: "\\a0"; }
  @container (max-width: 399px) { .cells { grid-template-columns: minmax(0, 1fr); } }
  .manual { align-items: center; gap: 10px; background: none; border: 1px solid color-mix(in srgb, var(--ls-text) 18%, transparent); }
  .manual .icon { color: var(--ls-manual); }
  .fold { padding: 0 2px; }
  .foldhd { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 32px; font-weight: 600; }
  .foldhd .icon { color: var(--ls-muted); transition: transform .2s ease; }
  .foldhd[aria-expanded="false"] .icon { transform: rotate(-90deg); }
  @media (prefers-reduced-motion: reduce) { .foldhd .icon { transition: none; } }
  .lanes { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
  .axis { position: relative; height: 16px; margin: 0 10px; font-size: 11px; line-height: 16px; color: var(--ls-muted); }
  .axis span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
  .axis span:first-child { transform: none; } .axis span:last-child { transform: translateX(-100%); }
  .axis .at { font-weight: 700; color: var(--ls-text); }
  .lane { flex-direction: column; gap: 6px; }
  .lane .line { flex-wrap: nowrap; } .lane .line > .nm { flex: 1 1 auto; } .lane .line > .now { flex: 0 1 auto; text-align: right; font-weight: 600; }
  .track { position: relative; height: 20px; }
  .track::before { content: ""; position: absolute; inset: 0 0 5px; border-radius: 3px; background: color-mix(in srgb, var(--ls-text) 10%, transparent); }
  .seg { position: absolute; top: 0; height: 15px; min-width: 1px; background: color-mix(in srgb, var(--c) 78%, var(--ls-tile)); }
  .hatch { background: repeating-linear-gradient(135deg, var(--c) 0 3px, var(--ls-tile) 3px 6px); }
  .over { position: absolute; bottom: 0; right: 0; height: 3px; background: var(--ls-manual); }
  .mark { position: absolute; top: -3px; width: 2px; height: 20px; margin-left: -1px; background: var(--ls-text); }
  .legend { display: flex; flex-wrap: wrap; gap: 4px 12px; padding: 0 2px; font-size: 12px; line-height: 16px; color: var(--ls-muted); }
  .legend span { display: inline-flex; align-items: center; gap: 5px; }
  .legend i { width: 12px; height: 8px; border-radius: 2px; background: var(--c); }
  .legend i.hatch { background: repeating-linear-gradient(135deg, var(--c) 0 2px, transparent 2px 4px); }
  @container (max-width: 319px) { .top { flex-wrap: wrap; } .top .who { flex-basis: 100%; } .lane .line { flex-wrap: wrap; } .lane .line > .now { text-align: left; } .axis .mid { display: none; } }
`;
