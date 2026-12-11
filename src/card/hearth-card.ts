import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { keyed } from "lit/directives/keyed.js";
import { configured, deviceSettings, discoverable, friendlyName, resolveConfig } from "../model/config";
import { discover, type EnergyFound } from "../model/discover";
import { configForm } from "../model/editor";
import { warn } from "../model/input";
import { lost } from "../model/read";
import { cardSays, markedMusicView, tiles } from "../model/tiles";
import { musicCards, type MCard } from "../model/cards";
import { forecastDays, restView } from "../model/rest";
import { energyOpen, midnight, type EDetail } from "../model/energy";
import { climateOpen } from "../model/climate";
import { houseOpen } from "../model/house";
import { playTarget, roomOffline, sonosOf } from "../model/music";
import { type Back } from "../model/favs";
import { isRunning, spans } from "../model/history";
import type { TileKey, TileView } from "../model/types";
import { skinVars, type Skin, type Theme } from "../language/tokens";
import { styles } from "./styles";
import { skyGlyph, type Sky } from "./icons";
import { Backdrop } from "./backdrop";
import { canUpload, uploadFiles } from "./pictures";
import { barsHidden, haAround, hideBars, keepBars } from "./chrome";
import { VERSION } from "../version";
import { MusicGestures } from "./music-gestures";
import { houseGround } from "./places-view";
import { Opened, Pend, RUNGS, Step, contentHeight } from "./base";

const DEVICE_KEY = "hearth-device";

const MUSIC_KEY = "hearth-music";

const still = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

const HOLD_MS = 350;

const CORNER = 28;

const NAME_ROOM = 580;
const DETAIL_ROOM = 240;

export class HearthCard extends MusicGestures {
  protected _bd = new Backdrop(this, () => ({ hass: this.hass, folder: this._cfg.backgrounds, minutes: this._cfg.bg_minutes }));

  constructor() {
    super();
    this._cfg = resolveConfig({});
    this._w = 0;
    this._now = new Date();
    this._forecast = [];
    this._open = null;
    this._sel = null;
    this._row = null;
    this._eday = null;
    this._hist = {};
    this._log = {};
    this._pend = {};
    this._asked = [];
    this._vol = null;
    this._mark = null;
    this._mfavs = false;
    this._mq = null;
    this._mf = { lv: "W", rows: 2, bar: 56 };
    this._drag = null;
    this._menu = null;
    this._rng = null;
    this._wday = null;
    try {
      this._mhid = localStorage.getItem(MUSIC_KEY) === "hidden";
    } catch {
      this._mhid = false;
    }
  }

  protected _mhid: boolean;
  protected _hLast: number | null = null;
  protected _sk = "";
  protected _slide: { el: HTMLElement; x: number; y: number; w: number; h: number; open: boolean } | null = null;

  static getStubConfig(_hass?: unknown, _entities?: string[], _fallback?: string[]): Record<string, unknown> {
    return { type: "custom:hearth-card", discover: true };
  }

  static async getConfigElement(): Promise<HTMLElement> {
    return document.createElement("hearth-card-editor");
  }

  static getConfigForm(): ReturnType<typeof configForm> {
    return configForm();
  }

  setConfig(config: Record<string, unknown>): void {
    this._config = config;
    this._foundFrom = [];
    this._discover();
    this._device(true);
    this._resolve();
    if (this._cfg.height) this.style.setProperty("--hearth-h", this._cfg.height);
    else this.style.removeProperty("--hearth-h");
  }

