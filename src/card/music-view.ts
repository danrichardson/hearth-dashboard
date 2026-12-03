import { html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { keyed } from "lit/directives/keyed.js";
import { tiles } from "../model/tiles";
import { FEAT, can, favoritesFor, favoritesOf, joinable, mediaKey, muteStep, platformOf, playInSteps, playStep, playTarget, sonosOf, volumeStep } from "../model/music";
import { backFor, backSteps, basicItems, browseItems, favItems, favStep, favoritesNode, onSig, snapshotStep, type Back, type BrowseItem, type BrowseNode, type FavItem } from "../model/favs";
import { live } from "../model/read";
import { queueDomain } from "../model/queue";
import { applyMoves, arrange, favCols, groupVolume, houseOrder, musicCards, placeBack, stripCells, type CardRoom, type MCard } from "../model/cards";
import { glyph } from "./icons";
import { KINDS, KIND_NAME, LETTERS, maDriving, LIB_PAGE, RECENT_KEY, SEARCHES_KEY, allot, artistRows, byName, found, letterOf, letterStarts, libCells, maEntry, maPlayer, maStep, narrowRows, pastItems, pastLabel, remember, rememberPast, savedItems, songRows, stripWith, toSaved, whoOf, type Child, type MaKind, type Past, type Rows } from "../model/ma";
import type { HassLike, TileView } from "../model/types";
import { MusicSleep } from "./music-sleep";
import { FRESH, Lv, Opened, Pend, RAIL, Step, Took, isPlaying, isStopped } from "./base";

const GROW_TITLE = 150;
const FAV_UNDO = 4000;
const FAV_SETTLE = 3000;

export abstract class MusicView extends MusicSleep {
  protected _favBasic: Record<string, { at: number; items: BrowseItem[] | null }> = {};
  protected _basicNext: Record<string, { at: number; items: BrowseItem[] | null }> | null = null;

  protected _keepTook(states: HassLike["states"]): void {
    let took: Record<string, Took> | null = null;
    for (const [lead, t] of Object.entries(this._took)) {
      const p = this._pend[t.key];
      if (p && !p.failed) continue;
      const sig = onSig(states[lead]);
      const drop = !!p?.failed || sig === null || (t.sig !== null && sig !== t.sig);
      if (!drop && t.sig !== null) continue;
      took ??= { ...this._took };
      if (drop) delete took[lead];
      else took[lead] = { ...t, sig };
    }
    if (took) this._took = took;
  }

  protected _favs(lead: string): FavItem[] {
    if (lead && !sonosOf(this.hass!, this._cfg, lead)) return favItems([], this._favBasic[platformOf(this.hass!, this._cfg, lead)]?.items ?? null);
    const names = favoritesFor(this.hass!, this._cfg, lead);
    const b = this._favIds;
    return favItems(names, b && b.sig === names.join("\n") ? b.items : null);
  }

  protected _wantFavs(): void {
    const h = this.hass;
    if (!h?.callWS || this._inflight.has("favs")) return;
    const ids = [this._cfg.play_room, ...this._cfg.entities.players.map((p) => p.entity)];
    this._wantBasic(ids);
    const who = ids.find((id) => sonosOf(h, this._cfg, id) && favoritesOf(live(h, id)).length);
    if (!who) return;
    const sig = favoritesOf(live(h, who)).join("\n");
    const have = this._favIds;
    if (have && have.sig === sig && !this._favStale && (have.items || Date.now() - have.at < FRESH)) return;
    this._favStale = false;
    this._inflight.add("favs");
    const ws = (type: string, id: string) => h.callWS!<BrowseNode>({ type: "media_player/browse_media", entity_id: who, media_content_type: type, media_content_id: id });
    ws("favorites", "")
      .then((root) =>
        Promise.all(
          (root?.children ?? []).filter((c) => c.media_content_type === "favorites_folder").map((c) => ws("favorites_folder", c.media_content_id).then((node) => ({ cls: c.media_content_id, node }))),
        ),
      )
      .then((folders) => {
        const items = browseItems(folders);
        return items.length ? items : null;
      })
      .catch(() => null)
      .then((items) => {
        this._inflight.delete("favs");
        this._favNext = { sig, at: Date.now(), items };
        this._favApply();
      });
  }

  protected _wantBasic(ids: string[]): void {
    const h = this.hass;
    if (!h?.callWS) return;
    const by = new Map<string, string>();
    for (const id of ids) {
      if (!id || sonosOf(h, this._cfg, id) || !live(h, id) || !can(h, id, FEAT.BROWSE) || !can(h, id, FEAT.PLAY_MEDIA)) continue;
      const p = platformOf(h, this._cfg, id);
      if (!by.has(p)) by.set(p, id);
    }
    for (const [p, who] of by) {
      const key = `bfavs:${p}`;
      const have = this._basicNext?.[p] ?? this._favBasic[p];
      if (this._inflight.has(key) || (have && Date.now() - have.at < FRESH)) continue;
      this._inflight.add(key);
      const ws = (type?: string, id?: string) =>
        h.callWS!<BrowseNode>({ type: "media_player/browse_media", entity_id: who, ...(type !== undefined ? { media_content_type: type, media_content_id: id ?? "" } : {}) });
      ws()
        .then((root) => {
          const f = favoritesNode(root);
          if (!f) return [];
          return ws(f.media_content_type, f.media_content_id).then((node) =>
            Promise.all((node?.children ?? []).filter((c) => !c.can_play && c.can_expand).slice(0, 6).map((c) => ws(c.media_content_type, c.media_content_id).catch(() => null))).then((more) => basicItems([node, ...more])),
          );
        })
        .catch(() => null)
        .then((items) => {
          this._inflight.delete(key);
          this._basicNext = { ...(this._basicNext ?? this._favBasic), [p]: { at: Date.now(), items: items && items.length ? items : null } };
          this._favApply();
        });
    }
  }

  protected _favApply(): void {
    if ((!this._favNext && !this._basicNext) || (this._open === "music" && (this._g || this._mfavs))) return;
    if (this._favNext) this._favIds = this._favNext;
    if (this._basicNext) this._favBasic = this._basicNext;
    this._favNext = null;
    this._basicNext = null;
    this.requestUpdate();
  }

  protected _tookOn(lead: string, item: FavItem): boolean {
    const t = this._took[lead];
    return !!t && t.sig !== null && (t.id && item.id ? t.id === item.id : t.name === item.name);
  }

  protected _isOn(lead: string, byName: boolean, item: FavItem): boolean {
    const t = this._took[lead];
    if (t && t.sig !== null) return t.id && item.id ? t.id === item.id : t.name === item.name;
    return byName;
  }

  protected _favTap(lead: string, item: FavItem, on: boolean, quiet: string[] | null): void {
    const h = this.hass;
    if (!h) return;
    const key = `fav:${lead}:${item.id ?? item.name}`;
    const cur = this._pend[key];
    if (cur && !cur.failed) return;
    const e = h.states[lead];
    const t = this._took[lead];
    const mine = !!t && t.sig !== null && (t.id && item.id ? t.id === item.id : t.name === item.name);
    const sonos = sonosOf(h, this._cfg, lead);
    if (mine && t.back) {
      const back = t.back;
      this._took = { ...this._took, [lead]: { ...t, back: null } };
      if (!sonos && !can(h, lead, FEAT.PAUSE)) return this._call(key, lead, "media_player", "media_stop", {}, "idle", isStopped);
      return this._run(key, lead, back.how === "restore" ? back.was : back.how === "pause" ? "paused" : "playing", backSteps(lead, back, mediaKey(e)));
    }
    if (on && !quiet) {
      if (e?.state === "playing") return this._call(key, lead, "media_player", "media_pause", {}, "paused", isStopped);
      return this._call(key, lead, "media_player", "media_play", {}, "playing", isPlaying);
    }
    if (item.ma) {
      const player = maPlayer(h, lead);
      if (!player) return;
      const step = maStep(player, lead, item, e);
      const joins = quiet ? playInSteps(h, lead, quiet, item, (id) => joinable(h, this._cfg, lead, id)).slice(0, -1) : [];
      this._took = { ...this._took, [lead]: { id: item.id, name: item.name, back: { how: "pause" }, sig: null, key } };
      return this._run(key, lead, "playing", [...joins, step]);
    }
    const back: Back = sonos ? backFor(e, this._favs(lead), item, !!quiet, t && t.sig !== null ? t : null) : { how: "pause" };
    const play = quiet ? playInSteps(h, lead, quiet, item, (id) => joinable(h, this._cfg, lead, id)) : [favStep(lead, item, isPlaying(e) ? mediaKey(e) : null)];
    this._took = { ...this._took, [lead]: { id: item.id, name: item.name, back, sig: null, key } };
    this._run(key, lead, "playing", back.how === "restore" ? [snapshotStep(lead), ...play] : play);
  }

  protected _playTap(v: TileView): void {
    const id = v.entity;
    const key = `play:${id}`;
    if (v.playing) return this._call(key, id, "media_player", "media_pause", {}, "paused", isStopped);
    const at = this._target();
    const to = !v.loaded && this.hass ? (at ? { target: at.lead, ids: at.rooms.flatMap((r) => r.ids) } : playTarget(this.hass, this._cfg)) : undefined;
    const first = to ? this._favs(to.target)[0] : undefined;
    if (to && first) return this._run(key, to.target, "playing", playInSteps(this.hass!, to.target, to.ids, first, (x) => joinable(this.hass!, this._cfg, to.target, x)));
    this._call(key, id, "media_player", "media_play", {}, "playing", isPlaying);
  }

  protected _skip(lead: string, dir: "next" | "prev"): void {
    const before = mediaKey(this.hass?.states[lead]);
    const service = dir === "next" ? "media_next_track" : "media_previous_track";
    const via = (this.hass && maDriving(this.hass, lead)) ?? lead;
    this._run(`skip:${lead}`, lead, dir, [{ domain: "media_player", service, data: { entity_id: via }, done: (s) => !!s[lead] && mediaKey(s[lead]) !== before }]);
  }

  protected _said(v: TileView): string {
    if (v.key !== "music") return v.sub;
    return this._pend[`play:${v.entity}`]?.failed || this._pend[`skip:${v.entity}`]?.failed ? "No answer" : v.sub;
  }
  protected _mcards(v: TileView): { cards: MCard[]; mark: MCard | null; favs: FavItem[] } {
    const h = this.hass!;
    const order = houseOrder(this._cfg);
    this._moves = this._moves.filter((m) => this._pend[m.key]);
    const moving = this._moves.filter((m) => !this._pend[m.key]!.failed);
    const raw = musicCards(h, this._cfg, this._now, this._asked);
    const together = (a: string, b: string) => raw.some((c) => c.rooms.some((r) => r.name === a) && c.rooms.some((r) => r.name === b));
    for (const k of new Set(this._moves.filter((m) => !m.back && this._pend[m.key]!.failed).map((m) => m.key))) {
      const ms = this._moves.filter((m) => m.key === k);
      ms.forEach((m) => (m.back = true));
      const was = ms[0]!.was;
      const rooms = ms.filter((m) => m.to === null || !together(m.room, m.to)).map((m) => m.room);
      if (was && this._mmem && rooms.length) this._mmem = placeBack(this._mmem, was, rooms);
    }
    const lv = this._mLevel;
    this._mLevel = undefined;
    const { cards, mem } = arrange(applyMoves(raw, moving, order), this._mmem, order, this._rail ? { ...(lv !== undefined ? { level: lv } : {}), fill: this._mKeep } : {});
    this._mmem = mem;
    this._mlast = cards;
    const has = (room: string | null) => (room ? (cards.find((c) => c.key === room) ?? cards.find((c) => c.rooms.some((r) => r.name === room))) : undefined);
    const holds = (id: string) => cards.find((c) => c.lead === id || c.rooms.some((r) => r.ids.includes(id)));
    const music = (c: MCard | undefined) => (c && c.kind !== "tv" ? c : undefined);
    const mark = has(this._mark) ?? (this._cfg.wall ? music(holds(this._cfg.play_room)) : undefined) ?? music(v.loaded ? holds(v.entity) : undefined) ?? music(holds(this._cfg.play_room)) ?? cards.find((c) => c.kind !== "tv") ?? cards[0] ?? null;
    this._markNow = mark?.key ?? null;
    const own = this._favs(mark?.lead ?? this._cfg.play_room);
    const favs = stripWith(own, this._recentList(), this._mcols(this._rail), this._maHere(mark?.lead ?? this._cfg.play_room));
    this._mfavList = favs;
    return { cards, mark, favs };
  }

  protected _target(): MCard | null {
    if (!this._mark || !this.hass) return null;
    const cards = musicCards(this.hass, this._cfg, this._now, this._asked);
    return cards.find((c) => c.key === this._mark) ?? cards.find((c) => c.rooms.some((r) => r.name === this._mark)) ?? null;
  }

  protected _mcols(wide: boolean): number {
    return favCols(wide ? this._w - 20 - (this._tall ? 0 : RAIL + 10) - 28 : this._w - 20 - 28);
  }

  protected _musicOpen(v: TileView, wide: boolean): TemplateResult {
    const { cards, mark, favs } = this._mcards(v);
    const f = this._mf;
    const lv: Lv = wide ? f.lv : f.lv === "M" ? "W" : f.lv;
    const cols = this._mcols(wide);
    this._mModelSig = [
      cards.map((c) => `${c.kind}:${c.rooms.map((r) => (this._pend[`vol:${r.name}`]?.failed || this._pend[`mute:${r.name}`]?.failed || this._roomPend(r.name) === "failed" ? "No answer" : r.name) + (r.muted ? "~" : "")).join(",")}`).join(";"),
      favs.length,
      cols,
    ].join("|");
    const draw = (list: MCard[]) => repeat(list, (c) => c.key, (c) => this._mcard(c, lv, wide, c === mark));
    const body = wide
      ? html`<div class="mcols">${([0, 1] as const).map((n) => html`<div class="mcol">${draw(cards.filter((c) => c.col === n))}</div>`)}</div>`
      : html`<div class="mlist">${draw(cards)}</div>`;
    return html`${wide ? nothing : this._mhead(v, mark)}
      <div
        class="mu ${this._mfavs ? "more" : ""} ${this._drag ? "dragging" : ""} ${lv === "X" ? "gx" : lv === "L" ? "gl" : ""}"
        @click=${this._muTap}
        @pointerdown=${this._pdown}
        @touchmove=${{ handleEvent: this._tslide, passive: false }}
        @contextmenu=${this._ctx}
      >
        <div class="mcards">${body}</div>
        ${this._mstrip(favs, mark, f.rows, cols)} ${this._mfavs ? this._mraised(favs, mark, f.rows, cols) : nothing}
        ${this._ms ? this._msPanel(mark) : nothing}
      </div>`;
  }

  protected _mhead(v: TileView, mark: MCard | null): TemplateResult {
    const sub = this._said(v);
    return html`<div class="mhrow">
      <button class="mhead" aria-expanded="true" aria-label=${[v.name, v.head, sub, "Close"].filter(Boolean).join(". ")} @click=${this._close}>
        <span class="name">${v.name}</span>${v.tone === "trouble" ? html`<b class="mtrouble">${v.head}</b>` : nothing}
      </button>
      ${mark?.kind === "music" && this._sleeps(mark) ? this._moon(mark, true) : nothing}
    </div>`;
  }

  protected _muTap = (e: Event): void => {
    if ((e.target as Element).closest("button, input, label, .mrail, .mlsc")) return;
    if (this._ms) this._msClose();
    else if (this._mfavs) this._mfavs = false;
    else if (this._vol) this._vol = null;
    else this._close();
  };

  protected _mcard(c: MCard, lv: Lv, wide: boolean, marked: boolean): TemplateResult {
    const multi = c.rooms.length > 1;
    const fold = lv === "F";
    const each = wide && (lv === "W" || lv === "L" || lv === "X");
    const lend = multi && !each;
    const one = lend ? c.rooms.find((r) => r.name === this._vol) : undefined;
    const r0 = c.rooms[0]!;
    const line = () => this._mline(c, one ?? (multi ? null : r0));
    const said = !!c.muted && multi && !fold && !one;
    const chips = () => html`<div class="mchips">${c.rooms.map((r) => this._mchip(c, r, lend, !said))}</div>`;
    const rrow = (r: CardRoom) => html`<div class="mrrow">${this._mchip(c, r, false, !said)}${this._mslider(c, r)}</div>`;
    let top: TemplateResult | typeof nothing = nothing;
    let rest: TemplateResult | typeof nothing;
    if (c.kind !== "idle") {
      const failed = this._pend[`play:${c.lead}`]?.failed || this._pend[`skip:${c.lead}`]?.failed || this._pend[`sleep:${c.lead}`]?.failed || this._pend[`every:${c.key}`]?.failed || this._pend[`group:${c.key}`]?.failed;
      top = html`<div class="mtop">
        <div class="mchead">
          ${fold && !multi ? this._mchip(c, r0, false) : this._mart(c)}
          <span class="mct"
            >${fold
              ? html`<b>${failed ? "No answer" : c.title}</b>${this._mslider(c, one ?? (multi ? null : r0))}`
              : html`<b>${failed ? "No answer" : c.title}</b>${c.artist ? html`<i>${c.artist}</i>` : nothing}`}</span
          >
        </div>
        ${c.kind === "music" ? html`${this._qBtn(c)}${wide && this._sleeps(c) ? this._moon(c, false) : nothing}${wide && c.prev ? this._mskip(c, "prev") : nothing}${c.next ? this._mskip(c, "next") : nothing}${c.pp === false ? nothing : this._mpp(c, !wide && !marked)}` : nothing}
      </div>`;
      rest = fold ? (multi ? chips() : nothing) : each ? html`${multi ? line() : nothing}${c.rooms.map(rrow)}` : multi ? html`${line()}${chips()}` : rrow(r0);
    } else rest = !multi ? rrow(r0) : each ? html`${line()}${c.rooms.map(rrow)}` : html`${line()}${chips()}`;
    const what = c.kind === "idle" ? "quiet" : c.kind === "tv" ? "the TV's sound" : `${c.title}${c.playing ? "" : ", paused"}`;
    const target = this._drag?.target === c.key;
    const lift = this._drag?.group === c.key;
    return html`<div class="mcard k-${c.kind} ${marked ? "mk" : ""} ${c.playing ? "playing" : ""} ${target ? "target" : ""} ${lift ? "lift" : ""}" data-key=${`c:${c.key}`} data-card=${c.key}>
      <button
        class="chit"
        aria-pressed=${String(marked)}
        aria-label=${`${c.rooms.map((r) => r.name).join(", ")}: ${what}. ${marked ? "Favorites play here" : "Play favorites here"}`}
        @click=${() => this._markTap(c)}
      ></button>
      ${top}${rest}
    </div>`;
  }

  protected _mart(c: MCard): TemplateResult {
    return html`<span class="mart">${glyph(c.kind === "tv" ? "tv" : "note", true)}${this._art(c.cover)}</span>`;
  }

  protected _art(url: string | null | undefined): TemplateResult | typeof nothing {
    if (!url) return nothing;
    let src = url;
    try {
      src = new URL(url, location.origin).href;
    } catch {
      return nothing;
    }
    return html`<img
      class="art"
      src=${src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable="false"
      @load=${(e: Event) => (e.target as HTMLElement).classList.remove("gone")}
      @error=${(e: Event) => (e.target as HTMLElement).classList.add("gone")}
    />`;
  }

  protected _mpp(c: MCard, badge = false): TemplateResult {
    const key = `play:${c.lead}`;
    const p = this._pend[key];
    const busy = !!p && !p.failed;
    const left = badge ? this._sleepOf(c.lead) : null;
    return html`<button
      class="mpp ${busy ? "pend" : ""}"
      aria-label=${`${busy ? (p.want === "playing" ? "Starting" : "Pausing") : c.playing ? "Pause" : "Play"}${left === null ? "" : `. Sleeps in ${left} minutes`}`}
      aria-busy=${String(busy)}
      @click=${() => this._run(key, c.lead, c.playing ? "paused" : "playing", [playStep(c.lead, !c.playing, c.playing || !this.hass ? null : maDriving(this.hass, c.lead))])}
    >
      ${glyph(c.playing ? "pause" : "play", true)}${left === null ? nothing : html`<i class="mzz">${glyph("sleep", true)}</i>`}
    </button>`;
  }

  protected _mskip(c: MCard, dir: "next" | "prev"): TemplateResult {
    const p = this._pend[`skip:${c.lead}`];
    const busy = !!p && !p.failed && p.want === dir;
    return html`<button
      class="mib ${dir === "prev" ? "mprev" : ""} ${busy ? "pend" : ""}"
      aria-label=${dir === "next" ? "Next track" : "Previous track"}
      aria-busy=${String(busy)}
      @click=${() => this._skip(c.lead, dir)}
    >
      ${glyph(dir, true)}
    </button>`;
  }

  protected _mchip(c: MCard, r: CardRoom, lend: boolean, cross = true): TemplateResult {
    const sel = lend && this._vol === r.name;
    const ask = r.offline && (c.kind === "idle" || !r.live.length);
    const moved = this._roomPend(r.name);
    const failed = this._pend[`vol:${r.name}`]?.failed || this._pend[`mute:${r.name}`]?.failed || moved === "failed";
    const busy = !!r.moving || moved === "busy";
    const gone = !!r.lost && !r.live.length;
    const label = `${ask ? `${r.name}, not answering. ${r.asked ? "Stop asking" : "Ask for it"}` : gone ? `${r.name}, no data` : lend ? `${r.name}. ${sel ? "Volume of all rooms" : "Its volume"}` : r.name}${r.muted ? ", muted" : ""}`;
    return html`<button
      class="mchip ${sel ? "lent" : ""} ${r.offline || gone ? "none" : ""} ${r.asked ? "asked" : ""} ${busy ? "pend" : ""} ${this._drag?.room === r.name ? "lift" : ""}"
      data-key=${`r:${r.name}`}
      data-room=${r.name}
      aria-label=${label}
      aria-pressed=${String(ask ? r.asked : sel)}
      aria-busy=${String(busy)}
      @click=${() => this._chipTap(c, r, lend)}
    >
      ${failed ? "No answer" : r.name}${r.muted && cross && !failed ? glyph("sound", false) : nothing}
    </button>`;
  }

  protected _chipTap(c: MCard, r: CardRoom, lend: boolean): void {
    if (r.offline && (c.kind === "idle" || !r.live.length)) {
      this._asked = r.asked ? this._asked.filter((n) => n !== r.name) : [...this._asked, r.name];
      return;
    }
    if (r.lost && !r.live.length) return this._more(r.ids[0]);
    if (!lend) return this._markTap(c);
    this._vol = this._vol === r.name ? null : r.name;
    if (this._markNow !== c.key) this._markTap(c);
    this._mfavs = false;
  }

  protected _markTap(c: MCard): void {
    this._mfavs = false;
    if (this._markNow !== c.key) {
      this._markPrev = this._markNow;
      this._mark = c.key;
    } else if (this._markPrev && this._markPrev !== c.key && this._mlast.some((x) => x.key === this._markPrev || x.rooms.some((r) => r.name === this._markPrev))) {
      this._mark = this._markPrev;
      this._markPrev = c.key;
    }
  }

  protected _mline(c: MCard, r: CardRoom | null): TemplateResult {
    const failed = !r && (this._pend[`gvol:${c.key}`]?.failed || this._pend[`mute:${c.key}`]?.failed);
    const lent = r && c.rooms.length > 1 ? html`<span class="mvn w"><b>${r.name}</b>${houseOrder(this._cfg).map((n) => html`<i aria-hidden="true">${n}</i>`)}</span>` : null;
    return html`<label class="mvl">${lent ?? (failed ? html`<span class="mvn">No answer</span>` : this._mmute(c, r))}${this._mslider(c, r)}</label>`;
  }

  protected _mmute(c: MCard, r: CardRoom | null): TemplateResult {
    const muted = r ? !!r.muted : !!c.muted;
    const p = this._pend[`mute:${r ? r.name : c.key}`];
    const busy = !!p && !p.failed;
    const who = r ? r.name : c.rooms.length > 1 ? "every room" : c.rooms[0]!.name;
    return html`<button
      class="mmute ${busy ? "pend" : ""} ${muted ? "on" : ""}"
      aria-pressed=${String(muted)}
      aria-label=${`${muted ? "Unmute" : "Mute"} ${who}`}
      aria-busy=${String(busy)}
      @click=${(e: Event) => {
        e.preventDefault();
        this._mute(c, r);
      }}
    >
      ${glyph("sound", !muted)}
    </button>`;
  }

  protected _mute(c: MCard, r: CardRoom | null): void {
    const rooms = r ? [r] : c.rooms;
    const ids = rooms.flatMap((x) => x.live);
    if (!ids.length) return;
    const mute = !(r ? r.muted : c.muted);
    this._run(`mute:${r ? r.name : c.key}`, ids[0]!, String(mute), [muteStep(ids, mute)]);
  }

  protected _mslider(c: MCard, r: CardRoom | null): TemplateResult {
    const key = r ? `vol:${r.name}` : `gvol:${c.key}`;
    const p = this._pend[key];
    const busy = !!p && !p.failed;
    const now = r ? r.volume : c.volume;
    const v = Math.round((busy ? Number(p.want) : (now ?? 0)) * 100);
    const muted = r ? !!r.muted : !!c.muted;
    return html`<input
      type="range"
      class="mvs ${busy ? "pend" : ""} ${muted ? "muted" : ""}"
      min="0"
      max="100"
      step="1"
      .value=${String(v)}
      ?disabled=${now === null}
      aria-label=${`Volume, ${r ? r.name : "all rooms"}${muted ? ", muted" : ""}`}
      aria-busy=${String(busy)}
      @change=${(e: Event) => this._volSet(c, r, Number((e.target as HTMLInputElement).value))}
    />`;
  }

  protected _volSet(c: MCard, r: CardRoom | null, pct: number): void {
    const level = Math.max(0, Math.min(1, Math.round(pct) / 100));
    const key = r ? `vol:${r.name}` : `gvol:${c.key}`;
    const parts = r ? (r.live.length ? [{ ids: r.live, level }] : []) : groupVolume(c, level);
    if (!parts.length) return;
    if (!this.hass?.callService) return this._more(parts[0]!.ids[0]);
    const steps = parts.map((x) => volumeStep(x.ids, x.level));
    const step: Step = { ...steps[0]!, also: steps.slice(1).map((s) => s.data), done: (s) => steps.every((x) => x.done(s)) };
    clearTimeout(this._pend[key]?.timer);
    this._pend = { ...this._pend, [key]: { entity: parts[0]!.ids[0]!, want: String(level), failed: false, timer: this._timer(key, step), done: step.done, steps: [] } };
    this._send(key, step);
  }

  protected _mstrip(favs: FavItem[], mark: MCard | null, rows: number, cols: number): TemplateResult | typeof nothing {
    if (this._mf.hide && this._rail && favs.length) {
      return html`<div class="mfb hid">
        <button class="mshow" @click=${this._unhide}>Show favorites</button>
      </div>`;
    }
    const cells = this._cells(favs, rows);
    const { shown, dots } = stripCells(cells.length, rows, cols);
    if (!shown) return nothing;
    return html`<div class="mfb"><div class="mfg" style="--fc:${cols}">${cells.slice(0, shown).map(([f, i]) => this._mfav(f, i, mark))}${dots ? this._mdots() : nothing}</div></div>`;
  }

  protected _cells(favs: FavItem[], rows: number): Array<[FavItem, number]> {
    const all = favs.map((f, i) => [f, i] as [FavItem, number]);
    return rows > 1 ? all : all.filter(([f]) => f.cell !== "pad");
  }

  protected _mraised(favs: FavItem[], mark: MCard | null, rows: number, cols: number): TemplateResult {
    const cells = this._cells(favs, rows);
    const n = rows ? rows * cols - 1 : 0;
    const max = Math.floor((this._mbox.mu - 12 + 5) / (this._mbox.cell + 5));
    let extra = cells.length - n;
    while (extra > 0 && Math.ceil(extra / cols) + rows > max) extra--;
    const k = Math.ceil(extra / cols) * cols - extra;
    return html`<div class="mfb all"><div class="mfg" style="--fc:${cols}">
      ${cells.slice(n, n + extra).map(([f, i]) => this._mfav(f, i, mark, true))}${k ? html`<span style="grid-column: span ${k}"></span>` : nothing}
      ${cells.slice(0, n).map(([f, i]) => this._mfav(f, i, mark))}${this._mdots()}
    </div></div>`;
  }

  protected _unhide = (): void => {
    this._mfSig = "";
    this._mf = { ...this._mf, hide: false };
  };

  protected _mdots(): TemplateResult {
    return html`<button
      class="mf mdots ${this._mfavs ? "on" : ""}"
      aria-expanded=${String(this._mfavs)}
      aria-label=${this._mfavs ? "Fewer favorites" : "More favorites"}
      @click=${() => {
        this._mfavs = !this._mfavs;
        this._focusDots = true;
      }}
    >
      ${glyph("dots", true)}
    </button>`;
  }

  protected _mfav(item: FavItem, i: number, mark: MCard | null, fresh = false): TemplateResult {
    if (item.cell === "search") return html`<button class="mf msearch" aria-label="Search Apple Music" @click=${() => this._msOpen("")}>${glyph("search", true)}</button>`;
    if (item.cell === "pad") return html`<span class="mpad" aria-hidden="true"></span>`;
    const player = mark?.lead ?? this._cfg.play_room;
    const on = !!mark && this._isOn(player, mark.on === item.name, item);
    const p = this._pend[`fav:${player}:${item.id ?? item.name}`];
    const busy = !!p && !p.failed;
    const playing = this.hass?.states[player]?.state === "playing";
    const t = this._took[player];
    const back = on && t?.back && t.sig !== null ? t.back : null;
    const again = back ? (back.how === "input" ? "Back to the TV" : back.how === "replay" ? `Back to ${back.fav.name}` : back.how === "restore" ? "Back to what played before" : "Pause") : playing ? "Pause" : "Play";
    const name = item.nth ? `${item.name}, the ${["first", "second", "third"][item.nth - 1] ?? item.nth}` : item.name;
    const gone = item.id ? this._favGone.find((g) => g.id === item.id) : undefined;
    const lost = !!item.id && (this._favFail[item.id] ?? 0) > Date.now();
    return html`<button
      class="mf ${on ? "on" : ""} ${busy ? "pend" : ""} ${fresh ? "new" : ""} ${this._drag?.fav === i ? "lift" : ""} ${gone ? "gone" : ""}"
      data-fav=${i}
      aria-label=${gone ? `${name}, removed. Keep it` : on ? `${name}, ${playing ? "playing" : "paused"}. ${again}` : `Play ${name}`}
      aria-pressed=${String(on)}
      aria-busy=${String(busy)}
      @click=${() => (gone ? this._favKeep(gone) : this._favOn(mark, item))}
    >
      <span>${p?.failed || lost ? "No answer" : item.name}</span>
    </button>`;
  }
  protected _favGone: Array<{ id: string; timer?: number; out?: boolean }> = [];
  protected _favFail: Record<string, number> = {};
  protected _favStale = false;

  protected _favRemovable(item: FavItem): boolean {
    return !!item.id?.startsWith("FV:") && !item.ma && !item.type && !item.cell && !!this._favWho() && !this._favGone.some((g) => g.id === item.id);
  }

  protected _favWho(): string | null {
    const h = this.hass;
    if (!h || !queueDomain(h, "fav_remove")) return null;
    return [this._cfg.play_room, ...this._cfg.entities.players.map((p) => p.entity)].find((id) => !!id && sonosOf(h, this._cfg, id) && !!live(h, id)) ?? null;
  }

  protected _favRemove(item: FavItem): void {
    const id = item.id;
    if (!id) return;
    const g: { id: string; timer?: number; out?: boolean } = { id };
    g.timer = window.setTimeout(() => {
      g.out = true;
      this.requestUpdate();
      const who = this._favWho();
      const ask = who ? this.hass?.callService?.(queueDomain(this.hass, "fav_remove") ?? "hearth_queue", "fav_remove", { entity_id: who, item_id: id }) : undefined;
      void (ask ?? Promise.reject(new Error("no speaker")))
        .then(() => new Promise((ok) => setTimeout(ok, FAV_SETTLE)))
        .then(() => {
          this._favStale = true;
          this._wantFavs();
          return new Promise((ok) => setTimeout(ok, FAV_SETTLE * 2));
        })
        .catch(() => {
          this._favFail = { ...this._favFail, [id]: Date.now() + 10_000 };
          setTimeout(() => this.requestUpdate(), 10_050);
        })
        .finally(() => {
          this._favGone = this._favGone.filter((x) => x !== g);
          this.requestUpdate();
        });
    }, FAV_UNDO);
    this._favGone = [...this._favGone, g];
    this.requestUpdate();
  }

  protected _favKeep(g: { id: string; timer?: number; out?: boolean }): void {
    if (g.out) return;
    clearTimeout(g.timer);
    this._favGone = this._favGone.filter((x) => x !== g);
    this.requestUpdate();
  }

  protected _favOn(c: MCard | null, item: FavItem): void {
    const player = c?.lead ?? this._cfg.play_room;
    const on = !!c && this._isOn(player, c.on === item.name, item);
    this._favTap(player, item, on, !c || c.kind === "idle" ? (c ? c.rooms.flatMap((r) => r.ids) : [player]) : null);
  }

  protected _favDrop(i: number, key: string): void {
    const item = this._mfavList[i];
    const c = this._mlast.find((k) => k.key === key);
    if (!item || !c || item.cell) return;
    if (this._markNow !== c.key) {
      this._markPrev = this._markNow;
      this._mark = c.key;
    }
    this._mfavs = false;
    this._favOn(c, item);
  }
  protected _recent: FavItem[] | null = null;
  protected _past: Past[] | null = null;
  protected _msWho: { uri: string; rows: Rows } | null = null;
  protected _msBox = { h: 0, cell: 52, cols: 2, lift: 0 };
  protected _msFrom: number | null = null;
  protected _msFocus = false;
  protected _msT?: number;
  protected _msSeq = 0;
  protected _libNew: Partial<Record<MaKind, FavItem[]>> | null = null;
  protected _libAll: Partial<Record<MaKind, { items: FavItem[]; at: Record<string, number> } | "busy" | "failed">> = {};
  protected _libTop = 0;
  protected _libRaf = 0;
  protected _railing = false;

  protected _maHere(lead: string): boolean {
    const h = this.hass;
    return !!h?.callWS && !!maEntry(h) && !!maPlayer(h, lead);
  }

  protected _userData(key: string, set: (v: unknown) => void): void {
    const h = this.hass;
    if (!h?.callWS || this._inflight.has(key)) return;
    this._inflight.add(key);
    h.callWS<{ value?: unknown }>({ type: "frontend/get_user_data", key })
      .then((r) => r?.value)
      .catch(() => null)
      .then((v) => {
        this._inflight.delete(key);
        set(v);
        this.requestUpdate();
      });
  }

  protected _recentList(): FavItem[] {
    if (this._recent === null && this.hass && maEntry(this.hass)) this._userData(RECENT_KEY, (v) => (this._recent = savedItems(v)));
    return this._recent ?? [];
  }

  protected _msOpen(q: string): void {
    const mu = this.renderRoot.querySelector<HTMLElement>(".mu");
    const box = mu?.querySelector<HTMLElement>(".mfb:not(.all)");
    this._msFrom = mu && box ? box.getBoundingClientRect().top - mu.getBoundingClientRect().top : null;
    this._mfavs = false;
    this._vol = null;
    this._ms = { q, who: null, kind: null, rows: null };
    this._msFocus = true;
    if (this._past === null) this._userData(SEARCHES_KEY, (v) => (this._past = pastItems(v)));
    this._libLatest();
    window.visualViewport?.addEventListener("resize", this._msVv);
    if (q) this._msAsk();
  }

  protected _msClose = (): void => {
    const el = this.renderRoot.querySelector<HTMLElement>(".msr");
    const mu = this.renderRoot.querySelector<HTMLElement>(".mu");
    const box = mu?.querySelector<HTMLElement>(".mfb:not(.all)");
    window.visualViewport?.removeEventListener("resize", this._msVv);
    clearTimeout(this._msT);
    const done = () => {
      if (this._ms) this._ms = null;
    };
    if (!el || !mu || !box || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const to = box.getBoundingClientRect().top - mu.getBoundingClientRect().top;
    el.style.pointerEvents = "none";
    el.animate([{ top: "0px" }, { top: `${to}px` }], { duration: 180, easing: "ease-in", fill: "forwards" }).finished.then(done, done);
  };

  protected _msVv = (): void => this._msMeasure();

  protected _msInput = (e: Event): void => {
    const q = (e.target as HTMLInputElement).value;
    if (!this._ms) return;
    this._ms = { ...this._ms, q };
    clearTimeout(this._msT);
    if (this._ms.who) return this._msAsk();
    this._msT = window.setTimeout(() => this._msAsk(), 250);
  };

  protected _msKey = (e: KeyboardEvent): void => {
    const ms = this._ms;
    if (e.key !== "Backspace" || !ms || (e.target as HTMLInputElement).value) return;
    if (ms.kind) this._msOff("kind");
    else if (ms.who) this._msOff("who");
  };

  protected _msAsk(): void {
    const h = this.hass;
    const ms = this._ms;
    const entry = h ? maEntry(h) : null;
    if (!h?.callWS || !ms || !entry) return;
    const seq = ++this._msSeq;
    const set = (a: { rows: Rows; failed: boolean }) => {
      if (seq !== this._msSeq || !this._ms) return;
      this._ms = { ...this._ms, ...a, busy: false };
    };
    const who = ms.who;
    if (who) {
      const have = this._msWho?.uri === who.uri ? this._msWho.rows : null;
      if (have) return set({ rows: narrowRows(have, ms.kind, ms.q), failed: false });
      const player = maPlayer(h, this._mlast.find((c) => c.key === this._markNow)?.lead ?? this._cfg.play_room) ?? Object.keys(h.entities ?? {}).find((id) => id.startsWith("media_player.") && h.entities![id]!.platform === "music_assistant");
      const browse = (id: string, type: string) =>
        player
          ? h.callWS!<{ children?: Child[] }>({ type: "media_player/browse_media", entity_id: player, media_content_id: id, media_content_type: type }).then((n) => n?.children ?? [], () => null)
          : Promise.resolve(null);
      this._ms = { ...ms, busy: true };
      const got: Promise<Rows> =
        who.type === "artist"
          ? Promise.all([
              who.uri.startsWith("library://") ? browse(who.uri, "artist") : Promise.resolve(null),
              h.callWS<{ response?: unknown }>({ type: "call_service", domain: "music_assistant", service: "search", service_data: { config_entry_id: entry, name: who.name, artist: who.name, media_type: ["album", "playlist", "track"], limit: 40 }, return_response: true }).then((r) => r?.response),
            ]).then(([lib, resp]) => artistRows(who, lib, resp))
          : browse(who.uri, who.type).then((c) => (c === null ? Promise.reject(new Error("browse")) : songRows(who, c)));
      got.then(
        (rows) => {
          this._msWho = { uri: who.uri, rows };
          const now = this._ms;
          set({ rows: narrowRows(rows, now?.kind ?? null, now?.q ?? ""), failed: false });
        },
        () => set({ rows: [], failed: true }),
      );
      return;
    }
    const q = ms.q.trim();
    if (ms.kind && q.length < 2) {
      this._libTop = 0;
      this._libLoad(ms.kind);
      return set({ rows: [], failed: false });
    }
    if (q.length < 2) return set({ rows: null as unknown as Rows, failed: false });
    this._ms = { ...ms, busy: true };
    h.callWS<{ response?: unknown }>({
      type: "call_service",
      domain: "music_assistant",
      service: "search",
      service_data: { config_entry_id: entry, name: q, limit: ms.kind ? 40 : 12, ...(ms.kind ? { media_type: [ms.kind] } : {}) },
      return_response: true,
    })
      .then((r) => ({ rows: narrowRows(found(r?.response), ms.kind, ""), failed: false }))
      .catch(() => ({ rows: [] as Rows, failed: true }))
      .then(set);
  }
  protected _libPage(kind: MaKind, offset: number, limit: number, order: string): Promise<unknown[]> {
    const h = this.hass;
    const entry = h ? maEntry(h) : null;
    if (!h?.callWS || !entry) return Promise.reject(new Error("no Music Assistant"));
    return h
      .callWS<{ response?: { items?: unknown[] } }>({ type: "call_service", domain: "music_assistant", service: "get_library", service_data: { config_entry_id: entry, media_type: kind, limit, offset, order_by: order }, return_response: true })
      .then((r) => (Array.isArray(r?.response?.items) ? r.response.items : []));
  }

  protected _libLatest(): void {
    if (this._libNew !== null || this._inflight.has("lib:new") || !this.hass || !maEntry(this.hass)) return;
    this._inflight.add("lib:new");
    void Promise.all(KINDS.map((k) => this._libPage(k, 0, k === "album" ? 60 : 30, "timestamp_added_desc").then((hits) => libCells(k, hits as never).slice(0, 30), () => [] as FavItem[]))).then((lists) => {
      this._inflight.delete("lib:new");
      this._libNew = Object.fromEntries(KINDS.map((k, i) => [k, lists[i]]));
      this.requestUpdate();
      for (const k of ["artist", "album", "playlist"] as const) this._libLoad(k);
    });
  }

  protected _libLoad(kind: MaKind): void {
    const had = this._libAll[kind];
    if (had && had !== "failed") return;
    this._libAll = { ...this._libAll, [kind]: "busy" };
    const got: unknown[][] = [];
    const batch = (from: number): Promise<void> =>
      Promise.all([0, 1, 2, 3, 4, 5].map((i) => this._libPage(kind, (from + i) * LIB_PAGE, LIB_PAGE, "sort_name"))).then((pages) => {
        pages.forEach((p, i) => (got[from + i] = p));
        if (pages[pages.length - 1]!.length === LIB_PAGE) return batch(from + pages.length);
      });
    batch(0).then(
      () => {
        const items = byName(libCells(kind, got.flat() as never));
        this._libAll = { ...this._libAll, [kind]: { items, at: letterStarts(items) } };
        this.requestUpdate();
      },
      () => {
        this._libAll = { ...this._libAll, [kind]: "failed" };
        this.requestUpdate();
      },
    );
  }

  protected _kindHead(kind: MaKind, name: string, flat: FavItem[]): TemplateResult {
    const cell: FavItem = { name, id: null, kind: null, cell: "kind", ma: { type: kind, by: "" } };
    const i = flat.push(cell) - 1;
    return html`<button class="mf mkind" data-fav=${i} aria-label=${`Only ${name}`} @click=${() => this._msNarrow(cell)}>${name}${glyph("more", true)}</button>`;
  }

  protected _libList(kind: MaKind, mark: MCard | null, flat: FavItem[]): unknown {
    const all = this._libAll[kind];
    if (!all || typeof all === "string") return all === "failed" ? html`<div class="msnone">No answer</div>` : nothing;
    const cols = this._msBox.cols;
    const rowH = this._msBox.cell + 5;
    const rows = Math.ceil(all.items.length / cols);
    const from = Math.max(0, Math.floor(this._libTop / rowH) - 6);
    const to = Math.min(rows, Math.ceil((this._libTop + this._msBox.h) / rowH) + 6);
    const top = all.items[Math.min(all.items.length - 1, Math.round(this._libTop / rowH) * cols + cols - 1)];
    const hot = top ? letterOf(top.name) : "";
    const cells = all.items.slice(from * cols, to * cols);
    return keyed(
      kind,
      html`<div class="mlib">
        <div class="mlsc" @scroll=${this._libScroll}>
          <div class="mlsp" style="height:${Math.max(0, rows * rowH - 5)}px">
            <div class="mlwin" style="top:${from * rowH}px">${repeat(cells, (it) => it.id ?? it.name, (it) => this._mres(it, flat.push(it) - 1, mark))}</div>
          </div>
        </div>
        <div class="mrail" role="group" aria-label="Letters" @pointerdown=${this._railDown} @pointermove=${this._railMove} @pointerup=${this._railUp} @pointercancel=${this._railUp}>
          ${LETTERS.map((l) => {
            const first = all.items[all.at[l] ?? all.items.length];
            const has = !!first && letterOf(first.name) === l;
            return html`<button class="${has ? "" : "no"} ${l === hot ? "on" : ""}" tabindex="-1" aria-label=${`${KIND_NAME[kind]}: ${l}`} @click=${() => this._libJump(l)}>${l}</button>`;
          })}
        </div>
      </div>`,
    );
  }

  protected _libScroll = (e: Event): void => {
    const t = (e.target as HTMLElement).scrollTop;
    cancelAnimationFrame(this._libRaf);
    this._libRaf = requestAnimationFrame(() => {
      if (t === this._libTop) return;
      this._libTop = t;
      this.requestUpdate();
    });
  };

  protected _libJump(l: string): void {
    const kind = this._ms?.kind;
    const all = kind ? this._libAll[kind] : undefined;
    const sc = this.renderRoot.querySelector<HTMLElement>(".mlsc");
    if (!all || typeof all === "string" || !sc) return;
    sc.scrollTop = Math.floor((all.at[l] ?? 0) / this._msBox.cols) * (this._msBox.cell + 5);
  }

  protected _railAt(e: PointerEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const k = Math.max(0, Math.min(LETTERS.length - 1, Math.floor(((e.clientY - r.top) / r.height) * LETTERS.length)));
    this._libJump(LETTERS[k]!);
  }

  protected _railDown = (e: PointerEvent): void => {
    e.stopPropagation();
    this._railing = true;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
    }
    this._railAt(e);
  };

  protected _railMove = (e: PointerEvent): void => {
    if (this._railing) this._railAt(e);
  };

  protected _railUp = (): void => {
    this._railing = false;
  };

  protected _msNarrow(item: FavItem): void {
    const ms = this._ms;
    if (!ms) return;
    if (item.cell === "kind" && item.ma) {
      this._ms = { ...ms, kind: item.ma.type };
      return this._msAsk();
    }
    const who = whoOf(item);
    if (!who) {
      this.renderRoot.querySelector<HTMLElement>(".msf")?.animate([{ transform: "none" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 260 });
      return;
    }
    this._ms = { ...ms, who, kind: null, q: "" };
    this._msAsk();
  }

  protected _msOff(what: "who" | "kind"): void {
    const ms = this._ms;
    if (!ms) return;
    this._ms = what === "kind" ? { ...ms, kind: null } : { ...ms, who: null, rows: ms.q.trim().length < 2 ? null : ms.rows };
    this._msAsk();
    this.renderRoot.querySelector<HTMLInputElement>(".msq")?.focus({ preventScroll: true });
  }

  protected _msDrop(i: number): void {
    const item = this._mfavList[i];
    if (item) this._msNarrow(item);
  }

  protected _msAgain(p: Past): void {
    const ms = this._ms;
    if (!ms) return;
    this._ms = { ...ms, q: p.q, who: p.who ?? null, kind: p.kind ?? null, rows: null };
    this._msAsk();
  }

  protected _msPick(mark: MCard | null, item: FavItem): void {
    const ms = this._ms;
    this._favOn(mark, item);
    this._keep(item);
    if (ms) {
      this._past = rememberPast(this._past ?? [], { q: ms.q, ...(ms.who ? { who: ms.who } : {}), ...(ms.kind ? { kind: ms.kind } : {}) });
      this.hass?.callWS?.({ type: "frontend/set_user_data", key: SEARCHES_KEY, value: this._past }).catch(() => undefined);
    }
    this._msClose();
  }

  protected _keep(item: FavItem): void {
    this._recent = remember(this._recent ?? [], item);
    this.hass?.callWS?.({ type: "frontend/set_user_data", key: RECENT_KEY, value: this._recent.map(toSaved).filter(Boolean) }).catch(() => undefined);
  }

  protected _msPanel(mark: MCard | null): TemplateResult {
    const ms = this._ms!;
    const cols = this._msBox.cols;
    const flat: FavItem[] = [];
    const chips = [
      ...(ms.who ? [{ off: "who" as const, name: ms.who.name }] : []),
      ...(ms.kind ? [{ off: "kind" as const, name: KIND_NAME[ms.kind] }] : []),
    ];
    let body: unknown = nothing;
    let said = "";
    let lib = false;
    if (!ms.who && ms.kind && ms.q.trim().length < 2) {
      lib = true;
      body = this._libList(ms.kind, mark, flat);
    } else if (!ms.who && !ms.kind && ms.q.trim().length < 2) {
      const latest = this._libNew ? KINDS.map((kind) => ({ kind, items: this._libNew![kind] ?? [] })).filter((r) => r.items.length) : [];
      const fit = this._msBox.h ? Math.max(0, Math.floor((this._msBox.h + 5) / 49)) : 0;
      const past = this._past ?? [];
      const pastRows = Math.min(Math.ceil(past.length / cols), latest.length ? 3 : fit);
      const room = this._msBox.h - pastRows * 49;
      const got = this._msBox.h && room > 0 ? allot(latest.map((r) => Math.ceil(r.items.length / cols)), room, this._msBox.cell, 20, 5) : latest.map(() => 0);
      body = html`${past.slice(0, pastRows * cols).map((p) => html`<button class="mpast" @click=${() => this._msAgain(p)}>${glyph("past", true)}<span>${pastLabel(p)}</span></button>`)}${latest.map((r, k) =>
        got[k] ? html`${this._kindHead(r.kind, KIND_NAME[r.kind], flat)}${r.items.slice(0, got[k]! * cols).map((it) => this._mres(it, flat.push(it) - 1, mark))}` : nothing,
      )}`;
    } else {
      const rows = ms.rows ?? [];
      const got = this._msBox.h ? allot(rows.map((r) => Math.ceil(r.items.length / cols)), this._msBox.h, this._msBox.cell, 20, 5) : rows.map(() => 0);
      const open = !ms.kind && !(ms.who && ms.who.type !== "artist");
      body = rows.map((r, k) => {
        if (!got[k]) return nothing;
        const name = ms.who && ms.who.type !== "artist" ? ms.who.name : KIND_NAME[r.kind];
        const head: TemplateResult = open ? this._kindHead(r.kind, name, flat) : html`<div class="mkind">${name}</div>`;
        return html`${head}${r.items.slice(0, got[k]! * cols).map((it) => this._mres(it, flat.push(it) - 1, mark))}`;
      });
      said = ms.failed ? "No answer" : ms.rows && !rows.length ? `Nothing for "${[ms.who?.name, ms.q.trim()].filter(Boolean).join(", ")}"` : "";
    }
    this._mfavList = flat;
    return html`<div class="msr" style="--fc:${cols}; bottom:${this._msBox.lift}px">
      <div class="msf">
        ${glyph("search", true)}
        ${chips.map((c) => html`<span class="mtok"><span>${c.name}</span><button aria-label=${`Take off ${c.name}`} @click=${() => this._msOff(c.off)}>${glyph("close", true)}</button></span>`)}
        <input
          class="msq"
          type="text"
          enterkeyhint="search"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          aria-label="Search Apple Music"
          .value=${ms.q}
          @input=${this._msInput}
          @keydown=${this._msKey}
        />
      </div>
      <div class="msl ${ms.busy || (lib && this._libAll[ms.kind!] === "busy") ? "busy" : ""} ${lib ? "lib" : ""}">${body}${said ? html`<div class="msnone">${said}</div>` : nothing}</div>
    </div>`;
  }

  protected _mres(item: FavItem, i: number, mark: MCard | null): TemplateResult {
    const player = mark?.lead ?? this._cfg.play_room;
    const on = !!mark && this._isOn(player, false, item);
    const p = this._pend[`fav:${player}:${item.id ?? item.name}`];
    const by = item.ma?.by ?? "";
    return html`<button
      class="mf mres ${on ? "on" : ""} ${p && !p.failed ? "pend" : ""}"
      data-fav=${i}
      aria-label=${`Play ${item.name}${by ? `, ${by}` : ""}`}
      @click=${() => this._msPick(mark, item)}
    >
      <span class="mrc ${item.ma?.type === "artist" ? "round" : ""}">${glyph("note", true)}${this._art(item.thumb)}</span>
      <span class="mrt"><b>${item.name}</b>${by ? html`<i>${by}</i>` : nothing}</span>
    </button>`;
  }

  protected _msAfter(): void {
    const el = this.renderRoot.querySelector<HTMLElement>(".msr");
    if (!el) return;
    if (this._msFrom !== null) {
      const from = this._msFrom;
      this._msFrom = null;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        el.animate([{ top: `${from}px` }, { top: "0px" }], { duration: 220, easing: "cubic-bezier(.2,.7,.2,1)" }).finished.then(() => this._msMeasure(), () => undefined);
    }
    if (this._msFocus) {
      this._msFocus = false;
      const q = el.querySelector<HTMLInputElement>(".msq");
      q?.focus({ preventScroll: true });
      if (q) q.setSelectionRange(q.value.length, q.value.length);
    }
    this._msMeasure();
  }

  protected _msMeasure(): void {
    const el = this.renderRoot.querySelector<HTMLElement>(".msr");
    const mu = this.renderRoot.querySelector<HTMLElement>(".mu");
    const list = el?.querySelector<HTMLElement>(".msl");
    if (!el || !mu || !list) return;
    const vv = window.visualViewport;
    const limit = vv ? vv.offsetTop + vv.height : window.innerHeight;
    const over = mu.getBoundingClientRect().bottom - limit;
    const lift = over > 0 ? Math.ceil(over) + 6 : 0;
    const cell = list.querySelector<HTMLElement>(".mres")?.offsetHeight || this._msBox.cell;
    const cols = Math.max(2, Math.min(5, Math.floor((list.clientWidth + 5) / 235)));
    const h = list.clientHeight - (lift - this._msBox.lift);
    const b = this._msBox;
    if (Math.abs(b.h - h) > 1 || b.cell !== cell || b.cols !== cols || b.lift !== lift) {
      this._msBox = { h, cell, cols, lift };
      this.requestUpdate();
    }
  }

  protected _fitMusic(): boolean {
    const mu = this.renderRoot.querySelector<HTMLElement>(".mu");
    if (!mu) {
      this._mfSig = "";
      this._mfProbe = null;
      return true;
    }
    const wide = this._rail;
    const levels: Lv[] = wide ? ["X", "L", "W", "M", "F"] : ["W", "F"];
    const nfav = Number(this._mModelSig.split("|")[1] ?? 0);
    const cols = this._mcols(wide);
    const top = nfav ? Math.min(Math.ceil(nfav / cols), wide ? 9 : 2) : 0;
    const size = [wide, this._w, this.clientHeight].join("|");
    const sig = `${size}|${this._mModelSig}`;
    if (sig !== this._mfSig) {
      this._mfHold = this._mfSig && size === this._mfSize && this._mfProbe === null ? { rows: this._mf.hide ? 0 : this._mf.rows ? Math.min(this._mf.rows, top) : top, bar: this._mf.bar, bars: true } : null;
      this._mfSig = sig;
      this._mfSize = size;
      const keep = wide && !!this._mfHold;
      this._mfProbe = keep ? Math.max(0, levels.indexOf(this._mf.lv)) : 0;
      const want = { lv: levels[this._mfProbe]!, rows: this._mfHold?.rows ?? top, bar: this._mf.bar, hide: keep && !!this._mf.hide };
      if (this._mf.lv !== want.lv || this._mf.rows !== want.rows || !!this._mf.hide !== want.hide) {
        this._mf = want;
        return false;
      }
    }
    const list = mu.querySelector<HTMLElement>(".mlist, .mcols");
    const box = mu.querySelector<HTMLElement>(".mfb:not(.all)");
    const cell = box?.querySelector<HTMLElement>(".mf");
    if (cell) this._mbox = { mu: mu.clientHeight, cell: cell.offsetHeight };
    if (this._mfProbe !== null && list) {
      const lv = levels[this._mfProbe]!;
      const gap = parseFloat(getComputedStyle(mu).rowGap) || 0;
      const fgap = box ? parseFloat(getComputedStyle(box.firstElementChild as HTMLElement).rowGap) || 0 : 0;
      const rowsNow = this._mf.rows;
      const need = (rows: number) => list.offsetHeight + (box && rows ? gap + box.offsetHeight - (rowsNow - rows) * ((cell?.offsetHeight ?? 0) + fgap) : 0);
      let room: (bar: number) => number;
      if (wide) {
        const st = mu.closest<HTMLElement>(".stage")!;
        const cs = getComputedStyle(st);
        const inner = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        room = () => inner;
      } else {
        const tiles = this.renderRoot.querySelector<HTMLElement>(".tiles")!;
        const tile = mu.closest<HTMLElement>(".tile")!;
        const ts = getComputedStyle(tiles);
        const cs = getComputedStyle(tile);
        const head = tile.querySelector<HTMLElement>(".mhrow")?.offsetHeight ?? 0;
        const shut = tiles.querySelectorAll(".tile.shut").length;
        const inner = tiles.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - head - (parseFloat(cs.rowGap) || 0);
        room = (bar) => inner - shut * (bar + (parseFloat(ts.rowGap) || 0));
      }
      const bars = wide ? [0] : this._mfHold?.bars ? [this._mfHold.bar] : [56, 44];
      const grown = lv === "X" || lv === "L";
      const hide = !!this._mf.hide;
      const narrow = grown && [...list.querySelectorAll<HTMLElement>(".mct")].some((e) => e.clientWidth < GROW_TITLE);
      const least = hide ? 0 : grown ? rowsNow : (this._mfHold?.rows ?? (rowsNow ? 1 : 0));
      for (let r = narrow ? least - 1 : rowsNow; r >= least; r--) {
        for (const bar of grown ? bars.slice(0, 1) : bars) {
          if (need(r) <= room(bar)) return this._mfSettle({ lv, rows: r, bar, hide });
        }
      }
      if (wide && this._mfHold && !hide && top) {
        this._mfHold = { ...this._mfHold, rows: 0 };
        this._mf = { lv, rows: 0, bar: this._mf.bar, hide: true };
        return false;
      }
      if (this._mfProbe < levels.length - 1) {
        this._mfProbe++;
        this._mf = { lv: levels[this._mfProbe]!, rows: this._mfHold?.rows ?? top, bar: this._mf.bar, hide };
        return false;
      }
      if (this._mfHold) {
        if (this._mfHold.bars) this._mfHold = { ...this._mfHold, bars: false };
        else this._mfHold = null;
        this._mfProbe = 0;
        this._mf = { lv: levels[0]!, rows: this._mfHold?.rows ?? top, bar: this._mf.bar, hide: !!this._mfHold && hide };
        return false;
      }
      return this._mfSettle({ lv, rows: hide ? 0 : top ? 1 : 0, bar: wide ? 56 : 44, hide });
    }
    for (const t of mu.querySelectorAll<HTMLElement>(".mtop")) {
      const b = t.querySelector<HTMLElement>(".mct b");
      t.classList.remove("np");
      if (!b) continue;
      if ((b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) && t.querySelector(".mprev")) t.classList.add("np");
    }
    return true;
  }

  protected _mfSettle(f: { lv: Lv; rows: number; bar: number; hide?: boolean }): boolean {
    this._mfProbe = null;
    if (f.lv === this._mf.lv && f.rows === this._mf.rows && f.bar === this._mf.bar && !!f.hide === !!this._mf.hide) return this._fitMusic();
    this._mf = f;
    return false;
  }

  get musicFit(): { lv: Lv; rows: number; bar: number; settled: boolean } {
    return { ...this._mf, settled: this._mfProbe === null };
  }

  resetMusic(): void {
    this._mmem = null;
    this._mark = null;
    this._markPrev = null;
    this._markNow = null;
    this._vol = null;
    this._mfavs = false;
    this._mfSig = "";
    this._mfHold = null;
  }
  protected _roomPend(name: string): "busy" | "failed" | null {
    const keys = [`room:${name}`, ...this._moves.filter((m) => m.room === name).map((m) => m.key)];
    const ps = keys.map((k) => [k, this._pend[k]] as const).filter((x): x is readonly [string, Pend] => !!x[1]);
    if (ps.some(([, p]) => !p.failed)) return "busy";
    const once = (k: string) => k.startsWith("every:") || (k.startsWith("group:") && this._mlast.some((c) => c.key === k.slice(6) && c.kind !== "idle"));
    return ps.some(([k]) => !once(k)) ? "failed" : null;
  }

  protected _flipTake(): void {
    if (this._flip || this._mfProbe !== null) return;
    const mu = this.renderRoot.querySelector(".mu");
    if (!mu || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = new Map<string, DOMRect>();
    mu.querySelectorAll<HTMLElement>("[data-key]").forEach((e) => at.set(e.dataset["key"]!, e.getBoundingClientRect()));
    this._flipOver?.forEach((r, k) => at.set(k, r));
    this._flipOver = null;
    this._flip = at;
  }

  protected _flipPlay(): void {
    const before = this._flip;
    if (!before || this._mfProbe !== null) return;
    this._flip = null;
    const mu = this.renderRoot.querySelector(".mu");
    if (!mu) return;
    const moved = new Map<string, [number, number]>();
    mu.querySelectorAll<HTMLElement>("[data-key]").forEach((e) => {
      const key = e.dataset["key"]!;
      const a = before.get(key);
      const b = e.getBoundingClientRect();
      if (!a) return;
      moved.set(key, [a.left - b.left, a.top - b.top]);
      const parent = e.parentElement?.closest<HTMLElement>("[data-key]");
      const pd = parent ? (moved.get(parent.dataset["key"]!) ?? [0, 0]) : [0, 0];
      const dx = moved.get(key)![0] - pd[0]!;
      const dy = moved.get(key)![1] - pd[1]!;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" });
    });
  }
}
