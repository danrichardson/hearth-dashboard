import { css } from "lit";
export const styles = css`
  :host {
    display: block;
    height: var(--hearth-h, calc(100dvh - var(--hearth-top, var(--header-height, 56px))));
    min-height: 320px;
    font-family: "Bricolage Grotesque", system-ui, sans-serif;
    font-optical-sizing: auto;
    -webkit-tap-highlight-color: transparent;
  }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; border: 0; margin: 0; padding: 0; background: none; cursor: pointer; }
  button:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }

  .hearth {
    position: relative;
    height: 100%;
    padding: 10px;
    gap: 10px;
    background: var(--ground);
    font-size: 15px;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
    display: grid;
    overflow: hidden;
  }
  .hearth.stack { grid-template-columns: minmax(0, 1fr); }
  .hearth.rail { grid-template-columns: 360px minmax(0, 1fr); }
  .hearth.rail.tall { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .hearth.tall .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 150px; }
  .hearth.tall .tiles > .tile:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .tiles { display: flex; flex-direction: column; gap: 10px; min-height: 0; }
  .hearth.bare { display: flex; align-items: center; justify-content: center; }
  .nothing { margin: 0; padding: 0 24px; max-width: 34em; text-align: center; color: var(--ink); opacity: 0.72; }

  .tile {
    position: relative;
    flex: 1 1 0;
    min-height: 0;
    border-radius: 26px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8px;
    background: var(--bg);
    color: var(--ink);
    overflow: hidden;
    transition: background-color 250ms ease, color 250ms ease, transform 140ms ease-out;
  }
  .rail .tile { border-radius: 22px; padding: 14px 16px; }
  .tile:has(> .hit:active) { transform: scale(0.98); transition-duration: 250ms, 250ms, 80ms; }
  .hit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
  .hit:focus-visible { outline-offset: -4px; }
  .top, .bottom { position: relative; z-index: 1; pointer-events: none; }
  .top { display: flex; justify-content: space-between; align-items: center; font-weight: 600; min-height: 20px; }
  .name { opacity: 0.92; }
  .bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .words { min-width: 0; flex: 1 1 auto; }
  .head { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.08; white-space: nowrap; overflow: hidden; }
  .rail .head { font-size: 23px; }
  .head.f1 { font-size: 21px; }
  .head.f2 { font-size: 19px; }
  .head.wrap { font-size: 19px; white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .sub { margin-top: 5px; opacity: 0.92; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .sub:empty { display: none; }

  .meter { display: flex; align-items: center; gap: 7px; }
  .tcov { position: relative; width: 64px; height: 64px; margin: -4px -4px -42px 0; border-radius: 12px; overflow: hidden; flex: none; background: var(--track); }
  .tcov img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .meter .tr { width: 46px; height: 8px; border-radius: 4px; overflow: hidden; display: block; background: var(--track); }
  .meter .fl { display: block; height: 100%; border-radius: 4px; background: var(--ink); transition: width 250ms ease; }

  .ctl { pointer-events: auto; position: relative; z-index: 2; flex: none; transition: transform 140ms ease-out; }
  .ctl:active { transform: scale(0.94); transition-duration: 80ms; }
  .stepper { display: flex; align-items: center; height: 44px; border-radius: 999px; background: var(--track); }
  .stepper button { width: 44px; height: 44px; font-size: 20px; border-radius: 999px; }
  .stepper b { font-size: 18px; min-width: 2.2em; text-align: center; }
  .stepper .sv { width: auto; min-width: 48px; padding: 0 2px; font-size: 18px; font-weight: 700; }
  .stepper .sv small { font-size: 12px; white-space: nowrap; }
  .stepper.pend .sv { box-shadow: inset 0 0 0 2px var(--ink); }
  .play { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--ink); }
  .play .tri { display: block; margin-left: 4px; width: 0; height: 0; border-style: solid; border-width: 10px 0 10px 16px; border-color: transparent transparent transparent var(--bg); }
  .play .bars { display: flex; gap: 5px; }
  .play .bars i { width: 5px; height: 18px; border-radius: 2px; background: var(--bg); }
  .chip { display: flex; align-items: center; height: 44px; padding: 0 16px; border-radius: 999px; font-weight: 700; background: var(--track); color: var(--ink); }
  .chip.inv { background: var(--ink); color: var(--bg); }
  .chip .more { margin-left: 6px; font-weight: 600; opacity: 0.75; }

  .wall .stepper, .wall .chip { height: 56px; }
  .wall .stepper button { width: 56px; height: 56px; }
  .wall .play { width: 60px; height: 60px; }

  .stage {
    container-type: size;
    container-name: stage;
    min-height: 0;
    border-radius: 22px;
    padding: 30px 32px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 16px;
    background: var(--bg);
    color: var(--ink);
    transition: background-color 250ms ease;
  }
  .stage.rest { position: relative; isolation: isolate; overflow: hidden; }
  .pics { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  .pics img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 3s ease; }
  .pics img.on { opacity: 1; }
  .pics::after { content: ""; position: absolute; inset: 0; z-index: 2; background: var(--veil); }
  .clock { font-size: min(120px, 17cqh, 20cqw); font-weight: 700; letter-spacing: -0.04em; line-height: 0.95; }
  .date { margin-top: 10px; font-size: min(24px, 4cqh); font-weight: 600; opacity: 0.92; }
  .label { font-weight: 600; opacity: 0.92; margin-bottom: 10px; }
  .label.pin { display: inline-flex; align-items: center; min-height: 44px; margin: -13px 0 -3px -12px; padding: 0 12px; border-radius: 999px; }
  .label.pin::after { content: ""; width: 7px; height: 7px; margin: -4px 0 0 10px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(45deg); opacity: 0.8; }
  .label.pin:active { background: var(--raise); }
  .rtop { display: block; align-self: flex-start; text-align: left; border-radius: 18px; }
  .rmid { transition: opacity 260ms ease, visibility 0s; }
  .rmid.hid { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 260ms ease, visibility 0s 260ms; }
  .stage.rest.pic .fav:not(.on) { background: var(--card); }
  .stage.rest.pic .fav, .stage.rest.pic .hours { box-shadow: var(--lift); }
  .stage.rest.pic .dy { box-shadow: var(--ring, 0 0 #0000), var(--lift); }
  .stage.rest.pic .dy.on { --ring: inset 0 0 0 3px var(--di, var(--ink)); }
  .stage.rest.pic .rtop, .stage.rest.pic .label, .stage.rest.pic .wx > button { text-shadow: 0 0 2px var(--glow), 0 1px 10px var(--glow); }
  .stage.rest.pic .rtop, .stage.rest.pic .label.pin, .stage.rest.pic .wx > button { position: relative; }
  .stage.rest.pic .rtop::before, .stage.rest.pic .label.pin::before, .stage.rest.pic .wx > button::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border-radius: 999px; background: var(--pool); box-shadow: 0 0 0 26px var(--pool); filter: blur(22px); }
  .favs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
  .fav { border-radius: 18px; padding: 6px 6px 10px; display: flex; flex-direction: column; gap: 8px; min-height: 44px; min-width: 0; text-align: left; background: var(--raise); transition: transform 140ms ease-out, background-color 250ms ease; }
  .fav:active { transform: scale(0.96); transition-duration: 80ms; }
  .fav.on { background: var(--fbg); color: var(--fink); }
  .cov { position: relative; display: block; aspect-ratio: 1; max-height: 14cqh; border-radius: 12px; overflow: hidden; background: var(--cov); }
  .cov img { position: absolute; inset: 0; margin: auto; max-width: 100%; max-height: 100%; border-radius: inherit; }
  img.art.gone { visibility: hidden; }
  .fav span:last-child { font-size: 13px; font-weight: 600; padding: 0 2px; line-height: 1.2; hyphens: auto; -webkit-hyphens: auto; overflow-wrap: break-word; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .wx { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: end; column-gap: 36px; }
  .wx > .hwrap { grid-column: 1 / -1; display: grid; grid-template-rows: 0fr; transition: grid-template-rows 300ms cubic-bezier(0.2, 0.8, 0.2, 1); }
  .wx > .hwrap.on { grid-template-rows: 1fr; }
  .hwrap > div { min-height: 0; overflow: hidden; margin: 0 -30px; padding: 0 30px; }
  .hours { margin-bottom: 10px; border-radius: 18px; padding: 10px 14px 8px; background: var(--db, var(--raise)); color: var(--di, inherit); display: flex; flex-direction: column; gap: 6px; }
  .hf { font-size: 15px; font-weight: 600; opacity: 0.92; }
  .hg { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; text-align: center; }
  .hr { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; }
  .ht { font-size: 13px; font-weight: 600; opacity: 0.92; white-space: nowrap; }
  .hr .wg { width: 26px; height: 26px; margin: 2px 0; }
  .hr .c { font-size: 12px; line-height: 30px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .hr b { font-size: 17px; line-height: 1.2; }
  .hp { font-size: 12px; min-height: 1.2em; opacity: 0.92; }
  button.dy { width: 100%; transition: background-color 250ms ease, color 250ms ease, box-shadow 150ms ease, transform 140ms ease-out; }
  button.dy:active { transform: scale(0.96); transition-duration: 80ms; }
  .dy.on { box-shadow: inset 0 0 0 3px var(--di, var(--ink)); }
  .wx > button { display: flex; align-items: center; gap: 14px; padding-bottom: 6px; text-align: left; }
  .wx .deg { font-size: min(64px, 9cqh); font-weight: 700; letter-spacing: -0.03em; line-height: 1; }
  .wx .cond { font-size: 19px; line-height: 1.35; display: flex; flex-direction: column; gap: 2px; white-space: nowrap; }
  .wx .cond > span { opacity: 0.92; }
  .wx .cond .wg { width: 34px; height: 34px; stroke-width: 1.5; }
  .fc { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; text-align: center; }
  .dy { padding: 12px 4px 13px; border-radius: 18px; background: var(--db, var(--raise)); color: var(--di, inherit); display: flex; flex-direction: column; align-items: center; min-width: 0; transition: background-color 250ms ease, color 250ms ease; }
  .dy .d { font-weight: 600; opacity: 0.92; }
  .dy .wg { width: 30px; height: 30px; margin: 4px 0 2px; }
  .dy .c { margin: 4px 0 2px; line-height: 30px; opacity: 0.92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .dy .hi { font-size: 20px; font-weight: 700; line-height: 1.3; }
  .dy .lo { opacity: 0.92; }
  .fc.pd { gap: 5px; font-size: 12px; margin: 0 0 8px; }
  .fc.pd .dy { padding: 6px 2px 7px; border-radius: 12px; }
  .fc.pd .wg { width: 22px; height: 22px; margin: 2px 0 1px; }
  .fc.pd .c { line-height: 22px; margin: 2px 0 1px; }
  .fc.pd .hi { font-size: 15px; line-height: 1.2; }
  .wg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; overflow: visible; display: block; }
  .wg .solid { fill: currentColor; }
  .wg .bgf { fill: var(--gbg, none); }
  .wg .ns { vector-effect: non-scaling-stroke; }
  .fig .big:has(.fsky) { display: flex; align-items: center; gap: 8px; }
  .fsky .wg { width: 26px; height: 26px; }

  .stack .tile { transition: background-color 250ms ease, color 250ms ease, transform 140ms ease-out, flex 220ms ease-out, padding 220ms ease-out, border-radius 220ms ease-out; }
  .tiles { --bar: 56px; }
  .tile.shut { flex: 0 0 var(--bar); padding: 0 16px; border-radius: 22px; flex-direction: row; align-items: center; gap: 12px; }
  .k1 > .tile.open { gap: 8px; }
  .k1 .ohead { gap: 6px; }
  .k1 .ohrow { gap: 8px; }
  .k1 .hmap { gap: 4px; }
  .k1 .floor { padding: 3px; gap: 3px; }
  .k1 .etop, .k1 .figs { gap: 6px; }
  .k1 .eview { gap: 8px; }
  .stack .tile.open { transition: background-color 250ms ease, color 250ms ease, transform 140ms ease-out, flex 220ms ease-out, border-radius 220ms ease-out; }
  .tile.open.fit > * { flex: none !important; }
  .tiles.k2 { --bar: 44px; }
  .wall .tiles.k2 { --bar: 56px; }

  .k3 > .tile.open { padding: 10px; }
  .k4 > .tile.open .ohead > .top { display: none; }
  .k4 > .tile.open .ohead { min-height: 44px; }
  .tile.shut .name { position: relative; z-index: 1; pointer-events: none; font-weight: 600; flex: none; }
  .bhead { position: relative; z-index: 1; pointer-events: none; font-size: 17px; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .tile.open { justify-content: flex-start; gap: 12px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
  .tile.open > *, .stage.eopen > * { animation: hearth-in 220ms ease-out both; }
  @keyframes hearth-in { from { opacity: 0; } to { opacity: 1; } }
  .stage.rest { animation: hearth-in 220ms ease-out both; }
  .hearth.rail > .stage.rest, .hearth.rail > .stage.eopen > * { animation: none; }
  .ghost, .ghost * { animation: none !important; }

  .ohrow { display: flex; flex-direction: column; gap: 12px; flex: none; }
  .stage .ohrow { flex-direction: row; align-items: flex-end; justify-content: space-between; gap: 20px; }
  .t-climate .ohrow { flex-direction: row; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .ohead { position: relative; display: flex; flex-direction: column; gap: 12px; text-align: left; width: 100%; min-width: 0; flex: 1 1 auto; border-radius: 12px; }
  .ohit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
  .ohead .top, .ohead .words { position: relative; z-index: 1; pointer-events: none; }
  .ohead .words { width: 100%; }
  .band { display: flex; align-items: center; gap: 10px; flex: none; }
  .band .ctl { pointer-events: auto; }
  .chip.mode { gap: 8px; }
  .chip.sel .chev, .chip .chev { font-weight: 700; }
  .stage.eopen .ohead .head { font-size: 34px; }
  .stage.eopen .ohead .head.f1 { font-size: 30px; }
  .stage.eopen .ohead .head.f2, .stage.eopen .ohead .head.wrap { font-size: 26px; }
  .stage.eopen .ohead .sub { margin-top: 6px; font-size: 17px; }

  .stage.eopen { padding: 24px; justify-content: flex-start; gap: 18px; overflow-y: auto; scrollbar-width: none; }

  .eview { display: flex; flex-direction: column; gap: 10px; flex: 1 1 auto; min-height: 0; }
  .etop { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; flex: none; }
  .fig:is(.cost, .pk) { grid-column: 1 / -1; flex-direction: row; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 14px 16px 15px; }
  .cw { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .fig:is(.cost, .pk) .big { font-size: 44px; letter-spacing: -0.03em; }
  .fig:is(.cost, .pk) .big.none { font-size: 22px; line-height: 44px; letter-spacing: 0; }
  .fig:is(.cost, .pk) .big.f1 { font-size: 38px; }
  .fig:is(.cost, .pk) .big.f2 { font-size: 33px; }
  .fig:is(.cost, .pk) .note { font-size: 15px; }
  .wk { display: flex; align-items: flex-end; gap: 5px; height: 52px; flex: none; }
  .wk i { display: block; width: 9px; border-radius: 2px; background: var(--ink); opacity: 0.4; }
  .wk i.today { opacity: 1; }
  .stage .etop { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 10px; }
  .stage .fig:is(.cost, .pk) { grid-column: 1; grid-row: 1 / span 2; padding: 18px 20px 20px; }
  .stage .fig:is(.cost, .pk) .big { font-size: 64px; }
  .stage .fig:is(.cost, .pk) .big.f1 { font-size: 56px; }
  .stage .fig:is(.cost, .pk) .big.f2 { font-size: 48px; }
  .stage .fig:is(.cost, .pk) .note { font-size: 17px; }
  .stage .wk { height: 88px; gap: 7px; }
  .stage .wk i { width: 14px; border-radius: 3px; }
  .stage .etop .fig:not(.cost, .pk) { padding: 14px 16px; }
  .stage .etop .fig:not(.cost, .pk) .big { font-size: 30px; }
  .stage .etop .fig:not(.cost, .pk) .note { font-size: 15px; }
  .stage .etop.pk .fig.cost { grid-row: 1; }
  .stage .etop.pk .fig.pk { grid-column: 1; grid-row: 2; }
  .stage .etop.pk .fig:is(.cost, .pk) { padding: 14px 20px 15px; }
  .stage .etop.pk .fig:is(.cost, .pk) .big { font-size: 44px; }
  .stage .etop.pk .fig:is(.cost, .pk) .big.f1 { font-size: 38px; }
  .stage .etop.pk .fig:is(.cost, .pk) .big.f2 { font-size: 33px; }
  .stage .etop.pk .wk { height: 52px; gap: 6px; }
  .fig.pk .note { white-space: normal; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
  .fig.pk .cw { flex: 1 1 auto; }
  .wk.pkm { align-items: flex-end; }
  .wk.pkm i { height: 40%; min-height: 8px; opacity: 1; }
  .wk.pkm i.g-fair { opacity: 0.5; }
  .wk.pkm i.g-poor { background: transparent; box-shadow: inset 0 0 0 2px var(--ink); }
  .wk.pkm i.g-none { opacity: 0.2; }
  .fig.pk.attn { box-shadow: inset 0 0 0 2px var(--redink); background-image: radial-gradient(130% 150% at 50% 100%, rgba(232, 86, 70, 0.4), rgba(232, 86, 70, 0.1) 55%, transparent 80%); }
  .fig.pk.attn.sel { background-image: none; }
  .kq .etop.pk .fig:is(.cost, .pk) { padding: 9px 14px 10px; }
  .kq .etop.pk .cw { gap: 3px; }
  .kq .etop.pk .fig:is(.cost, .pk) .big { font-size: 30px; }
  .kq .etop.pk .fig:is(.cost, .pk) .big.f1 { font-size: 27px; }
  .kq .etop.pk .fig:is(.cost, .pk) .big.f2 { font-size: 24px; }
  .kq .etop.pk .fig:is(.cost, .pk) .note { font-size: 13px; }
  .kq .etop.pk .wk { height: 32px; }
  .stage .etop.nc { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .etop.one .fig:not(.cost, .pk) { grid-column: 1 / -1; }
  .stage .etop.one:not(.nc) .fig:not(.cost, .pk) { grid-column: 2; grid-row: 1 / span 2; }

  .flow { position: relative; flex: 1 1 auto; min-height: 190px; container-type: inline-size; }
  .flow svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .flow path { fill: none; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .flow path.on { stroke: var(--ink); stroke-width: 3; stroke-dasharray: 1 7; }
  .flow path.off { stroke: var(--track); stroke-width: 2; }
  .pill { position: absolute; width: 28%; height: 30%; min-height: 56px; border-radius: 18px; padding: 10px 14px 11px; display: flex; flex-direction: column; justify-content: space-between; line-height: 1.1; text-align: left; background: var(--panel); white-space: nowrap; }
  .pill span { font-size: 13px; font-weight: 600; opacity: 0.92; }
  .pill b { font-size: 22px; letter-spacing: -0.02em; }
  .pill small { font-size: 13px; font-weight: 600; letter-spacing: 0; }
  .pill b.none { font-size: 15px; letter-spacing: 0; }
  .pill .bv { display: flex; flex-direction: column; gap: 3px; font-size: inherit; opacity: 1; min-width: 0; }
  .pill .bn { font-style: normal; font-size: 11.5px; font-weight: 600; line-height: 1.15; opacity: 0.85; white-space: normal; }
  .flow .pill.hn { height: auto; min-height: 30%; }
  .stage .pill .bn { font-size: 15px; }
  .eview.cpt .flow .pill .bn { display: none; }
  .stage .pill { border-radius: 20px; padding: 14px 18px 16px; }
  .stage .pill span { font-size: 15px; }
  .stage .pill b { font-size: 30px; }
  .stage .pill small { font-size: 15px; }
  .stage .pill b.none { font-size: 17px; }
  @container (max-width: 330px) { .pill { padding: 9px 10px 10px; } .pill b { font-size: 19px; } .pill small { font-size: 12px; } }

  .week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; width: 100%; padding: 12px 0 10px; border-top: 1px solid var(--track); }
  .wd { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 12px; min-width: 0; }
  .wv { opacity: 0.92; white-space: nowrap; }
  .wb { display: flex; align-items: flex-end; justify-content: center; width: 100%; height: 64px; }
  .wb i { display: block; width: 60%; max-width: 24px; border-radius: 3px 3px 0 0; background: var(--ink); opacity: 0.45; }
  .wd.on .wb i { opacity: 1; }
  .wd.on .wv, .wd.on .wl { font-weight: 700; opacity: 1; }
  .wb i.more { opacity: 1; background: linear-gradient(to top, var(--ink) var(--done), transparent var(--done)); box-shadow: inset 0 0 0 1.5px var(--ink); }
  .wd:not(.on) .wb i.more { background: linear-gradient(to top, color-mix(in oklab, var(--ink) 45%, transparent) var(--done), transparent var(--done)); }
  .erow.yet { opacity: 0.6; }
  .wl { opacity: 0.92; }
  .stage .wb { height: 96px; }
  .stage .wd { font-size: 13px; }
  .sel { background: var(--ink) !important; color: var(--bg) !important; }
  .pill, .fig, .row, .back, .chart, .strip, .week { transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .pill:active, .fig:active, .back:active { transform: scale(0.94); transition-duration: 80ms; }

  .figs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .fig { border-radius: 18px; padding: 12px 12px 13px; text-align: left; background: var(--panel); display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .fig .big { font-size: 24px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; white-space: nowrap; }
  .fig .big.none { font-size: 17px; letter-spacing: 0; line-height: 24px; }
  .fig small { font-size: 13px; font-weight: 600; letter-spacing: 0; }
  .fig .note { font-size: 13px; line-height: 1.25; opacity: 0.92; }

  .panel { border-radius: 18px; padding: 12px 14px 6px; background: var(--panel); flex: none; }
  .det { flex: 1 1 auto; min-height: 0; overflow-y: auto; scrollbar-width: none; border-radius: 18px; padding: 2px 14px 4px; background: var(--panel); }
  .det > .chart:first-child, .det > .strip:first-child { margin-top: 10px; }
  .rdet { padding: 0 0 6px 12px; }
  .dname { display: flex; justify-content: space-between; gap: 10px; padding-top: 10px; font-size: 15px; line-height: 20px; }
  .det > .dname + .strip { margin-top: 6px; }
  .row.on .chev { display: inline-block; transform: rotate(90deg); }
  .fig.sel, .pill.sel { background: var(--ink); color: var(--bg); }
  .place.sel, .spot.sel { outline: 3px solid var(--ink); outline-offset: 1px; }
  .spot.out { background: transparent; box-shadow: inset 0 0 0 1.5px var(--track); }
  .spot.out svg { opacity: 0.5; }
  .eview.cpt .flow { flex: none; min-height: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .eview.cpt .flow svg { display: none; }
  .eview.cpt .pill { position: static; width: auto; height: auto; min-height: 44px; border-radius: 11px; padding: 5px 9px; gap: 2px; }
  .eview.cpt .pill span { font-size: 10.5px; }
  .eview.cpt .pill b { font-size: 14px; }
  .eview.cpt .pill small, .eview.cpt .pill b.none { font-size: 10.5px; }
  .eview.cpt .fig:is(.cost, .pk) { padding: 7px 12px; gap: 4px; }
  .eview.cpt .fig:is(.cost, .pk) .big { font-size: 24px; }
  .eview.cpt .fig:is(.cost, .pk) .big.f1 { font-size: 21px; }
  .eview.cpt .fig:is(.cost, .pk) .big.f2 { font-size: 18px; }
  .eview.cpt .cw { gap: 2px; }
  .k1 .eview.cpt { gap: 6px; }
  .eview.cpt .fig:is(.cost, .pk) .note { font-size: 12px; }
  .eview.cpt .wk { height: 26px; }
  .eview.cpt .etop .fig:not(.cost, .pk) { min-height: 44px; padding: 6px 10px; gap: 2px; }
  .eview.cpt .etop .fig:not(.cost, .pk) .big { font-size: 15px; }
  .eview.cpt .etop .fig:not(.cost, .pk) small, .eview.cpt .etop .fig:not(.cost, .pk) .note { font-size: 10.5px; }
  .flow .cl { display: none; }
  .ech.pm:focus { outline: none; }
  .ech.pm { display: flex; flex-direction: column; gap: 6px; padding-left: 0; flex: none; cursor: auto; }
  .pmw { position: relative; height: 180px; flex: none;
    --primary-color: var(--ink); --primary-text-color: var(--ink); --text-primary-color: var(--panel);
    --divider-color: color-mix(in srgb, var(--ink) 22%, transparent); --secondary-text-color: color-mix(in srgb, var(--ink) 78%, transparent);
    --secondary-background-color: color-mix(in srgb, var(--bg) 88%, var(--ink)); --card-background-color: var(--panel); --error-color: var(--ink);
    --paper-font-body1_-_font-family: inherit; }
  .pmw hearth-chart { position: absolute; inset: 0; display: block; }
  hearth-chart { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  .pmw .pmsg { position: absolute; inset: 0; display: grid; place-items: center; font-size: 13px; opacity: 0.8; }
  .emore .pmw { height: 150px; }
  .stage .edet > .ech.pm:first-child { flex: 1 1 auto; min-height: 150px; }
  .stage .edet > .ech.pm:first-child .pmw { flex: 1 1 auto; height: auto; min-height: 120px; }
  .ech.pm .pstrip { margin: 0 14px 0 54px; }
  .stack .ech.pm { gap: 3px; }
  .stack .emh { flex-wrap: wrap; gap: 0 10px; }
  .stack .emh .ew { flex: 1 0 100%; line-height: 18px; }
  .stack .emh .er { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .stack .edet .pmw { height: 110px; }
  .stack .kp .edet .pmw { height: 76px; }
  .stack .kz .edet .pmw { height: 68px; }
  .stack .eview.cpt > .edet > .ech.pm:first-child { flex: 1 1 auto; }
  .stack .eview.cpt > .edet > .ech.pm:first-child .pmw { flex: 1 1 auto; height: auto; min-height: 110px; }
  .stack .kp .eview.cpt > .edet > .ech.pm:first-child .pmw { min-height: 76px; }
  .stack .kz .eview.cpt > .edet > .ech.pm:first-child .pmw { min-height: 68px; }
  .stack .kf .edet .pmw { height: 58px; }
  .stack .kf .eview.cpt > .edet > .ech.pm:first-child .pmw { height: auto; min-height: 58px; }
  .pmkey { display: flex; align-items: center; gap: 8px; padding-left: 54px; font-size: 12px; font-weight: 600; opacity: 0.85; }
  .pmkey i { width: 18px; height: 2px; border-radius: 1px; background: var(--ink); opacity: 0.5; }
  .emh { display: flex; align-items: center; gap: 10px; min-height: 32px; font-size: 13px; font-weight: 700; }
  .emh .ew { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .emh .ew i { font-style: normal; font-weight: 600; opacity: 0.8; margin-left: 8px; }
  .emh .er { white-space: nowrap; }
  .emh button { height: 32px; min-width: 32px; padding: 0 12px; border-radius: 999px; background: var(--track); font-weight: 700; text-align: center; }
  .emh button.on { background: var(--ink); color: var(--bg); }
  .erow .rm { flex: none; width: 84px; text-align: right; opacity: 0.9; }
  .erow.emhd { min-height: 22px; font-size: 12px; opacity: 0.8; border-bottom: 0; }
  .eview.cpt > .edet > .week { flex: 1 1 auto; max-height: 220px; }
  .eview.cpt.s-cost > .edet > .week { max-height: none; }
  .eview.cpt > .edet > .week .wb { height: auto; flex: 1 1 auto; min-height: 40px; }
  .stage .eview.cpt > .edet > .week .wb { min-height: 64px; }
  .kr .eview.cpt > .edet > .week .wb { min-height: 26px; }
  .spk { display: none; }
  .erow.lit { font-weight: 800; }
  @container stage (min-width: 700px) {
    .eview.cpt .flow .pill .spk { display: block; font-style: normal; position: absolute; left: 14px; right: 14px; top: 40px; bottom: 44px; pointer-events: none; }
    .eview.cpt .flow .pill .spk svg { display: block; position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .eview.cpt .flow .pill .spk path { fill: none; stroke: currentColor; stroke-opacity: 0.45; stroke-width: 1.5; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .eview.cpt .flow .pill .spk b { position: absolute; right: 0; top: -27px; font-size: 10.5px; font-weight: 600; letter-spacing: 0; opacity: 0.75; white-space: nowrap; }
  }
  @container stage (min-width: 700px) {
    .eview.cpt { display: grid; grid-template-columns: 200px minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 10px 14px; }
    .eview.cpt > .etop { grid-column: 1; grid-row: 1; grid-template-columns: minmax(0, 1fr); gap: 10px; }
    .eview.cpt > .etop .fig { grid-column: 1 !important; grid-row: auto !important; }
    .eview.cpt .fig:is(.cost, .pk) { padding: 10px 12px; gap: 8px; }
    .eview.cpt .fig:is(.cost, .pk) .note { white-space: nowrap; font-size: 11.5px; }
    .eview.cpt .fig.pk .note { white-space: normal; }
    .eview.cpt .flow .pill .bn { display: block; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .eview.cpt .flow .pill.hn { height: var(--ph); }
    .eview.cpt .flow .pill.hn .spk { bottom: 60px; }
    .eview.cpt .fig:is(.cost, .pk) .wk { height: 24px; gap: 3px; }
    .eview.cpt .fig:is(.cost, .pk) .wk i { width: 7px; }
    .eview.cpt .fig:is(.cost, .pk) .big { font-size: 26px; }
    .eview.cpt .fig:is(.cost, .pk) .big.f1 { font-size: 23px; }
    .eview.cpt .fig:is(.cost, .pk) .big.f2 { font-size: 20px; }
    .eview.cpt .etop .fig:not(.cost, .pk) { padding: 8px 12px; }
    .eview.cpt .etop .fig:not(.cost, .pk) .big { font-size: 17px; }
    .eview.cpt .etop .fig:not(.cost, .pk) .note { font-size: 11.5px; }
    .eview.cpt > .flow { grid-column: 1; grid-row: 2; display: block; min-height: 0; --g: 24px; --ph: calc((100% - (var(--n) - 1) * var(--g)) / var(--n)); }
    .eview.cpt .flow .pill { position: absolute; left: 0 !important; top: calc(var(--i) * (var(--ph) + var(--g))) !important; width: calc(100% - 20px); height: var(--ph); min-height: 0; border-radius: 16px; padding: 10px 14px 11px; gap: 0; }
    .eview.cpt .flow .pill span { font-size: 13px; }
    .eview.cpt .flow .pill b { font-size: 22px; }
    .eview.cpt .flow .pill small, .eview.cpt .flow .pill b.none { font-size: 13px; }
    .eview.cpt .flow .cl { display: block; position: absolute; pointer-events: none; }
    .eview.cpt .flow .cl.v { left: calc((100% - 20px) / 2); top: calc(var(--a) * (var(--ph) + var(--g)) + var(--ph)); height: var(--g); border-left: 2px solid var(--track); transform: translateX(-50%); }
    .eview.cpt .flow .cl.g { right: 6px; width: 14px; top: calc(var(--a) * (var(--ph) + var(--g)) + var(--ph) / 2); height: calc((var(--b) - var(--a)) * (var(--ph) + var(--g))); border: 2px solid var(--track); border-left: 0; border-radius: 0 14px 14px 0; }
    .eview.cpt .flow .cl.v.on { border-left: 3px dotted var(--ink); }
    .eview.cpt .flow .cl.g.on { border: 3px dotted var(--ink); border-left: 0; }
    .eview.cpt > .edet { grid-column: 2; grid-row: 1 / -1; min-height: 0; }
    .eview.cpt > .edet > .ech:first-child { flex: 1 1 auto; display: flex; flex-direction: column; min-height: 150px; }
    .eview.cpt > .edet > .ech:first-child .pmw { flex: 1 1 auto; height: auto; min-height: 150px; }
    .eview.cpt > .edet > .week { flex: 1 1 auto; max-height: 300px; }
    .eview.cpt > .edet > .week .wb { height: auto; flex: 1 1 auto; min-height: 64px; }
  }
  .cmap.cpt .place { grid-template: minmax(44px, 1fr) / minmax(0, 1fr); }
  .cmap.cpt .place { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-height: 44px; }
  .hmap.cmap.cset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; gap: 6px; flex: none; }
  .cmap.cset .floor { display: contents; }
  .cmap.cset .place { display: grid; grid-template: "n t" minmax(0, 1fr) "r r" auto / minmax(0, 1fr) auto; align-items: center; column-gap: 6px; min-height: 48px; padding: 0 10px; }
  .cmap.cset .place > * { grid-area: auto; }
  .cmap.cset .place .pname { grid-area: n; padding: 0; align-self: center; }
  .cmap.cset .place .temp { grid-area: t; padding: 0; align-self: center; font-size: 20px; }
  .cmap.cset .place.none .temp { font-size: 13px; }
  .cmap.cset .place.air .pname, .cmap.cset .place.air .temp { align-self: end; }
  .cmap.cset .place.air .rd { grid-area: r; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: baseline; padding: 1px 0 6px; font-size: 12px; font-weight: 600; line-height: 14px; white-space: nowrap; }
  .cmap.cset .place.air .rd > :last-child { justify-self: end; }
  .place .rd em { font-style: normal; font-weight: 500; opacity: 0.75; margin-right: 4px; }
  .place .rd .v { display: inline-block; text-align: right; }
  .place .rd .hi { color: var(--hot); font-weight: 800; }
  .cmap.cset .place.air .dg { display: inline-block; min-width: 2ch; text-align: right; }
  .stack .cmap:not(.cpt) .place.wide.sh .rd { gap: 10px; padding: 0 0 11px 10px; font-size: 12px; line-height: 14px; }
  .cmap.cpt .place .pname { padding: 0 0 0 10px; align-self: center; flex: 0 1 auto; }
  .cmap.cpt .place .temp { padding: 0 10px 0 0; align-self: center; font-size: 20px; flex: none; }
  .stage .cmap.cpt .place .temp { font-size: 26px; padding-right: 12px; }
  .cmap.cpt .place.wide .rd { display: flex; align-items: baseline; gap: 20px; margin-left: auto; padding-right: 10px; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .cmap:not(.cpt) .place.wide .rd { display: flex; align-items: baseline; gap: 20px; align-self: end; justify-self: start; padding: 0 0 14px 12px; font-size: 15px; font-weight: 600; white-space: nowrap; position: relative; z-index: 1; }
  .place.wide .rd em { font-style: normal; font-weight: 500; opacity: 0.75; margin-right: 6px; }
  .place.wide .rd .v { display: inline-block; text-align: right; }
  .place.wide .rd .hi { color: var(--hot); font-weight: 800; }
  .cdet .row.line b.hi { color: var(--hot, #b3261e); font-weight: 800; }
  .cmap.cpt .place.wide .when { display: inline-block; min-width: 8.5ch; text-align: right; font-size: 13px; font-weight: 500; opacity: 0.75; }
  .cmap.cpt .place.wide .dg { display: inline-block; min-width: 2ch; text-align: right; }
  .cmap.cpt .place.none .temp { font-size: 13px; }
  .det.cdet { display: flex; flex-direction: column; }
  .det.cdet > :not(:first-child) { flex: none; }
  .cdet > .ech:first-child { flex: 1 1 auto; display: flex; flex-direction: column; margin-top: 10px; }
  .cdet > .ech.pm .pmw { flex: 1 1 auto; height: auto; min-height: 140px; }
  .stack .cdet > .ech.pm .pmw { min-height: 48px; }
  .stack .cdet.out > .ech.pm .pmw { min-height: 124px; }
  .stack .kz .cdet.out > .ech.pm .pmw { min-height: 110px; }
  .stack .kf .cdet.out > .ech.pm .pmw { min-height: 48px; }
  .tl { position: absolute; left: -40px; width: 35px; text-align: right; font-size: 10.5px; line-height: 1; opacity: 0.85; transform: translateY(-50%); font-variant-numeric: tabular-nums; }
  .tsl { position: absolute; right: 0; transform: translateY(-130%); font-size: 10.5px; line-height: 1; opacity: 0.8; white-space: nowrap; }
  .hstrip { position: relative; display: block; flex: none; height: 10px; margin-top: 5px; border-radius: 3px; background: var(--track); }
  .hstrip i { position: absolute; top: 0; bottom: 0; background: var(--ink); border-radius: 2px; }
  .hstrip .pu { top: 0; line-height: 10px; }
  .ech.pm .hstrip { margin: 0 14px 0 54px; }
  .cdet.ran > .week { flex: 1 1 auto; padding: 8px 0 0; border-top: 0; gap: 3px; max-height: 220px; }
  .cdet.ran .wd { gap: 2px; font-size: 10.5px; }
  .cdet.ran .wb { height: auto; flex: 1 1 auto; min-height: 34px; }
  .cdet.ran .wu { align-self: end; font-size: 10.5px; opacity: 0.8; }
  .stage .cdet.ran > .week { max-height: none; }
  .stage .cdet.ran .wd { font-size: 12px; }
  .stage .cdet.ran .wb { min-height: 26px; }
  .rstrip { display: flex; align-items: center; gap: 8px; margin-top: 18px; flex: none; }
  .rsn { width: 62px; flex: none; text-align: right; font-size: 11px; font-weight: 600; opacity: 0.85; white-space: nowrap; }
  .rsb { position: relative; flex: 1 1 auto; height: 10px; border-radius: 3px; background: var(--track); }
  .rsb i { position: absolute; top: 0; bottom: 0; background: var(--ink); border-radius: 2px; }
  .rsb em { position: absolute; font-style: normal; font-size: 10.5px; font-weight: 600; line-height: 1; opacity: 0.85; transform: translateX(-50%); white-space: nowrap; }
  .rsb em.up { bottom: 13px; }
  .rsb em.dn { top: 13px; }
  .rsb em.l { transform: none; }
  .ecap.rcap { flex: none; margin: 14px 0 0 70px; }
  .det.hdet { display: flex; flex-direction: column; }
  .det.hdet > * { flex: none; }
  .det.hdet > .dweek { flex: 1 1 auto; }
  .dweek { display: flex; flex-direction: column; gap: 6px; width: 100%; margin: 4px 0 6px; text-align: left; color: inherit; }
  .dws { display: flex; align-items: center; gap: 8px; flex: 1 1 auto; min-height: 12px; max-height: 34px; }
  .dwn { width: 40px; flex: none; font-size: 11px; font-weight: 600; opacity: 0.85; white-space: nowrap; }
  .dwb { position: relative; flex: 1 1 auto; align-self: stretch; min-height: 10px; border-radius: 4px; background: var(--track); }
  .dwb i.hot { outline: 2px solid var(--ink); outline-offset: 2px; }
  .dtip { position: absolute; top: -8px; z-index: 3; pointer-events: none; padding: 6px 10px; border-radius: 12px; background: var(--ink); color: var(--hground, var(--bg)); font-size: 14px; font-weight: 700; line-height: 1.25; white-space: nowrap; box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35); }
  .dtip small { display: block; font-size: 12px; font-weight: 500; opacity: 0.8; }
  .dwb i { position: absolute; top: 0; bottom: 0; min-width: 2px; background: var(--ink); border-radius: 3px; }
  .ecap.dwcap { flex: none; margin: 2px 0 0 48px; }
  .cmap .place, .figs .fig { position: relative; }
  .cspk { position: absolute; pointer-events: none; font-style: normal; }
  .cspk svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .cspk path { fill: none; stroke: currentColor; stroke-opacity: 0.45; stroke-width: 1.5; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .crng { position: absolute; pointer-events: none; font-size: 12px; font-weight: 600; line-height: 1; opacity: 0.75; white-space: nowrap; }
  .cspk.rsp { left: 12px; right: 14px; top: 38px; bottom: 58px; }
  .crng.rsp { right: 14px; top: 12px; }
  .cspk.fsp { right: 16px; width: 34%; top: 30px; bottom: 14px; }
  .crng.fsp { right: 16px; top: 12px; }
  .cwk { position: absolute; right: 16px; top: 12px; bottom: 12px; display: flex; align-items: flex-end; gap: 4px; pointer-events: none; }
  .cwk i { display: block; width: 7px; border-radius: 2px 2px 1px 1px; background: currentColor; opacity: 0.45; }
  .cwk i.today { opacity: 1; }
  .stage .dws { max-height: 80px; }
  .stage .dwn { font-size: 12px; }
  .kp .cdet.ran .wb { min-height: 26px; }
  .kz .cdet.ran .wb, .kf .cdet.ran .wb { min-height: 18px; }
  .kz .cdet.ran > .week, .kf .cdet.ran > .week { padding-top: 4px; }
  .kz .rstrip, .kf .rstrip { margin-top: 15px; }
  .kz .ecap.rcap, .kf .ecap.rcap { margin-top: 12px; }
  .hmap.cpt { flex: none; }
  .ptitle { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding-bottom: 6px; font-size: 17px; }
  .ptitle b:last-child { text-align: right; }
  .row { display: grid; grid-template-columns: minmax(0, 118px) minmax(24px, 1fr) auto 8px; align-items: center; gap: 10px; width: 100%; min-height: 44px; text-align: left; border-top: 1px solid var(--track); }
  .row.line { grid-template-columns: minmax(0, 1fr) auto; }
  .row.nb { grid-template-columns: minmax(0, 1fr) auto 8px; }
  .row:active { background: var(--track); }
  .row.act .rv { font-weight: 700; }
  .hmap { --t: 44px; --r: 12px; container-type: inline-size; display: flex; flex-direction: column; gap: 6px; flex: 1 0 auto; }
  .floor { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: 18px; background: var(--panel); flex-basis: auto; flex-shrink: 0; }
  .place { display: grid; grid-template: minmax(calc(var(--t) + 20px), 1fr) / minmax(0, 1fr); min-width: 0; border-radius: 14px; background: var(--track); }
  .place > * { grid-area: 1 / 1; }
  .pname { font-size: 13px; font-weight: 600; line-height: 16px; opacity: 0.92; padding: 4px 9px 0; align-self: start; justify-self: start; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .things { display: flex; flex-wrap: wrap-reverse; justify-content: flex-end; align-self: end; }
  .spot { width: var(--t); height: var(--t); border-radius: var(--r); display: grid; place-items: center; color: var(--ink); transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .spot.inv { background: var(--ink); color: var(--bg); }
  .spot.none { box-shadow: inset 0 0 0 2px var(--track); }
  .spot.none .glyph { opacity: 0.5; }
  .spot:active { transform: scale(0.94); transition-duration: 80ms; }
  .glyph { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
  .glyph .solid { fill: currentColor; }
  .stage .hmap { --t: 56px; --r: 14px; gap: 10px; }
  .stage .floor { gap: 6px; padding: 6px; border-radius: 20px; }
  .stage .place { padding: 2px; border-radius: 16px; }
  .stage .glyph { width: 32px; height: 32px; stroke-width: 1.6; }
  .stage .pname { font-size: 15px; line-height: 20px; padding: 4px 8px 0; }
  @container (min-width: 700px) { .floor .place { --t: 64px; --r: 16px; } .floor .glyph { width: 34px; height: 34px; } }
  .wall .hmap { --t: 56px; }
  .stage.o-house, .tile.t-house.open { background: var(--hground); }
  :is(.o-house, .t-house.open) .floor { background: transparent; }
  :is(.o-house, .t-house.open) .place { background-color: var(--room); background-image: var(--lamp, none); }
  :is(.o-house, .t-house.open) .f-upstairs { --room: var(--room-up); }
  :is(.o-house, .t-house.open) .f-main { --room: var(--room-main); }
  :is(.o-house, .t-house.open) .f-basement { --room: var(--room-down); }
  .hmap { position: relative; }
  .dimmer { position: absolute; z-index: 6; width: 76px; height: 220px; margin: -110px 0 0 -38px; border-radius: 24px; overflow: hidden; touch-action: none; cursor: ns-resize; background: color-mix(in oklab, var(--room, var(--panel)) 75%, black); box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.14); }
  .dimmer i { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(#ffe3b0, #ffc46e); }
  .dimmer b { position: absolute; top: 12px; left: 0; right: 0; text-align: center; font-size: 16px; font-weight: 700; color: var(--ink); }
  .dimmer b.on { color: #3a2410; }
  .dimmer:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
  :is(.o-house, .t-house.open) .place.open { box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--ink) 70%, transparent); }
  :is(.o-house, .t-house.open) .place.red { box-shadow: inset 0 0 0 2px var(--redink); background-image: radial-gradient(130% 150% at 50% 100%, rgba(232, 86, 70, 0.5), rgba(232, 86, 70, 0.12) 55%, transparent 80%), var(--lamp, none); }
  :is(.o-house, .t-house.open) .spot { color: color-mix(in oklab, var(--ink) 50%, transparent); }
  :is(.o-house, .t-house.open) .spot.act, :is(.o-house, .t-house.open) .spot.inv { background: none; color: var(--ink); }
  :is(.o-house, .t-house.open) .spot.k-light.act { color: var(--lampink); }
  :is(.o-house, .t-house.open) .place.red .spot.act:is(.k-door, .k-window) { color: var(--redink); }
  :is(.o-house, .t-house.open) .spot.out, :is(.o-house, .t-house.open) .spot.none { box-shadow: none; color: color-mix(in oklab, var(--ink) 30%, transparent); }
  :is(.o-house, .t-house.open) .spot.out svg, :is(.o-house, .t-house.open) .spot.none .glyph { opacity: 1; }
  .figs.row2 { grid-template-columns: repeat(2, minmax(0, 1fr)); flex: none; }
  .zones { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; flex: none; }
  .zone { display: flex; flex-direction: column; gap: 2px; padding: 6px 6px 6px; border-radius: 18px; background: var(--panel); min-width: 0; }
  .zone .zn { font-size: 13px; font-weight: 600; padding: 0 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .zone .stepper { justify-content: space-between; }
  .zone .zv { height: 44px; border-radius: 999px; background: var(--track); font-size: 15px; font-weight: 600; }
  .odd { flex: none; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; padding: 0 4px; }
  .cmap .place { grid-template: minmax(60px, 1fr) / minmax(0, 1fr); text-align: left; color: var(--ink); transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .cmap .place:active { transform: scale(0.97); transition-duration: 80ms; }
  .place.inv { background: var(--ink); color: var(--bg); }
  .temp { align-self: end; justify-self: end; padding: 0 10px 9px; font-size: 24px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; white-space: nowrap; }
  .room.none .temp { font-size: 13px; font-weight: 600; line-height: 16px; opacity: 0.92; }
  .stage .temp { font-size: 30px; padding: 0 12px 11px; }
  .stage .room.none .temp { font-size: 15px; line-height: 20px; }
  @container (min-width: 700px) { .cmap .temp { font-size: 36px; } }

  .tile.t-music.open { padding: 14px; gap: 8px; }
  .mhrow { position: relative; flex: none; min-height: 22px; display: flex; align-items: center; }
  .mhead { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 22px; text-align: left; font-size: 13px; font-weight: 600; }
  .mhead::after { content: ""; position: absolute; inset: -14px -14px -8px; }
  .mhead .name { opacity: 0.92; }
  .mtrouble { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .mu { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 5px; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  .mcards { flex: 1 0 auto; }
  .mlist, .mcol { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .mcols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; align-items: start; }
  .mcol { gap: 8px; }
  .mcard { position: relative; display: flex; flex-direction: column; gap: 4px; padding: 5px 10px; border-radius: 16px; background: var(--panel); transition: background-color 250ms ease; }
  .mcard.playing { background: var(--track); }
  .mcard.mk { box-shadow: inset 0 0 0 2px var(--ink); }
  .chit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
  .chit:focus-visible { outline-offset: -4px; }
  .mcard > :not(.chit) { position: relative; z-index: 1; pointer-events: none; }
  .mcard button:not(.chit), .mcard input { pointer-events: auto; }
  .mtop { display: flex; align-items: center; gap: 8px; min-height: 40px; }
  .mchead { flex: 1; min-width: 0; display: flex; align-items: center; gap: 9px; }
  .mart { position: relative; width: 36px; height: 36px; border-radius: 9px; overflow: hidden; display: grid; place-items: center; flex: none; background: var(--track); }
  .mart .glyph { width: 18px; height: 18px; opacity: 0.85; }
  .mart img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .mct { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; line-height: 1.15; }
  .mct b { font-size: 15px; font-weight: 700; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
  .mct i { font-style: normal; font-size: 12px; opacity: 0.92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mtop.np .mprev, .mtop.na .mart { display: none; }
  .mpp, .mib { position: relative; display: grid; place-items: center; flex: none; border-radius: 50%; transition: transform 140ms ease-out; }
  .mpp { width: 40px; height: 40px; background: var(--ink); color: var(--bg); }
  .mib { width: 36px; height: 36px; background: var(--track); }
  .mpp .glyph { width: 20px; height: 20px; }
  .mib .glyph { width: 18px; height: 18px; }
  .mpp::after { content: ""; position: absolute; inset: -2px; }
  .mib::after { content: ""; position: absolute; inset: -4px; }
  .mpp:active, .mib:active, .mchip:active, .mf:active, .mmute:active { transform: scale(0.94); transition-duration: 80ms; }
  .mmoon { touch-action: none; -webkit-touch-callout: none; }
  .mmoon.set { background: var(--ink); color: var(--bg); font-size: 14px; font-weight: 800; letter-spacing: -0.02em; }
  .mmoon.set.long { font-size: 12px; }
  .mmoon.hm { z-index: 1; width: auto; min-width: 36px; border-radius: 999px; margin-block: -7px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
  .mmoon.hm.set { padding: 0 12px 0 10px; }
  .mmoon.hm::after { inset: -4px; }
  .mzz { position: absolute; right: -3px; top: -3px; width: 18px; height: 18px; border-radius: 50%; background: var(--bg); color: var(--ink); display: grid; place-items: center; box-shadow: 0 0 0 2px var(--ink); }
  .mpp .mzz .glyph { width: 11px; height: 11px; }
  .mchips { display: flex; flex-wrap: wrap; gap: 4px 5px; min-width: 0; }
  .mchip { position: relative; flex: none; min-height: 36px; padding: 0 10px; border-radius: 999px; background: var(--track); font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .mchip::after { content: ""; position: absolute; inset: -4px 0; }
  .mrrow .mchip, .mchead > .mchip { flex: 0 0 98px; padding: 0 4px; text-align: center; overflow: hidden; text-overflow: ellipsis; }
  .mchip.lent { background: var(--ink); color: var(--bg); }
  .mchip .glyph { width: 14px; height: 14px; margin-left: 3px; vertical-align: -2px; }
  .mchip.none { background: none; box-shadow: inset 0 0 0 2px var(--track); }
  .mchip.none.asked { box-shadow: inset 0 0 0 2px var(--ink); }
  .t-music.open, .stage.o-music { touch-action: pan-y; }
  .mchip { touch-action: none; cursor: grab; }
  .mchip.lift, .mcard.lift > :not(.chit) { opacity: 0.3; }
  .mcard .chit { touch-action: none; cursor: grab; }
  .mghost > span { overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .mu .mf:not(.mdots) { touch-action: none; }
  .mf.lift { opacity: 0.3; }
  .mf.gone { opacity: 0.4; }
  .mghost.f { border-radius: 10px; }
  .mu.dragging, .mu.dragging * { cursor: grabbing; }
  .mcard.target { outline: 2px dashed var(--ink); outline-offset: 2px; }
  .qscrim { position: absolute; inset: 0; z-index: 6; background: rgba(0, 0, 0, 0.55); }
  .qwin { position: absolute; z-index: 7; inset: 0; display: flex; flex-direction: column; overflow: hidden; border-radius: 22px; background: var(--bg); color: var(--ink); }
  .hearth.rail .qwin { top: 24px; bottom: 24px; width: min(600px, 100% - 48px); left: calc((100% - min(600px, 100% - 48px)) / 2); right: auto; box-shadow: 0 18px 60px rgba(0, 0, 0, 0.6), inset 0 0 0 2px var(--ink); }
  .qhead { flex: none; display: flex; align-items: center; height: 56px; padding: 0 18px; }
  .qwin:focus { outline: none; }
  .qhead b { flex: 1; min-width: 0; font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qx .glyph, .qgrip .glyph { width: 20px; height: 20px; }
  .ql { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 8px 8px; display: flex; flex-direction: column; gap: 4px; touch-action: pan-y; scrollbar-width: thin; scrollbar-color: var(--track) transparent; }
  .qr { position: relative; flex: none; display: flex; align-items: center; height: 52px; min-width: 0; border-radius: 12px; background: var(--track); transition: opacity 200ms ease, height 220ms ease, margin 220ms ease; }
  .qr.past { opacity: 0.55; }
  .qr.gone { opacity: 0.4; }
  .qr.out { height: 0; margin-top: -4px; opacity: 0; overflow: hidden; }
  .qr.pend { box-shadow: inset 0 0 0 2px var(--ink); }
  .qr.moving { transition: transform 160ms ease; }
  .qr.lifted { transition: none; z-index: 4; opacity: 1; background: color-mix(in oklab, var(--bg) 78%, var(--ink)); box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5); cursor: grabbing; }
  .qgrip { flex: 0 0 44px; align-self: stretch; display: grid; place-items: center; opacity: 0.55; touch-action: none; cursor: grab; }
  .qplay { flex: 1; min-width: 0; align-self: stretch; display: flex; flex-direction: column; justify-content: center; gap: 1px; text-align: left; border-radius: 12px; }
  .qr:not(:has(.qgrip)) .qplay { padding-left: 14px; }
  .qr b { font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qr i { font-style: normal; font-size: 12.5px; opacity: 0.85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .qx { flex: 0 0 48px; align-self: stretch; display: grid; place-items: center; border-radius: 12px; opacity: 0.7; }
  .qr.gone .qx { opacity: 1; }
  .qr.now { height: 72px; gap: 12px; padding: 0 12px 0 8px; background: var(--ink); color: var(--bg); position: sticky; top: 0; bottom: 8px; z-index: 3; box-shadow: 0 0 0 4px var(--bg); }
  .qr.now .mart { width: 56px; height: 56px; }
  .qtx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .qr.now b { font-size: 17px; }
  .qr.now i { font-size: 13.5px; }
  .qr.now .mpp { width: 48px; height: 48px; background: var(--bg); color: var(--ink); }
  .qr.now button:focus-visible { outline-color: var(--bg); }
  .mghost { position: absolute; z-index: 6; pointer-events: none; display: grid; place-items: center; padding: 0 10px; border-radius: 999px; background: var(--gi, #fff); color: var(--gb, #000); font-size: 12.5px; font-weight: 600; white-space: nowrap; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45); }
  .mmenu { position: absolute; z-index: 8; left: 0; top: 0; display: flex; flex-direction: column; min-width: 172px; padding: 4px; border-radius: 14px; background: #f3f4f6; color: #15181d; box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45); }
  .mmenu button { min-height: 44px; padding: 0 12px; border-radius: 10px; text-align: left; font-size: 14px; font-weight: 600; white-space: nowrap; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; max-width: min(360px, 86vw); }
  .mmenu button > * { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .mmenu button small { font-size: 12px; font-weight: 500; opacity: 0.75; margin-top: 1px; }
  .mmenu button.on, .mmenu button.on:hover { background: #15181d; color: #f3f4f6; }
  .mmenu button:has(small) { padding: 6px 12px; }
  .mmenu button.sep { position: relative; margin-top: 7px; }
  .mmenu button.sep::before { content: ""; position: absolute; left: 12px; right: 12px; top: -4px; border-top: 1px solid rgba(0, 0, 0, 0.16); }
  .mmenu button:hover, .mmenu button.hot { background: rgba(0, 0, 0, 0.1); }
  .mmenu button:focus-visible { outline: 3px solid #15181d; outline-offset: -3px; }
  .mhead { padding: 8px 12px 4px; font-size: 12px; font-weight: 600; opacity: 0.7; max-width: min(360px, 86vw); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tz { position: relative; z-index: 1; pointer-events: none; display: flex; flex-direction: column; gap: 4px; min-height: 0; overflow: hidden; margin-top: auto; }
  .tz > div { display: flex; align-items: center; gap: 10px; min-width: 0; padding: 4px; border-radius: 12px; flex: none; pointer-events: auto; cursor: pointer; }
  .tz > div.on { box-shadow: inset 0 0 0 2px var(--ink); }
  .tz > div.paused { opacity: 0.72; }
  .zc { position: relative; width: 38px; height: 38px; border-radius: 8px; overflow: hidden; flex: none; background: var(--track); }
  .zc img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .zw { display: flex; flex-direction: column; min-width: 0; }
  .zw b, .zw small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .zw b { font-size: 15px; }
  .zw small { font-size: 13px; opacity: 0.9; }
  .tzq { margin: 0; font-size: 15px; font-weight: 600; opacity: 0.9; }
  .tmore { font-size: 13px; opacity: 0.85; }
  .tm { position: relative; z-index: 1; pointer-events: none; flex: 1 1 auto; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 4px; }
  .tmr { display: flex; align-items: center; gap: 10px; min-width: 0; flex: none; padding: 2px 4px; margin: 0 -4px; border-radius: 12px; pointer-events: auto; cursor: pointer; }
  .tmr:active, .tz > div:active { background: var(--track); }
  .tmr:focus-visible, .tz > div:focus-visible { outline: 3px solid var(--ink); outline-offset: -3px; }
  .tmr:first-child { margin-top: auto; }
  .tmr[hidden] { display: none; }
  .tmr.on { box-shadow: inset 0 0 0 2px var(--ink); }
  .tmr.paused .zc, .tmr.paused .zw { opacity: 0.72; }
  .tmr .zw { flex: 1; }
  .tmr .zw b { font-size: 16px; }
  .tmr .mpp { pointer-events: auto; width: 44px; height: 44px; }
  .tm.n2 .zc { width: 46px; height: 46px; border-radius: 10px; }
  .tm.n2 .zw b { font-size: 18px; }
  .tm.n3 .zc { width: 36px; height: 36px; }
  .tm.n3 .mpp { width: 40px; height: 40px; }
  .tm.n3 .tmr { padding: 0 4px; }
  .tm.tight { gap: 2px; }
  .tm.tight .tmr { gap: 8px; padding: 0 4px; }
  .tm.tight .zc { width: 28px; height: 28px; border-radius: 6px; }
  .tm.tight .zw { flex-direction: row; align-items: baseline; gap: 6px; }
  .tm.tight .zw b { font-size: 14px; flex: 0 1 auto; }
  .tm.tight .zw small { flex: 1 1 0; min-width: 0; font-size: 12px; }
  .tm.tight .mpp { width: 30px; height: 30px; }
  .tm.tight .mpp::after { inset: -4px -6px; }
  .tm.tight .mpp .glyph { width: 16px; height: 16px; }
  .tz.tight { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 2px 6px; }
  .tz.tight > div { gap: 6px; padding: 1px 2px; border-radius: 7px; }
  .tz.tight .zc { width: 20px; height: 20px; border-radius: 5px; }
  .tz.tight .zw b { font-size: 13px; }
  .tz.tight .zw small { display: none; }
  .tile.open.pinching { box-shadow: inset 0 0 0 2px var(--ink); }
  .mvl, .mrrow { display: flex; align-items: center; gap: 10px; min-height: 32px; font-size: 12.5px; font-weight: 600; }
  .mrrow { min-height: 36px; }
  .mvl .glyph { width: 18px; height: 18px; opacity: 0.85; flex: none; }
  .mmute { position: relative; display: grid; place-items: center; flex: none; width: 18px; height: 18px; padding: 0; border-radius: 50%; color: inherit; }
  .mmute::after { content: ""; position: absolute; inset: -13px; }
  .mmute.on .glyph { opacity: 1; }
  .mmute.pend { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
  .mvs.muted { opacity: 0.45; }
  .mvn { flex: none; max-width: 40%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mvn.w { display: grid; grid-template-columns: minmax(0, 1fr); }
  .mvn.w > * { grid-area: 1 / 1; font: inherit; overflow: hidden; text-overflow: ellipsis; }
  .mvn.w > i { visibility: hidden; }
  .mvs { flex: 1; min-width: 0; height: 28px; margin: 0; accent-color: var(--ink); cursor: pointer; }
  .mvs:disabled { opacity: 0.4; cursor: default; }
  .mvs.pend { outline: 2px solid var(--ink); outline-offset: 2px; border-radius: 999px; }
  .mfb { flex: none; border-radius: 16px; padding: 6px; box-shadow: inset 0 0 0 2px var(--ink); }
  .mfb.all { position: absolute; left: 0; right: 0; bottom: 0; z-index: 4; background: linear-gradient(var(--panel), var(--panel)), var(--bg); }
  .mu.more > .mfb:not(.all) { visibility: hidden; }
  .mfg { display: grid; grid-template-columns: repeat(var(--fc, 3), minmax(0, 1fr)); gap: 5px; }
  .mf { position: relative; display: flex; align-items: center; min-width: 0; min-height: 38px; padding: 4px 8px; border-radius: 10px; background: var(--track); text-align: left; font-size: 12px; font-weight: 600; line-height: 1.15; transition: transform 140ms ease-out, background-color 150ms ease, color 150ms ease; }
  .mf::after { content: ""; position: absolute; inset: -3px -2px; }
  .mf span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: break-word; }
  .mf.on { background: var(--ink); color: var(--bg); }
  .mf.mdots { justify-content: center; }
  .mf.mdots .glyph { width: 26px; height: 26px; }
  .mf.new { animation: hearth-in 200ms ease-out both; }
  .mfb.hid { padding: 4px; }
  .mshow { width: 100%; min-height: 44px; border-radius: 12px; background: var(--track); font-size: 14px; font-weight: 600; }
  .stage.eopen.o-music { padding: 14px; }
  .stage .mcard { padding: 8px 12px; gap: 5px; }
  .stage .mct b { font-size: 17px; }
  .stage .mchip { font-size: 13px; }
  .stage .mrrow .mchip { flex: 0 0 112px; }
  .stage .mf { min-height: 42px; font-size: 13px; }
  .stage .mu.gl .mcard, .stage .mu.gx .mcard { padding: 10px 14px; gap: 8px; }
  .stage .mu.gl .mtop, .stage .mu.gx .mtop { display: grid; grid-template-columns: auto auto auto auto auto auto minmax(0, 1fr); grid-template-rows: 1fr auto; column-gap: 10px; row-gap: 6px; align-items: start; }
  .stage .mu.gl .mchead, .stage .mu.gx .mchead { display: contents; }
  .stage .mu.gl .mart, .stage .mu.gx .mart { grid-column: 1; grid-row: 1 / 3; margin-right: 4px; }
  .stage .mu.gl .mct, .stage .mu.gx .mct { grid-column: 2 / -1; grid-row: 1; }
  .stage .mu.gl .mtop > button, .stage .mu.gx .mtop > button { grid-row: 2; align-self: end; }
  .stage .mu.gl .mart { width: 84px; height: 84px; border-radius: 12px; }
  .stage .mu.gl .mct b { font-size: 20px; }
  .stage .mu.gl .mct i { font-size: 14px; }
  .stage .mu.gl .mpp { width: 48px; height: 48px; }
  .stage .mu.gl .mib { width: 42px; height: 42px; }
  .stage .mu.gl .mrrow, .stage .mu.gl .mvl { min-height: 44px; }
  .stage .mu.gl .mchip { min-height: 40px; font-size: 14px; }
  .stage .mu.gl .mf { min-height: 50px; font-size: 14px; }
  .stage .mu.gx .mart { width: 116px; height: 116px; border-radius: 14px; }
  .stage .mu.gx .mart .glyph { width: 32px; height: 32px; }
  .stage .mu.gx .mct b { font-size: 24px; }
  .stage .mu.gx .mct i { font-size: 15px; }
  .stage .mu.gx .mpp { width: 56px; height: 56px; }
  .stage .mu.gx .mpp .glyph { width: 24px; height: 24px; }
  .stage .mu.gx .mib { width: 46px; height: 46px; }
  .stage .mu.gx .mrrow, .stage .mu.gx .mvl { min-height: 52px; }
  .stage .mu.gx .mrrow .mchip { flex-basis: 128px; }
  .stage .mu.gx .mchip { min-height: 46px; font-size: 15px; }
  .stage .mu.gx .mf { min-height: 58px; font-size: 15px; }

  .spot.pend, .chip.pend, .play.pend, .mpp.pend, .mib.pend, .mchip.pend { box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--ink); }
  .mf.msearch { justify-content: center; }
  .mf.msearch .glyph { width: 20px; height: 20px; }
  .mpad { min-height: 38px; }
  .msr { position: absolute; left: 0; right: 0; top: 0; z-index: 5; border-radius: 16px; padding: 6px; display: flex; flex-direction: column; gap: 6px; box-shadow: inset 0 0 0 2px var(--ink); background: linear-gradient(var(--panel), var(--panel)), var(--bg); }
  .msf { flex: none; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: 12px; background: var(--track); }
  .msf > .glyph { width: 18px; height: 18px; flex: none; }
  .msq { flex: 1; min-width: 24px; height: 44px; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-size: 16px; font-weight: 600; }
  .msl { flex: 1; min-height: 0; overflow: hidden; display: grid; grid-template-columns: repeat(var(--fc, 2), minmax(0, 1fr)); gap: 5px; align-content: start; }
  .mkind { grid-column: 1 / -1; height: 20px; padding: 0 4px; font-size: 12px; font-weight: 700; line-height: 20px; opacity: 0.8; }
  .mu .msl .mf.mkind, .hearth.wall .msl .mf.mkind { justify-self: start; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 2px; height: 20px; min-height: 20px; padding: 0 2px 0 4px; border-radius: 8px; background: none; color: inherit; opacity: 0.85; }
  .mf.mkind .glyph { width: 14px; height: 14px; }
  .mtok { display: inline-flex; align-items: center; gap: 2px; height: 30px; max-width: 150px; min-width: 0; flex: 0 1 auto; padding: 0 2px 0 10px; border-radius: 999px; background: var(--ink); color: var(--bg); font-size: 13px; font-weight: 700; }
  .mtok span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mtok button { position: relative; width: 26px; height: 26px; display: grid; place-items: center; border-radius: 50%; flex: none; }
  .mtok button::after { content: ""; position: absolute; inset: -8px -4px; }
  .mtok .glyph { width: 14px; height: 14px; }
  .msf { transition: box-shadow 150ms ease; }
  .msf.over { box-shadow: inset 0 0 0 2px var(--ink); }
  .msl.busy { opacity: 0.55; transition: opacity 200ms ease 150ms; }
  .mpast { display: flex; align-items: center; gap: 8px; height: 44px; min-width: 0; padding: 0 10px; border-radius: 10px; background: var(--track); font-size: 13px; font-weight: 600; text-align: left; }
  .mpast .glyph { width: 16px; height: 16px; flex: none; opacity: 0.75; }
  .mpast span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .msnone { grid-column: 1 / -1; padding: 6px 4px; font-size: 13px; font-weight: 600; opacity: 0.85; }
  .msl.lib { display: flex; }
  .mlib { flex: 1; min-width: 0; min-height: 0; display: flex; gap: 5px; }
  .mlsc { flex: 1; min-width: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
  .mlsc::-webkit-scrollbar { display: none; }
  .mlsp { position: relative; }
  .mlwin { position: absolute; left: 0; right: 0; display: grid; grid-template-columns: repeat(var(--fc, 2), minmax(0, 1fr)); gap: 5px; }
  .mu .mlsc .mf.mres { touch-action: pan-y; }
  .mrail { flex: none; width: 24px; display: flex; flex-direction: column; padding: 3px 0; border-radius: 12px; background: var(--track); touch-action: none; -webkit-user-select: none; user-select: none; cursor: pointer; }
  .mrail button { flex: 1; min-height: 0; display: grid; place-items: center; margin: 0 2px; border-radius: 8px; font-size: 10.5px; font-weight: 800; line-height: 1; }
  .mrail button.no { opacity: 0.35; }
  .mrail button.on { background: var(--ink); color: var(--bg); }
  .mu .mf.mres { height: 52px; min-height: 52px; padding: 5px 8px 5px 5px; gap: 8px; }
  .mf .mrc { position: relative; width: 42px; height: 42px; border-radius: 7px; overflow: hidden; display: grid; place-items: center; flex: none; background: var(--track); }
  .mf .mrc.round { border-radius: 50%; }
  .mrc .glyph { width: 18px; height: 18px; opacity: 0.7; }
  .mrc img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .mf .mrt { display: flex; flex-direction: column; gap: 1px; min-width: 0; line-height: 1.2; }
  .mrt b, .mrt i { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mrt b { font-size: 13px; font-weight: 700; }
  .mrt i { font-style: normal; font-size: 11.5px; opacity: 0.85; }
  .mf.pend, .fav.pend { box-shadow: inset 0 0 0 2px var(--ink); }
  .mf.on.pend { box-shadow: inset 0 0 0 2px var(--bg); }
  .row.pend .rv { border-radius: 999px; padding: 2px 10px; margin: -2px -10px -2px 0; box-shadow: inset 0 0 0 2px var(--ink); }
  .row.line:active, div.row:active { background: none; }
  .rn { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rbar { display: block; height: 8px; border-radius: 4px; overflow: hidden; }
  .rbar i { display: block; height: 100%; border-radius: 4px; background: var(--ink); }
  .rv { text-align: right; white-space: nowrap; }
  .chev { font-weight: 700; }
  .back { display: flex; align-items: center; height: 44px; margin: -10px 0 0 -4px; }
  .back span { display: flex; align-items: center; height: 30px; padding: 0 12px; border-radius: 999px; font-weight: 600; font-size: 13px; background: var(--track); }

  .chart { position: relative; display: block; width: 100%; height: 120px; margin: 4px 0 8px; text-align: left; }
  .chart svg { position: absolute; left: 0; right: 0; top: 0; width: 100%; height: 96px; overflow: visible; }
  .chart path { fill: none; vector-effect: non-scaling-stroke; }
  .chart .ln { stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .chart .grid { stroke: var(--track); stroke-width: 1; }
  .ctop { position: absolute; top: 8px; left: 0; font-size: 12px; opacity: 0.92; z-index: 1; }
  .cmsg { position: absolute; left: 0; right: 0; top: 0; height: 96px; display: grid; place-items: center; font-size: 13px; opacity: 0.92; border-radius: 12px; background: var(--track); }
  .clow { position: absolute; top: 80px; left: 0; font-size: 12px; opacity: 0.92; z-index: 1; }

  .strip { position: relative; display: block; width: 100%; height: 48px; margin: 4px 0 8px; text-align: left; }
  .sbar { position: absolute; left: 0; right: 0; top: 0; height: 24px; border-radius: 6px; overflow: hidden; background: var(--track); }
  .sbar svg { display: block; width: 100%; height: 100%; }
  .sbar rect { fill: var(--ink); }
  .smsg { position: absolute; inset: 0; display: grid; place-items: center; font-size: 12px; opacity: 0.92; }
  .caxis { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; font-size: 12px; opacity: 0.92; }

  .eview.s-cost .fig.cost .wk, .eview.s-peak .fig.pk .wk { visibility: hidden; }
  .psum { margin: 2px 0 4px; font-size: 13px; line-height: 1.35; white-space: normal; flex: none; }
  .stage .psum { font-size: 15px; }
  .pdet > .ech.pm { flex: 1 1 auto; min-height: 0; }
  .pdet > .ech.pm .pmw { flex: 1 1 auto; height: auto; min-height: 64px; }
  .pdet > .ech.pm .pstrip { flex: none; }
  .pwords { flex: none; min-height: 62px; }
  .stage .pwords { min-height: 72px; }
  .pkw { flex: none; padding: 6px 0 2px; }
  .pkw .wd { gap: 3px; }
  .pkw .wd:disabled { cursor: default; }
  .pkw .wb { position: relative; height: 58px; margin-top: 15px; }
  .stage .pkw .wb { height: 104px; margin-top: 18px; }
  .pkw .wb i { position: absolute; bottom: 0; left: 50%; width: 60%; max-width: 24px; transform: translateX(-50%); border-radius: 3px 3px 0 0; }
  .pkw .pt { left: 50% !important; right: auto !important; width: 70%; max-width: 34px; transform: translateX(-50%); }
  .pkw .wv { position: absolute; left: -4px; right: -4px; text-align: center; font-size: 11px; line-height: 1.2; }
  .stage .pkw .wv { font-size: 12px; }
  .pkw .pt { position: absolute; left: 8%; right: 8%; height: 0; border-top: 2px solid var(--redink); }
  .pkw .wd.fc .wb i { background: none; box-shadow: inset 0 0 0 1.5px var(--ink); opacity: 0.9; }
  .pkw .wd.bad .wb i { background: var(--redink); }
  .pkw .wd.on .wv { font-weight: 700; }
  .eview.cpt > .pdet > .pkw { flex: none; max-height: none; }
  .eview.cpt > .pdet > .pkw .wb { flex: none; height: 46px; min-height: 0; }
  .stage .eview.cpt > .pdet > .pkw .wb { height: 104px; }
  .eview.cpt > .pdet > .ech.pm .pmw { min-height: 86px; }
  .stage .eview.cpt > .pdet > .ech.pm .pmw { min-height: 150px; }
  .kz .eview.cpt > .pdet > .ech.pm .pmw { min-height: 60px; }
  .kq .eview.cpt > .pdet > .ech.pm .pstrip { display: none; }
  .kq .eview.cpt > .pdet > .ech.pm .pmw { min-height: 52px; }
  .kq .eview.cpt > .pdet > .pkw .wb { height: 34px; }
  .eview.cpt > .pdet { overflow-y: auto; }
  .pkw .wl { white-space: nowrap; line-height: 1.15; }
  .stack .pkw .wl { font-size: 11px; }
  .stack .pkw .wl > span { display: block; min-height: 1.15em; }
  .edet { display: flex; flex-direction: column; gap: 6px; padding: 8px 12px 10px; font-size: 13px; }
  .ech { position: relative; display: block; width: 100%; padding-left: 40px; text-align: left; flex: none; font-size: 13px; }
  .pu { position: absolute; left: -40px; width: 35px; text-align: right; font-size: 10.5px; line-height: 1; opacity: 0.85; font-variant-numeric: tabular-nums; }
  .pmsg { position: absolute; inset: 0; display: grid; place-items: center; font-size: 12px; opacity: 0.9; }
  .pstrip { position: relative; display: block; height: 17px; margin-top: 3px; }
  .pstrip .pu { top: 3px; }
  .pstrip i { position: absolute; top: 0; bottom: 0; border-radius: 3px; font-size: 10.5px; font-weight: 600; line-height: 17px; text-align: center; font-style: normal; overflow: hidden; white-space: nowrap; }
  .pstrip .lv0 { background: color-mix(in srgb, var(--ink) 12%, transparent); }
  .pstrip .lv1 { background: color-mix(in srgb, var(--ink) 22%, transparent); }
  .pstrip .lv2 { background: color-mix(in srgb, var(--ink) 40%, transparent); }
  .pnow { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 2px; background: var(--ink); }
  .ecap { position: relative; display: block; height: 15px; margin-top: 2px; font-size: 11px; }
  .ecap span { position: absolute; top: 0; opacity: 0.8; white-space: nowrap; transform: translateX(-50%); }
  .ecap span.l { transform: none; }
  .ecap span.r { transform: translateX(-100%); }
  .split { display: flex; height: 18px; gap: 2px; border-radius: 5px; overflow: hidden; flex: none; }
  .split i, .split .sl { display: block; min-width: 2px; height: 100%; padding: 0; background: var(--ink); }
  .elines { display: flex; flex-direction: column; flex: none; }
  .erow { display: flex; gap: 8px; align-items: center; width: 100%; min-height: 31px; border-bottom: 1px solid var(--track); text-align: left; font-size: 13px; font-variant-numeric: tabular-nums; }
  .erow .rn { flex: 1; }
  .erow .rq { min-width: 58px; text-align: right; white-space: nowrap; opacity: 0.85; }
  .erow .rv { min-width: 44px; font-weight: 700; }
  .erow .chev { width: 8px; text-align: right; opacity: 0.7; }
  .erow.on { font-weight: 700; }
  .erow.on .chev { display: inline-block; transform: rotate(90deg); }
  .erow.tap:active { background: var(--track); }
  .sw { flex: none; width: 10px; height: 10px; border-radius: 3px; background: var(--ink); }
  .pb { position: relative; flex: none; width: 64px; height: 6px; border-radius: 6px; overflow: hidden; background: var(--track); }
  .pb i { position: absolute; inset: 0 auto 0 0; border-radius: 6px; background: var(--ink); }
  .emore { display: block; padding: 6px 0 6px; }
  .enote { display: block; margin-top: 2px; font-size: 11.5px; opacity: 0.85; }
  .edet .week { padding: 2px 0 0; border-top: 0; gap: 3px; flex: none; }
  .edet .wd { gap: 2px; font-size: 10.5px; }
  .edet .wb { height: 40px; }
  .edet .wd.ahead .wb i { background: transparent; box-shadow: inset 0 0 0 1.5px var(--ink); opacity: 1; }
  .edet .wu { align-self: end; font-size: 10.5px; opacity: 0.8; }
  .stage .edet { gap: 8px; padding: 12px 18px 14px; }
  .stage .erow { min-height: 34px; font-size: 14px; }
  .stage .edet .wb { height: 64px; }
  .stage .edet .wd { font-size: 12px; }
  .kr .erow { min-height: 27px; }
  .kr .edet { gap: 4px; padding-top: 6px; padding-bottom: 6px; }
  .kr .edet .wb { height: 26px; }
  .kr .emore { padding: 2px 0 4px; }
  .kz .edet { gap: 3px; }
  .kp .det > .chart { height: 76px; }
  .kp .det > .chart svg, .kp .det > .chart .cmsg { height: 54px; }
  .kp .det > .chart .clow { top: 38px; }
  .kr .det > .row.line { min-height: 30px; }
  .kr .fc.pd .dy { padding: 4px 2px 5px; }
  .kr .fc.pd .wg { width: 18px; height: 18px; margin: 1px 0 0; }
  .kr .fc.pd .hi { font-size: 14px; }
  .kz .det > .chart { height: 62px; margin-bottom: 4px; }
  .kz .det > .chart svg, .kz .det > .chart .cmsg { height: 40px; }
  .kz .det > .chart .ctop { top: 0; }
  .kz .det > .chart .clow { top: 27px; }
  .kc .figs.row2 .fig { min-height: 44px; padding: 6px 12px; flex-direction: row; align-items: center; justify-content: space-between; gap: 8px; }
  .kc .figs.row2 .fig .big { font-size: 20px; }
  .kc .figs.row2 .fsky .wg { width: 22px; height: 22px; }
  .kc .figs.row2 .fig .note { font-size: 12px; text-align: right; }
  .kf .det.out { display: flex; flex-wrap: wrap; column-gap: 14px; align-content: flex-start; }
  .kf .det.out > * { flex: 1 0 100%; }
  .kf .det.out > .row.line { flex: 1 0 40%; }
  .kf .det.out > .chart:first-child { margin-top: 6px; }
  .kf .det.out.cdet { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); grid-auto-rows: auto; column-gap: 14px; }
  .kf .det.out.cdet > .ech, .kf .det.out.cdet > .fc { grid-column: 1 / -1; }
  .kf .det.out.cdet > .ech { margin-top: 6px; }
  .kf .cdet.ran > .week, .kf .cdet.ran > .rstrip, .kf .cdet.ran > .rcap { display: none; }
  .kf .fc.pd { margin-bottom: 4px; }
  .kf .fc.pd .dy { display: grid; grid-template-columns: auto auto; justify-content: center; column-gap: 4px; align-items: baseline; }
  .kf .fc.pd .d, .kf .fc.pd .wg, .kf .fc.pd .c { grid-column: 1 / -1; justify-self: center; }

  @media (prefers-reduced-motion: reduce) {
    .tile, .stack .tile, .ctl, .fav, .pill, .fig, .back, .mpp, .mib, .mchip, .mf, .mcard { transition: background-color 250ms ease, color 250ms ease; }
    .tile:has(> .hit:active), .ctl:active, .fav:active, .pill:active, .fig:active, .back:active, .mpp:active, .mib:active, .mchip:active, .mf:active { transform: none; }
    .mf.new { animation: none; }
    .pics img { transition: none; }
    .wx > .hwrap, .rmid, .rmid.hid { transition: none; }
  }

  .hearth.wall .row, .hearth.wall .erow, .hearth.wall .eview.cpt .pill, .hearth.wall .eview.cpt .etop .fig,
  .hearth.wall .mchip, .hearth.wall .mf, .hearth.wall .fav, .hearth.wall .mmenu button { min-height: 56px; }
`;