  protected _device(write: boolean): void {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(DEVICE_KEY);
    } catch {
    }
    const players = resolveConfig(this._config, undefined, this._found).entities.players;
    const d = deviceSettings(location.search, saved, players);
    if (write) {
      try {
        if (d.keep === null) localStorage.removeItem(DEVICE_KEY);
        else if (d.keep !== undefined) localStorage.setItem(DEVICE_KEY, d.keep);
      } catch {
      }
    }
    this._yaml = { ...this._config, ...d.over };
  }

  protected _config: Record<string, unknown> = {};
  protected _found: Record<string, unknown> | null = null;
  protected _foundFrom: unknown[] = [];
  protected _foundKey = "";
  protected _eprefs: EnergyFound | null = null;
  protected _eAsked = false;

  protected _discover(): boolean {
    const h = this.hass;
    const want = discoverable(this._config);
    if (!want.length || !h) {
      const had = this._found !== null;
      this._found = null;
      this._foundKey = "";
      return had;
    }
    if (want.includes("energy") && !this._eAsked && h.callWS) {
      this._eAsked = true;
      void this._askEnergy(h);
    }
    const from = [h.entities, h.devices, h.areas, h.floors, Object.keys(h.states).length, this._eprefs];
    if (from.length === this._foundFrom.length && from.every((x, i) => x === this._foundFrom[i])) return false;
    this._foundFrom = from;
    const found = discover(h, this._eprefs) as Record<string, unknown>;
    const key = JSON.stringify(found);
    if (key === this._foundKey) return false;
    this._found = found;
    this._foundKey = key;
    return true;
  }

  protected async _askEnergy(h: NonNullable<typeof this.hass>): Promise<void> {
    const prefs = await h.callWS!<EnergyFound["prefs"]>({ type: "energy/get_prefs" }).catch(() => null);
    const info = prefs ? await h.callWS!<EnergyFound["info"]>({ type: "energy/info" }).catch(() => null) : null;
    this._eprefs = { prefs: prefs ?? null, info: info ?? null };
    if (this._discover()) {
      this._device(false);
      this._resolve();
    }
  }

  protected _yaml: Record<string, unknown> = {};
  protected _named: { ids: string[]; sig: string } = { ids: [], sig: "" };

  protected _resolve(): void {
    const ids: string[] = [];
    const states = this.hass?.states;
    this._cfg = resolveConfig(
      this._yaml,
      (id) => {
        ids.push(id);
        return friendlyName(states, id);
      },
      this._found,
    );
    this._named = { ids, sig: ids.map((id) => friendlyName(states, id) ?? "").join("\n") };
  }

  getCardSize(): number {
    return 12;
  }

  getGridOptions() {
    return { columns: "full", rows: 12 };
  }

  set now(d: Date) {
    this._now = d;
    this._frozen = true;
    this._forecast = forecastDays(this._raw, d, this._fcType);
    if (this._tick) clearInterval(this._tick);
    this._tick = undefined;
  }

  show(open: TileKey | null, sel: string | null = null, row: number | null = null): void {
    this._open = open;
    this._sel = sel;
    this._row = row;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._ro = new ResizeObserver((e) => {
      const w = Math.round(e[0]?.contentRect.width ?? 0);
      const h = Math.round(e[0]?.contentRect.height ?? 0);
      if (h !== this._h) this._h = h;
      if (w !== this._w) this._w = w;
      else {
        this._fitOpen();
        this._pmFit();
        this._fitMusic();
      }
    });
    this._ro.observe(this);
    void document.fonts?.ready.then(() => this._refit());
    document.fonts?.addEventListener?.("loadingdone", this._refit);
    this.addEventListener("keydown", this._key);
    this.addEventListener("touchstart", this._holdStart, { passive: true });
    this.addEventListener("touchmove", this._holdMove, { passive: false });
    for (const ms of [0, 400, 1500])
      window.setTimeout(() => {
        if (this.isConnected && barsHidden()) hideBars(this, true);
        this._measureTop();
      }, ms);
    if (!this._tick && !this._frozen) {
      this._tick = window.setInterval(() => (this._now = new Date()), 15_000);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._ro?.disconnect();
    this._pmRO?.disconnect();
    this._pmSeen.clear();
    hideBars(this, false);
    document.fonts?.removeEventListener?.("loadingdone", this._refit);
    this.removeEventListener("keydown", this._key);
    this.removeEventListener("touchstart", this._holdStart);
    this.removeEventListener("touchmove", this._holdMove);
    this._listen(false, false);
    this._follow(false);
    if (this._tick) clearInterval(this._tick);
    this._tick = undefined;
    this._unsubscribe();
  }

  protected _hold: { x: number; y: number; t: number; free: boolean } | null = null;

  protected _holdStart = (e: TouchEvent): void => {
    const f = e.touches[0];
    const on = e.touches.length === 1 && e.composedPath().some((n) => n instanceof Element && n.localName === "hearth-chart");
    this._hold = on && f ? { x: f.clientX, y: f.clientY, t: e.timeStamp, free: false } : null;
  };

  protected _holdMove = (e: TouchEvent): void => {
    const h = this._hold;
    const f = e.touches[0];
    if (!h || !f || h.free) return;
    if (e.timeStamp - h.t >= HOLD_MS) {
      if (e.cancelable) e.preventDefault();
    } else if (Math.hypot(f.clientX - h.x, f.clientY - h.y) > 8) h.free = true;
  };

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("_sel") && !changed.has("_open") && this._open === "energy") this._eBefore();
    if (changed.has("hass") && this._discover()) {
      this._device(false);
      this._resolve();
    }
    if (changed.has("hass") && this._named.ids.length && this._named.ids.map((id) => friendlyName(this.hass?.states, id) ?? "").join("\n") !== this._named.sig) this._resolve();
    if (this._open && !this._cfg.show[this._open]) this._close();
    if (this._open === "music") this._flipTake();
    if (!changed.has("hass") || !this.hass) return;
    const states = this.hass.states;
    for (const x of configured(this._cfg)) if (lost(this.hass, x.id)) warn(`${x.key}: ${x.id} is not in Home Assistant (renamed or removed?): drawn as no data`);
    let next: Record<string, Pend> | null = null;
    const send: Array<[string, Step]> = [];
    for (const [key, p] of Object.entries(this._pend)) {
      if (p.failed) continue;
      const e = states[p.entity];
      if (p.done ? p.done(states) : e?.state === p.want) {
        clearTimeout(p.timer);
        next ??= { ...this._pend };
        const left = [...(p.steps ?? [])];
        while (left.length && left[0]!.done(states)) left.shift();
        const [step, ...rest] = left;
        if (step) {
          next[key] = { ...p, done: step.done, steps: rest, timer: this._timer(key, step) };
          send.push([key, step]);
        } else delete next[key];
      } else if (e?.state === "jammed") {
        clearTimeout(p.timer);
        next ??= { ...this._pend };
        next[key] = this._failed(key, p);
      }
    }
    if (next) this._pend = next;
    for (const [key, step] of send) this._send(key, step);
    this._keepTook(states);
    const asked = this._asked.filter((name) => roomOffline(this.hass!, this._cfg, name));
    if (asked.length !== this._asked.length) this._asked = asked;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this._measureTop();
    if (this._rail || this._open === "climate") this._subscribe();
    this._fitHeads();
    this._fitOpen();
    this._eAfter();
    this._fitAir();
    this._pmFit();
    if (this._fitMusic()) {
      this._flipPlay();
    }
    this._qPlace();
    this._wantQueues();
    this._wantSleep();
    this._msAfter();
    if (this._open) this._wantStats();
    if (this._open === "music" || (this._rail && !this._open)) this._wantFavs();
    this._favApply();
    if (this._focusHead) {
      this._focusHead = false;
      this.renderRoot.querySelector<HTMLElement>(".ohit, .spot, .fig, .mhead, .chit")?.focus({ preventScroll: true });
    }
    if (this._focusDots) {
      this._focusDots = false;
      this.renderRoot.querySelector<HTMLElement>(this._mfavs ? ".mfb.all .mdots" : ".mfb:not(.all) .mdots")?.focus({ preventScroll: true });
    }
    if (this._focusBack) {
      this._focusBack = false;
      this.renderRoot.querySelector<HTMLElement>(".back")?.focus({ preventScroll: true });
    }
    this._placeMenu();
    this._placeGhost();
    this._fitRows();
    const tz = this.renderRoot.querySelector<HTMLElement>(".tz");
    if (tz) {
      tz.classList.remove("tight");
      if (tz.scrollHeight > tz.clientHeight + 1) tz.classList.add("tight");
    }
    this._bd.want(!!this.hass && this._rail && !this._open && this._cfg.bg && !!this._cfg.backgrounds && Object.values(this._cfg.show).some(Boolean));
    this._slideRun();
    this._listen(!!this._menu, !!this._open && !this._rail);
  }
  protected _fitHeads(): void {
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>(".head")) {
      const key = `${el.textContent ?? ""}|${el.clientWidth}`;
      if (el.dataset["fit"] === key) continue;
      el.classList.remove("f1", "f2", "wrap");
      for (const step of ["f1", "f2", "wrap"]) {
        if (el.scrollWidth <= el.clientWidth + 1) break;
        el.classList.remove("f1", "f2");
        el.classList.add(step);
      }
      el.dataset["fit"] = key;
    }
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>(".fig:is(.cost, .pk) .big:not(.none)")) {
      const fig = el.closest<HTMLElement>(".fig");
      const key = [el.textContent, fig?.clientWidth, fig?.querySelector<HTMLElement>(".wk")?.offsetWidth, el.closest(".eview")?.className].join("|");
      if (el.dataset["fit"] === key) continue;
      el.classList.remove("f1", "f2");
      for (const step of ["f1", "f2"]) {
        if (el.scrollWidth <= el.clientWidth + 1) break;
        el.classList.remove("f1");
        el.classList.add(step);
      }
      el.dataset["fit"] = key;
    }
  }

  protected _refit = (): void => {
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>(".head, .tiles, .fig:is(.cost, .pk) .big")) delete el.dataset["fit"];
    this._mfSig = "";
    this._fitHeads();
    this._fitOpen();
    this._airNeed = null;
    this._fitAir();
    this._pmFit();
    this._fitMusic();
  };

  protected _fitOpen(): void {
    const tiles = this.renderRoot.querySelector<HTMLElement>(".tiles");
    if (!tiles) return;
    const tile = tiles.querySelector<HTMLElement>(".tile.open");
    if (tile?.classList.contains("t-music")) {
      const ms = `music:${this._mf.bar}`;
      if (tiles.dataset["fit"] === ms) return;
      tiles.dataset["fit"] = ms;
      tiles.classList.remove(...RUNGS, "kc");
      if (this._mf.bar === 44) tiles.classList.add("k2");
      this._fitHeads();
      return;
    }
    const sig = tile ? [this._open, this._sel, this._row, this._vol, this._w, this.clientHeight, tile.textContent].join("|") : "";
    if (tiles.dataset["fit"] === sig) return;
    tiles.dataset["fit"] = sig;
    tiles.classList.remove(...RUNGS, "kc");
    this._fitHeads();
    if (!tile) return;
    const shut = tiles.querySelectorAll(".tile.shut").length;
    const room = (): number => {
      const cs = getComputedStyle(tiles);
      return tiles.clientHeight - shut * (parseFloat(cs.getPropertyValue("--bar")) + parseFloat(cs.rowGap));
    };
    let rungs = RUNGS;
    if (this._sel) {
      tiles.classList.add("k1", "k2", "k3");
      if (room() < NAME_ROOM) tiles.classList.add("k4");
      this._fitHeads();
      const det = tile.querySelector<HTMLElement>(":scope > .det");
      if (det && tile.querySelector(".figs.row2")) {
        det.style.display = "none";
        const left = room() - contentHeight(tile);
        det.style.display = "";
        if (left < DETAIL_ROOM) tiles.classList.add("kc");
      }
      rungs = ["kp", "kr", "kz", "kf", "k4", "kq"].filter((r) => !tiles.classList.contains(r));
    }
    for (const rung of rungs) {
      if (contentHeight(tile) <= room()) return;
      tiles.classList.add(rung);
      this._fitHeads();
    }
  }
  protected _toggle(key: TileKey, first: string | null = null): void {
    if (this._open === key) {
      this._close();
      return;
    }
    this._vol = null;
    this._mfavs = false;
    this._mq = null;
    this._open = key;
    this._sel = first;
    this._row = null;
    this._eday = null;
    this._focusHead = true;
  }

  protected _upTap = (e: Event): void => {
    if (this._open === "music" && e.target === e.currentTarget) return this._muTap(e);
    if (this._open === "music" || !this._open) return;
    if ((e.target as Element).closest("button, input, label, a, select, hearth-chart")) return;
    if (this._row !== null) this._row = null;
    else if (this._sel) this._back();
    else this._close();
  };

  protected _clickIn = {
    handleEvent: (e: Event): void => {
      this._gate(e);
      if (!e.defaultPrevented) this._groundTap(e);
    },
    capture: true,
  };

  protected _groundTap = (e: Event): void => {
    const t = e.target as Element;
    if (!t.classList?.contains("hearth") && !t.classList?.contains("tiles")) return;
    if (this._open) this._close();
    else this._wday = null;
  };

  protected _views(): TileView[] {
    const v = tiles(this.hass!, this._cfg, this._now, this._asked);
    const at = this._open === "music" || this._tileGroups().length > 1 ? null : this._target();
    return at ? v.map((x) => (x.key === "music" ? markedMusicView(this.hass!, this._cfg, this._now, this._asked, at) : x)) : v;
  }

  protected _tileGroups(): MCard[] {
    if (!this.hass) return [];
    const cs = musicCards(this.hass, this._cfg, this._now, this._asked).filter((c) => c.kind === "music");
    const m = this._mmem;
    const rank = (c: MCard) => (m ? Math.min(...c.rooms.map((r) => m.rank[r.name] ?? Infinity)) : 0);
    return cs.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map((x) => x.c);
  }

  protected _pickGroup(e: Event, key: string, open: (() => void) | null): void {
    if ((e.target as Element).closest(".mpp")) return;
    if (e instanceof KeyboardEvent) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
    }
    if (this._markNow !== key) this._markPrev = this._markNow;
    this._mark = key;
    open?.();
  }

  protected _musicRows(v: TileView, cs: MCard[], open: boolean, tap: () => void): TemplateResult {
    const h = this.hass!;
    const at = this._target()?.key;
    const rooms = (c: MCard) => c.rooms.map((r) => r.name).join(", ");
    const label = [v.name, ...cs.map((c) => `${cardSays(h, this._cfg, c)} in ${rooms(c)}`)].join(". ");
    return html`<button class="hit" aria-label=${label} aria-expanded=${String(open)} @click=${tap}></button>
      <div class="top"><span class="name">${v.name}</span><span class="tmore" aria-hidden="true"></span></div>
      <div class="tm ${cs.length > 2 ? "n3" : "n2"}">
        ${cs.map(
          (c) =>
            html`<div
              class="tmr ${c.key === at ? "on" : ""} ${c.playing ? "" : "paused"}"
              role="button"
              tabindex="0"
              aria-label=${`${cardSays(h, this._cfg, c)} in ${rooms(c)}. Open`}
              @click=${(e: Event) => this._pickGroup(e, c.key, tap)}
              @keydown=${(e: KeyboardEvent) => this._pickGroup(e, c.key, tap)}
            >
              <span class="zc">${this._art(c.cover)}</span><span class="zw"><b>${cardSays(h, this._cfg, c, true)}</b><small>${rooms(c)}</small></span>${c.pp === false ? nothing : this._mpp(c)}
            </div>`,
        )}
      </div>`;
  }

  protected _fitRows(): void {
    const tm = this.renderRoot.querySelector<HTMLElement>(".tm");
    if (!tm) return;
    const rows = [...tm.querySelectorAll<HTMLElement>(".tmr")];
    const more = tm.parentElement?.querySelector<HTMLElement>(".tmore");
    const over = () => {
      const last = rows.filter((r) => !r.hidden).pop();
      return !!last && last.getBoundingClientRect().bottom > tm.getBoundingClientRect().bottom + 0.5;
    };
    rows.forEach((r) => (r.hidden = false));
    tm.classList.remove("tight");
    if (more) more.textContent = "";
    if (over()) tm.classList.add("tight");
    let n = 0;
    while (over() && rows.length - n > 1) rows[rows.length - 1 - n++]!.hidden = true;
    if (more && n) more.textContent = `+${n}`;
  }
  protected _pinT?: number;
  protected _pinAt: [number, number] | null = null;
  protected _pinFor(open: (x: number, y: number) => void): (e: PointerEvent) => void {
    return (e) => {
      if (e.button !== 0) return;
      const at: [number, number] = [e.clientX, e.clientY];
      this._pinAt = at;
      clearTimeout(this._pinT);
      this._pinT = window.setTimeout(() => {
        if (!this._pinAt) return;
        this._pinStop();
        open(at[0], at[1]);
        this._suppress = Date.now() + 60_000;
      }, this._cfg.hold * 1000);
    };
  }
  protected _pinDown = this._pinFor((x, y) => this._playInMenu(x, y, false));
  protected _pinMove = (e: PointerEvent): void => {
    if (this._pinAt && Math.hypot(e.clientX - this._pinAt[0], e.clientY - this._pinAt[1]) > 8) this._pinStop();
  };
  protected _pinStop = (): void => {
    clearTimeout(this._pinT);
    this._pinT = undefined;
    this._pinAt = null;
  };

  protected _playInMenu(x: number, y: number, focus: boolean): void {
    this._pinStop();
    this._groupMenu(x, y, focus, undefined, (c) => {
      this._markPrev = this._markNow;
      this._mark = c.key;
    });
  }

  protected _top = -1;
  protected _measureTop(): void {
    if (this._cfg?.height) return;
    const top = Math.max(0, Math.round(this.getBoundingClientRect().top + window.scrollY));
    if (top === this._top) return;
    this._top = top;
    this.style.setProperty("--hearth-top", `${top}px`);
  }
  protected _gT?: number;
  protected _gAt: [number, number] | null = null;
  protected _press = {
    handleEvent: (e: PointerEvent): void => {
      this._fresh();
      this._poke();
      this._gdown(e);
    },
    capture: true,
  };

  protected _corner(e: MouseEvent): boolean {
    const t = e.target as Element;
    if (!t.classList?.contains("tiles") && !t.classList?.contains("hearth")) return false;
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>(".tile, .stage")) {
      const b = el.getBoundingClientRect();
      for (const [x, y] of [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]] as const) {
        if (Math.hypot(e.clientX - x, e.clientY - y) <= CORNER) return true;
      }
    }
    return false;
  }

  protected _gdown = (e: PointerEvent): void => {
    if (e.button !== 0 || this._menu || !this._corner(e)) return;
    const at: [number, number] = [e.clientX, e.clientY];
    this._gAt = at;
    clearTimeout(this._gT);
    this._gT = window.setTimeout(() => {
      this._gT = undefined;
      if (!this._gAt) return;
      this._gAt = null;
      this._chrome(at[0], at[1]);
    }, this._cfg.hold * 1000);
  };

  protected _gmove = (e: PointerEvent): void => {
    if (this._gAt && Math.hypot(e.clientX - this._gAt[0], e.clientY - this._gAt[1]) > 8) this._gstop();
  };

  protected _gstop = (): void => {
    clearTimeout(this._gT);
    this._gT = undefined;
    this._gAt = null;
  };

  protected _gctx = (e: MouseEvent): void => {
    if (!this._corner(e)) return;
    e.preventDefault();
    this._gstop();
    if (!this._menu) this._chrome(e.clientX, e.clientY);
  };

  protected _chrome(x: number, y: number): void {
    const root = this.renderRoot.querySelector<HTMLElement>(".hearth")!.getBoundingClientRect();
    this._menu = {
      id: ++this._menuSeq,
      x: x - root.left,
      y: y - root.top,
      items: [
        ...(barsHidden()
          ? [{ label: "Show sidebar and header", act: () => this._setBars(false) }]
          : [
              ...(haAround(this) && this._barsShown() ? [{ label: "Hide sidebar and header", act: () => this._setBars(true) }] : []),
              { label: this._narrowHa() ? "Open sidebar" : this._sidebarOpen() ? "Fold sidebar" : "Unfold sidebar", act: () => this._toggleSidebar() },
            ]),
        { label: "Settings", act: () => this._go("/config/dashboard") },
        { label: "Dashboards", act: () => this._go("/config/lovelace/dashboards") },
        ...(canUpload(this.hass, this._cfg.backgrounds) ? [{ label: "Add pictures", act: () => this.renderRoot.querySelector<HTMLInputElement>("input.addpics")?.click() }] : []),
      ],
    };
    this._suppress = Date.now() + 60_000;
    this._focusMenu = true;
  }

  protected _addPics = async (e: Event): Promise<void> => {
    const input = e.target as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = "";
    const h = this.hass;
    if (!files.length || !h) return;
    const r = await uploadFiles(h, this._cfg.backgrounds, files);
    if (r.ids.length) void this._bd.added(r.ids);
    const n = (k: number) => `${k} picture${k === 1 ? "" : "s"}`;
    const message = r.failed ? `${r.ids.length ? `${n(r.ids.length)} added; ` : ""}${n(r.failed)} could not be added` : `${n(r.ids.length)} added`;
    this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message }, bubbles: true, composed: true }));
  };

  protected _narrowHa(): boolean {
    return window.matchMedia("(max-width: 870px)").matches;
  }

  protected _sidebarOpen(): boolean {
    return this.hass?.dockedSidebar === "docked" && !this._narrowHa();
  }

  protected _barsShown(): boolean {
    const b = this.getBoundingClientRect();
    return b.left > 0 || b.top + window.scrollY > 0;
  }

  protected _setBars(hide: boolean): void {
    keepBars(hide);
    hideBars(this, hide);
    window.setTimeout(() => this._measureTop(), 0);
  }

  protected _toggleSidebar(): void {
    this.dispatchEvent(new CustomEvent("hass-toggle-menu", { detail: { open: !this._sidebarOpen() }, bubbles: true, composed: true }));
  }

  protected _go(path: string): void {
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  protected _restT?: number;
  protected _poke(): void {
    if (!this._cfg.wall) return;
    clearTimeout(this._restT);
    this._restT = window.setTimeout(() => this._rest(), this._cfg.rest_after * 1000);
  }
  protected _rest(): void {
    if (this._g) return this._poke();
    this._closeMenu();
    this._ms = null;
    this._close();
    this._mark = null;
    this._asked = [];
    this._wday = null;
  }

  protected _key = (e: KeyboardEvent): void => {
    this._poke();
    if (e.key === "Escape" && this._rng) {
      this._rng = null;
      return;
    }
    if (e.key === "Escape" && !this._open && this._menu) return this._closeMenu();
    if (e.key === "Escape" && !this._open && this._wday !== null) {
      this._wday = null;
      return;
    }
    if (this._ms && e.key === "Escape" && !this._g && !this._menu) return this._msClose();
    if (!this._ms && this._open === "music" && this._rail && e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.composedPath()[0] as Element)?.closest?.("input, textarea")) {
      const lead = this._mlast.find((c) => c.key === this._markNow)?.lead ?? this._cfg.play_room;
      if (this._maHere(lead)) {
        e.preventDefault();
        return this._msOpen(e.key);
      }
    }
    if (e.key !== "Escape" || !this._open) return;
    if (this._g) {
      this._letGo();
      this._closeMenu();
    } else if (this._menu) this._closeMenu();
    else if (this._mq) this._qClose();
    else if (this._mfavs) this._mfavs = false;
    else if (this._vol) this._vol = null;
    else if (this._row !== null) this._row = null;
    else if (this._sel) this._back();
    else this._close();
  };

  protected override _model(views: TileView[], key: TileKey | null = this._open): Opened | null {
    const h = this.hass;
    const v = views.find((x) => x.key === key);
    if (!h || !key || !v) return null;
    if (key === "energy") {
      const week = this._hist[`week:${this._cfg.entities.cost_today}`];
      const m = energyOpen(h, this._cfg, this._now, v, this._solarToday(), week ? (week.pts ?? []) : null, this._energyMore());
      return { key, figures: m.figures, panels: m.panels, first: m.first, energy: m };
    }
    if (key === "climate") {
      const log = this._log[`day:${v.entity}`];
      const runs = log?.rows ? spans(log.rows, midnight(this._now), this._now.getTime(), isRunning) : null;
      const m = climateOpen(h, this._cfg, this._now, v, runs);
      return { key, figures: m.figures, panels: m.panels, first: m.first, climate: m };
    }
    if (key === "house") {
      return { key, figures: [], panels: {}, first: null, house: houseOpen(h, this._cfg, this._now) };
    }
    return { key, figures: [], panels: {}, first: null, music: true };
  }

  protected override _detail(m: Opened | null): EDetail | undefined {
    if (!this._sel || this._row === null || !m) return undefined;
    return m.panels[this._sel]?.rows[this._row]?.detail;
  }
  protected override render(): TemplateResult {
    const hass = this.hass;
    const t = this._theme();
    const rail = this._rail;
    if (!hass || !this._w) return html`<div class="hearth" style="--ground:${t.ground}"></div>`;
    const views = this._views();
    if (!views.length)
      return html`<div lang="en" class="hearth bare" style="--ground:${t.ground};--ink:${t.stage.ink}" data-version=${VERSION}>
        <p class="nothing">Nothing to show yet. Edit this card to choose what Hearth shows.</p>
      </div>`;
    const opened = this._model(views);
    const ov = opened ? views.find((v) => v.key === opened.key) : undefined;
    return html`
      <div
        lang="en"
        class="hearth ${rail ? "rail" : "stack"} ${this._tall ? "tall" : ""} ${this._cfg.wall ? "wall" : ""} ${this._open ? "opened" : ""}"
        style="--ground:${t.ground};--raise:${t.raise}"
        data-version=${VERSION}
        @click=${this._clickIn}
        @pointerdown=${this._press}
        @pointermove=${this._gmove}
        @pointerup=${this._gstop}
        @pointercancel=${this._gstop}
        @contextmenu=${this._gctx}
      >
        <div class="tiles">${views.map((v) => this._tile(v, t, rail, opened))}</div>
        ${rail ? this._stageKeyed(opened && ov ? `o-${opened.key}` : "rest", () => (opened && ov ? this._openStage(ov, t, opened) : this._stage(t, views.find((x) => x.key === "music")))) : nothing}
        ${this._mq && this._open === "music" ? this._qWin(skinVars(t.tone[(views.find((x) => x.key === "music") ?? views[0]!).tone])) : nothing}
        ${this._menu ? this._mmenu(this._menu) : nothing}
        <input class="addpics" type="file" accept="image/*" multiple hidden @change=${this._addPics} />
        ${this._drag ? html`<div class="mghost ${this._drag.fav !== undefined ? "f" : ""}" aria-hidden="true"><span>${this._drag.label ?? this._drag.room}</span></div>` : nothing}
      </div>
    `;
  }

  protected _tile(v: TileView, t: Theme, rail: boolean, opened: Opened | null): TemplateResult {
    const skin = t.tone[v.tone];
    const open = this._open === v.key;
    const shut = !rail && !!this._open && !open;
    const sub = this._said(v);
    const label = [v.name, v.head, sub].filter(Boolean).join(". ");
    const tap = () => {
      const views = this._views();
      this._toggle(v.key, this._open === v.key ? null : (this._model(views, v.key)?.first ?? null));
    };
    let body: TemplateResult;
    let groups: MCard[] = [];
    if (shut) {
      body = html`<button class="hit" aria-label=${`${label}. Open`} @click=${tap}></button>
        <span class="name">${v.name}</span><b class="bhead">${v.head}</b>`;
    } else if (open && !rail && opened) {
      body = this._openBody(v, skin, opened, false);
    } else if (open && rail && v.key === "music") {
      const on = musicCards(this.hass!, this._cfg, this._now, this._asked).filter((c) => c.kind !== "idle");
      const mk = this._target()?.key ?? this._markNow;
      body = html`<button class="hit" aria-label=${`${label}. Close`} aria-expanded="true" @click=${tap}></button>
        <div class="top"><span class="name">${v.name}</span></div>
        ${v.tone === "trouble" ? html`<div class="bottom"><div class="words"><div class="head">${v.head}</div></div></div>` : nothing}
        ${on.length
          ? html`<div class="tz">
              ${on.map(
                (c) =>
                  html`<div
                    class="${c.key === mk ? "on" : ""} ${c.playing ? "" : "paused"}"
                    role="button"
                    tabindex="0"
                    aria-label=${`${cardSays(this.hass!, this._cfg, c)} in ${c.rooms.map((r) => r.name).join(", ")}. Mark`}
                    @click=${(e: Event) => this._pickGroup(e, c.key, null)}
                    @keydown=${(e: KeyboardEvent) => this._pickGroup(e, c.key, null)}
                  >
                    <span class="zc">${this._art(c.cover)}</span><span class="zw"><b>${c.rooms.map((r) => r.name).join(", ")}</b><small>${cardSays(this.hass!, this._cfg, c)}</small></span>
                  </div>`,
              )}
            </div>`
          : v.tone === "trouble"
            ? nothing
            : html`<div class="tz"><p class="tzq">Nothing playing</p></div>`}`;
    } else if (v.key === "music" && v.tone !== "trouble" && (groups = this._tileGroups()).length > 1) {
      body = this._musicRows(v, groups, open, tap);
    } else {
      body = html`
        <button class="hit" aria-label=${label} aria-expanded=${String(open)} @click=${tap}></button>
        <div class="top">
          <span class="name">${v.name}</span>
          ${v.key === "energy" && v.meter !== undefined ? this._meter(v.meter) : nothing}
          ${v.key === "music" && v.cover ? html`<span class="tcov">${this._art(v.cover)}</span>` : nothing}
        </div>
        <div class="bottom">
          <div class="words">
            <div class="head">${v.head}</div>
            <div class="sub">${sub}</div>
          </div>
          ${rail && open && v.key === "house" ? nothing : this._control(v)}
        </div>
      `;
    }
    return html`<section
      @click=${open && !rail ? this._upTap : nothing}
      class="tile t-${v.key} ${shut ? "shut" : ""} ${open && !rail ? "open" : ""}"
      data-tone=${v.tone}
      style=${skinVars(skin) + (open && !rail && v.key === "house" ? `;${houseGround(t.dark)}` : "")}
    >
      ${body}
    </section>`;
  }

  protected _meter(m: number | null): TemplateResult {
    if (m === null) return html`<span class="meter">No data</span>`;
    const w = Math.max(0, Math.min(100, Math.round(m)));
    return html`<span class="meter"><span class="tr"><span class="fl" style="width:${w}%"></span></span>${w}%</span>`;
  }

  protected _control(v: TileView): TemplateResult | typeof nothing {
    if (v.key === "climate" && v.setpoint !== undefined) return this._stepper(v.entity, v.setpoint);
    if (v.key === "music") {
      const p = this._pend[`play:${v.entity}`];
      const busy = !!p && !p.failed;
      return html`<button
        class="ctl play ${busy ? "pend" : ""}"
        aria-label=${busy ? (p.want === "playing" ? "Starting" : "Pausing") : v.playing ? "Pause" : "Play"}
        aria-busy=${String(busy)}
        @click=${() => this._playTap(v)}
      >
        ${v.playing ? html`<span class="bars"><i></i><i></i></span>` : html`<span class="tri"></span>`}
      </button>`;
    }
    if (v.key === "house" && v.lock && v.lockEntity) {
      return this._lockChip(v.lockEntity, this._cfg.entities.lock.name, v.lock, v.locks);
    }
    return nothing;
  }
  protected _openBody(v: TileView, skin: Skin, m: Opened, wide: boolean): TemplateResult {
    const e = m.energy;
    if (wide && m.house) return this._houseMap(m.house, v.tone === "trouble");
    if (wide && m.climate) return this._climate(m, skin);
    if (wide && m.energy) return this._energy(m, skin);
    if (m.music) return this._musicOpen(v, wide);
    const sub = this._said(v);
    return html`
      <div class="ohrow">
        <div class="ohead">
          <button class="ohit" aria-expanded="true" aria-label=${`${v.name}. ${v.head}. ${sub}. Close`} @click=${this._close}></button>
          ${wide
            ? nothing
            : html`<div class="top"><span class="name">${v.name}</span>${e && v.meter !== undefined ? this._meter(v.meter) : nothing}</div>`}
          <div class="words">
            <div class="head">${v.head}</div>
            <div class="sub">${sub}</div>
          </div>
        </div>
        ${this._band(m)}
      </div>
      ${m.house ? this._houseMap(m.house, v.tone === "trouble") : m.climate ? this._climate(m, skin) : this._energy(m, skin)}
    `;
  }

  protected _band(m: Opened): TemplateResult | typeof nothing {
    const c = m.climate?.ctl;
    if (!c || c.setpoint === null || m.climate?.zones) return nothing;
    return html`<div class="band">${this._stepper(c.entity, c.setpoint)}</div>`;
  }

  protected _openStage(v: TileView, t: Theme, m: Opened): TemplateResult {
    const skin = t.tone[v.tone];
    return html`<section @click=${this._upTap} class="stage eopen o-${m.key}" data-tone=${v.tone} style=${skinVars(skin) + (m.key === "house" ? `;${houseGround(t.dark)}` : "")}>
      ${this._openBody(v, skin, m, true)}
    </section>`;
  }

  protected _stageKey(k: string): void {
    if (k === this._sk) return;
    const was = this._sk;
    this._sk = k;
    const el = this.renderRoot.querySelector<HTMLElement>(".hearth > .stage:not(.ghost)");
    if (!was || !el || still()) return;
    this._slide = { el, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, open: k !== "rest" };
  }

  protected _stageKeyed(k: string, draw: () => TemplateResult): TemplateResult {
    this._stageKey(k);
    return keyed(k, draw()) as unknown as TemplateResult;
  }

  protected _slideRun(): void {
    const s = this._slide;
    if (!s) return;
    this._slide = null;
    const host = this.renderRoot.querySelector<HTMLElement>(".hearth");
    const now = host?.querySelector<HTMLElement>(":scope > .stage:not(.ghost)");
    if (!host || !now || now === s.el || s.el.isConnected) return;
    for (const g of host.querySelectorAll(":scope > .ghost")) g.remove();
    const g = s.el;
    g.classList.add("ghost");
    g.setAttribute("aria-hidden", "true");
    g.inert = true;
    Object.assign(g.style, { position: "absolute", left: `${s.x}px`, top: `${s.y}px`, width: `${s.w}px`, height: `${s.h}px`, margin: "0", pointerEvents: "none", zIndex: s.open ? "0" : "2" });
    if (s.open) host.insertBefore(g, now);
    else host.appendChild(g);
    const w = s.w;
    const r = "22px";
    const o = { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" };
    const away = [
      { transform: "none", clipPath: `inset(0 0 0 0 round ${r})`, opacity: 1 },
      { transform: `translateX(${w * 0.3}px)`, clipPath: `inset(0 ${w * 0.3}px 0 0 round ${r})`, opacity: 0.2 },
    ];
    const cover = [
      { transform: `translateX(${-w}px)`, clipPath: `inset(0 0 0 ${w}px round ${r})` },
      { transform: "none", clipPath: `inset(0 0 0 0 round ${r})` },
    ];
    now.style.zIndex = "1";
    const a = now.animate(s.open ? cover : [...away].reverse(), o);
    a.onfinish = a.oncancel = () => (now.style.zIndex = "");
    const b = g.animate(s.open ? away : [...cover].reverse(), { ...o, fill: "forwards" });
    b.onfinish = b.oncancel = () => g.remove();
  }

  protected _toggleMusic = (): void => {
    this._mhid = !this._mhid;
    try {
      if (this._mhid) localStorage.setItem(MUSIC_KEY, "hidden");
      else localStorage.removeItem(MUSIC_KEY);
    } catch {
    }
    this.requestUpdate();
  };
  protected _stage(t: Theme, music: TileView | undefined): TemplateResult {
    const at = this._target();
    const items = this._favs(at?.lead ?? this._cfg.play_room);
    const r = restView(this.hass!, this._cfg, this._now, music, items, at ? { lead: at.lead, rooms: at.rooms.map((x) => x.name) } : undefined);
    const home = playTarget(this.hass!, this._cfg);
    const sonos = sonosOf(this.hass!, this._cfg, r.player);
    const fav = t.tone[r.loadedTone];
    const cov = t.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.1)";
    const layers = this._bd.layers;
    const [vr, vg, vb] = [1, 3, 5].map((i) => parseInt(t.stage.bg.slice(i, i + 2), 16));
    const grey = (a: number): string => `rgba(${vr},${vg},${vb},${a})`;
    const pic = layers.length
      ? `;--card:${grey(0.86)};--pool:${grey(t.dark ? 0.5 : 0.4)};--glow:${t.dark ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"};--lift:${t.dark ? "0 12px 28px rgba(0,0,0,.42), 0 2px 6px rgba(0,0,0,.3)" : "0 10px 24px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.12)"}`
      : "";
    const veil = grey(0.5);
    if (this._wday !== null) this._hLast = this._wday;
    else if (still()) this._hLast = null;
    return html`
      <section
        class="stage rest ${layers.length ? "pic" : ""}"
        style="${skinVars(t.stage)};--fbg:${fav.bg};--fink:${fav.ink};--cov:${cov};--veil:${veil}${pic}"
        @click=${(e: Event) => {
          if (!(e.target as Element).closest("button")) this._wday = null;
        }}
      >
        ${layers.length
          ? html`<div class="pics" aria-hidden="true">
              ${repeat(
                layers,
                (l) => l.key,
                (l) => html`<img class=${l.on ? "on" : ""} src=${l.url} alt="" />`,
              )}
            </div>`
          : nothing}
        ${r.favorites.length
          ? html`<button class="rtop" aria-label=${`${r.clock}, ${r.date}. ${this._mhid ? "Show" : "Hide"} the favorites`} aria-pressed=${String(this._mhid)} @click=${this._toggleMusic}>
              <div class="clock">${r.clock}</div>
              <div class="date">${r.date}</div>
            </button>`
          : html`<div class="rtop">
              <div class="clock">${r.clock}</div>
              <div class="date">${r.date}</div>
            </div>`}
        ${r.favorites.length
          ? html`<div class="rmid ${this._mhid ? "hid" : ""}">
              <button
                class="label pin"
                aria-haspopup="menu"
                aria-label=${`${r.playIn}. Choose where`}
                @pointerdown=${this._pinDown}
                @pointermove=${this._pinMove}
                @pointerup=${this._pinStop}
                @pointercancel=${this._pinStop}
                @contextmenu=${(e: MouseEvent) => {
                  e.preventDefault();
                  this._playInMenu(e.clientX, e.clientY, false);
                }}
                @click=${(e: MouseEvent) => this._playInMenu(e.clientX, e.clientY, e.detail === 0)}
              >
                ${r.playIn}
              </button>
              <div class="favs">
                ${r.favorites.map((f) => {
                  const item = items.find((x) => x.name === f.name) ?? { name: f.name, id: null, kind: null };
                  const on = sonos ? f.loaded && this._isOn(r.player, true, item) : this._tookOn(r.player, item);
                  const p = this._pend[`fav:${r.player}:${item.id ?? item.name}`];
                  const busy = !!p && !p.failed;
                  return html`<button
                    class="fav ${on ? "on" : ""} ${busy ? "pend" : ""}"
                    aria-pressed=${String(on)}
                    aria-busy=${String(busy)}
                    @click=${() => (at ? this._favOn(at, item) : this._favTap(r.player, item, on, on ? null : home.ids))}
                    @pointerdown=${this._pinFor((x, y) => this._favMenu(item, x, y, false))}
                    @pointermove=${this._pinMove}
                    @pointerup=${this._pinStop}
                    @pointercancel=${this._pinStop}
                    @contextmenu=${(e: MouseEvent) => {
                      e.preventDefault();
                      this._pinStop();
                      this._favMenu(item, e.clientX, e.clientY, false);
                    }}
                  >
                    <span class="cov">${this._art(item.thumb)}</span><span>${p?.failed ? "No answer" : f.name}</span>
                  </button>`;
                })}
              </div>
            </div>`
          : nothing}
        ${r.weather
          ? html`<div class="wx">
              <div
                class="hwrap ${this._wday !== null ? "on" : ""}"
                @transitionend=${(e: TransitionEvent) => {
                  if (e.target !== e.currentTarget || this._wday !== null || this._hLast === null) return;
                  this._hLast = null;
                  this.requestUpdate();
                }}
              >
                <div>${this._dayHours(t.dark, this._wday ?? this._hLast)}</div>
              </div>
              <button @click=${() => this._more(r.weather)} style="--gbg:${t.stage.bg}">
                ${r.temp ? html`<b class="deg">${r.temp}</b>` : nothing}
                <span class="cond"
                  >${r.glyph ? skyGlyph(r.glyph as Sky, r.cond) : html`<span>${r.cond}</span>`}${r.feels ? html`<span>${r.feels}</span>` : nothing}</span
                >
              </button>
              <div class="fc">${this._forecast.map((d, i) => this._day(d, t.dark, i))}</div>
            </div>`
          : nothing}
      </section>
    `;
  }
}
