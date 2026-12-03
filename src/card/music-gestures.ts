import { html, nothing, type TemplateResult } from "lit";
import { canGroup, joinStep, joinable, playStep, unjoinStep, type MStep } from "../model/music";
import { musicCards, type CardRoom, type MCard } from "../model/cards";
import { cardSays } from "../model/tiles";
import type { FavItem } from "../model/favs";
import { MusicView } from "./music-view";
import { Gesture, MMenu, SLIDE, SLOP } from "./base";

export abstract class MusicGestures extends MusicView {
  protected _frame(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(this._rail ? ".stage" : ".hearth");
  }

  protected override _pdown = (e: PointerEvent): void => {
    if (e.button !== 0 || this._menu || this._g) return;
    const t = e.target as Element;
    const fv = t.closest<HTMLElement>(".mf[data-fav]");
    if (fv) {
      this._g = { id: e.pointerId, x: e.clientX, y: e.clientY, room: null, card: "", fav: Number(fv.dataset["fav"]), drag: false, target: null, onown: false, inside: true, w: 0, h: 0 };
      this._follow(true);
      try {
        fv.setPointerCapture(e.pointerId);
      } catch {
      }
      clearTimeout(this._holdT);
      this._holdT = window.setTimeout(() => {
        this._holdT = undefined;
        const g = this._g;
        const item = g?.fav !== undefined ? this._mfavList[g.fav] : undefined;
        if (!g || g.drag || !item || item.cell) return;
        this._menuFrom = { x: g.x, y: g.y };
        this._favMenu(item, g.x, g.y, false);
      }, this._cfg.hold * 1000);
      return;
    }
    if (t.closest("input, .mpp, .mib, .mf, .mmute")) return;
    const card = t.closest<HTMLElement>(".mcard");
    if (!card) return;
    const chip = t.closest<HTMLElement>(".mchip");
    const room = chip?.dataset["room"] ?? null;
    this._g = { id: e.pointerId, x: e.clientX, y: e.clientY, room, card: card.dataset["card"]!, drag: false, target: null, onown: false, inside: true, w: 0, h: 0 };
    this._follow(true);
    const el = chip ?? card.querySelector<HTMLElement>(".chit");
    try {
      el?.setPointerCapture(e.pointerId);
    } catch {
    }
    clearTimeout(this._holdT);
    this._holdT = window.setTimeout(() => {
      this._holdT = undefined;
      const g = this._g;
      if (!g || g.drag) return;
      this._menuFrom = { x: g.x, y: g.y };
      this._openMenu(g.room, g.card, g.x, g.y);
    }, this._cfg.hold * 1000);
  };

  protected _pmove = (e: PointerEvent): void => {
    const g = this._g;
    if (!g || e.pointerId !== g.id) return;
    const d = Math.hypot(e.clientX - g.x, e.clientY - g.y);
    if (this._menuFrom) {
      if (d > SLIDE) this._hilite(e.clientX, e.clientY);
      return;
    }
    if (!g.drag && d > SLOP) {
      clearTimeout(this._holdT);
      this._holdT = undefined;
      g.group = !g.room && g.fav === undefined;
      if ((g.group && !this._groupMovable(g.card)) || (g.room && (this._roomPend(g.room) === "busy" || !this._movable(g.room)))) {
        if (g.room && !this._movable(g.room)) this._suppress = Date.now() + 60_000;
        this._g = null;
        this._follow(false);
        return;
      }
      const q = this._dragged(g)?.getBoundingClientRect();
      g.w = q?.width ?? 80;
      g.h = g.group ? Math.min(q?.height ?? 36, 36) : (q?.height ?? 36);
      g.drag = true;
      this._drag = g.room
        ? { room: g.room, target: null }
        : g.group
          ? { room: "", target: null, group: g.card, label: this._groupGoes(g.card).map((r) => r.name).join(", ") }
          : { room: "", target: null, fav: g.fav!, label: this._mfavList[g.fav!]?.name ?? "" };
    }
    if (g.drag) this._dragTo(e.clientX, e.clientY);
  };

  protected _dragTo(x: number, y: number): void {
    const g = this._g!;
    g.px = x;
    g.py = y;
    this._placeGhost();
    const el = (this.renderRoot as ShadowRoot).elementFromPoint?.(x, y) ?? null;
    const card = el?.closest<HTMLElement>(".mcard");
    const key = card?.dataset["card"] ?? null;
    const ok = !!key && (g.fav !== undefined || (key !== g.card && (g.group ? this._takesAll(key, g.card) : !!g.room && this._takes(key, g.room))));
    g.target = ok ? key : null;
    g.onown = !!key && !ok;
    const f = this._frame()?.getBoundingClientRect();
    g.inside = !!f && x >= f.left && x <= f.right && y >= f.top && y <= f.bottom;
    if (this._drag && this._drag.target !== g.target) this._drag = { ...this._drag, target: g.target };
    g.field = !!this._ms && g.fav !== undefined && !!el?.closest(".msf");
    this.renderRoot.querySelector(".msf")?.classList.toggle("over", g.field);
  }

  protected _placeGhost(): void {
    const g = this._g;
    const ghost = this.renderRoot.querySelector<HTMLElement>(".mghost");
    const root = this.renderRoot.querySelector<HTMLElement>(".hearth");
    if (!g || !ghost || !root || g.px === undefined) return;
    const r = root.getBoundingClientRect();
    if (!ghost.style.width) {
      const el = this._dragged(g);
      const cs = el ? getComputedStyle(el) : null;
      ghost.style.height = `${g.h}px`;
      if (g.group) {
        ghost.style.width = "max-content";
        ghost.style.maxWidth = `${Math.round(r.width * 0.8)}px`;
        g.w = ghost.offsetWidth;
      } else ghost.style.width = `${g.w}px`;
      if (cs) {
        ghost.style.setProperty("--gi", cs.getPropertyValue("--ink"));
        ghost.style.setProperty("--gb", cs.getPropertyValue("--bg"));
      }
    }
    ghost.style.left = `${g.px - r.left - g.w / 2}px`;
    ghost.style.top = `${g.py! - r.top - g.h - 16}px`;
  }

  protected _pup = (e: PointerEvent): void => {
    clearTimeout(this._holdT);
    this._holdT = undefined;
    const g = this._g;
    if (!g || e.pointerId !== g.id) return;
    this._g = null;
    this._follow(false);
    if (g.drag) {
      const ghost = this.renderRoot.querySelector<HTMLElement>(".mghost")?.getBoundingClientRect();
      this._drag = null;
      this._suppress = Date.now() + 250;
      if (g.inside && !g.onown && g.room) this._drop(g.room, g.target, ghost);
      else if (g.inside && g.group && g.target) this._dropGroup(g.card, g.target, ghost);
      else if (g.fav !== undefined && g.target) this._favDrop(g.fav, g.target);
      else if (g.fav !== undefined && g.field) this._msDrop(g.fav);
      this.renderRoot.querySelector(".msf")?.classList.remove("over");
    } else if (this._menuFrom) {
      const from = this._menuFrom;
      this._menuFrom = null;
      this._suppress = Date.now() + 250;
      const moved = Math.hypot(e.clientX - from.x, e.clientY - from.y) > SLIDE;
      const it = moved ? this._hilite(e.clientX, e.clientY) : null;
      if (it) this._pickMenu(Number(it.dataset["i"]));
      else if (moved) this._closeMenu();
    }
  };

  protected _movable(name: string): boolean {
    const r = this._mlast.flatMap((c) => c.rooms).find((x) => x.name === name);
    return !!r && !!this.hass && r.ids.every((id) => canGroup(this.hass!, this._cfg, id));
  }

  protected _takes(key: string, name: string): boolean {
    const c = this._mlast.find((k) => k.key === key);
    const r = this._mlast.flatMap((k) => k.rooms).find((x) => x.name === name);
    if (!c || !r || !this.hass) return false;
    return (r.live.length ? r.live : r.ids).every((id) => joinable(this.hass!, this._cfg, c.lead, id));
  }

  protected _groupGoes(key: string): CardRoom[] {
    return this._mlast.find((c) => c.key === key)?.rooms.filter((r) => r.live.length || r.offline) ?? [];
  }

  protected _groupMovable(key: string): boolean {
    const rooms = this._groupGoes(key).filter((r) => !r.offline);
    return rooms.length > 0 && rooms.every((r) => this._movable(r.name) && this._roomPend(r.name) !== "busy");
  }

  protected _takesAll(key: string, from: string): boolean {
    const rooms = this._groupGoes(from).filter((r) => !r.offline);
    return rooms.length > 0 && rooms.every((r) => this._takes(key, r.name));
  }

  protected _dragged(g: Gesture): HTMLElement | null {
    if (g.group) {
      const card = this.renderRoot.querySelector<HTMLElement>(`.mcard[data-card="${g.card}"]`);
      return card?.querySelector<HTMLElement>(".mchip") ?? card;
    }
    return g.room !== null ? this.renderRoot.querySelector<HTMLElement>(`.mchip[data-room="${g.room}"]`) : this.renderRoot.querySelector<HTMLElement>(`.mf[data-fav="${g.fav}"]`);
  }

  protected _pcancel = (e?: Event): void => {
    if (e && this._g && (e as PointerEvent).pointerId !== this._g.id) return;
    this._follow(false);
    clearTimeout(this._holdT);
    this._holdT = undefined;
    if (this._g?.drag) this._drag = null;
    this._g = null;
    if (this._menuFrom) {
      this._menuFrom = null;
      this._suppress = Date.now() + 250;
    }
  };

  protected _follow(on: boolean): void {
    if (on === this._following) return;
    this._following = on;
    const hs: Array<[string, EventListener]> = [["pointermove", this._pmove as EventListener], ["pointerup", this._pup as EventListener], ["pointercancel", this._pcancel as EventListener]];
    for (const [type, fn] of hs) {
      if (on) window.addEventListener(type, fn, true);
      else window.removeEventListener(type, fn, true);
    }
  }

  protected override _letGo(): void {
    if (!this._g) return;
    this._pcancel();
    this._suppress = Date.now() + 60_000;
  }

  protected override _tslide = (e: TouchEvent): void => {
    if (this._menuFrom && e.cancelable) e.preventDefault();
  };

  protected override _ctx = (e: MouseEvent): void => {
    const t = e.target as Element;
    const fv = t.closest<HTMLElement>(".mf[data-fav]");
    if (fv) {
      e.preventDefault();
      clearTimeout(this._holdT);
      this._holdT = undefined;
      const item = this._mfavList[Number(fv.dataset["fav"])];
      if (item && !this._menu && !this._g?.drag) {
        const r = fv.getBoundingClientRect();
        this._favMenu(item, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, !e.clientX && !e.clientY);
      }
      return;
    }
    if (t.closest(".mf, input")) return e.preventDefault();
    const card = t.closest<HTMLElement>(".mcard");
    if (!card) return;
    e.preventDefault();
    clearTimeout(this._holdT);
    this._holdT = undefined;
    if (this._menu || this._g?.drag) return;
    const chip = t.closest<HTMLElement>(".mchip");
    let { clientX: x, clientY: y } = e;
    if (!x && !y) {
      const r = (chip ?? card).getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    if (this._g) this._menuFrom = { x: this._g.x, y: this._g.y };
    this._openMenu(chip?.dataset["room"] ?? null, card.dataset["card"]!, x, y, !this._g);
  };

  protected _openMenu(room: string | null, key: string, x: number, y: number, focus = false): void {
    const c = this._mlast.find((k) => k.key === key);
    if (!c) return;
    const r = room ? c.rooms.find((k) => k.name === room) : undefined;
    const items: MMenu["items"] = [];
    if (r && c.rooms.length > 1) items.push({ label: "Only here", act: () => this._onlyHere(c, r) });
    if (!r && c.kind === "music" && this._everyRooms(c).length) items.push({ label: "Play in every room", act: () => this._everyRoom(c) });
    const mr = r ?? (c.rooms.length === 1 ? c.rooms[0]! : null);
    if ((mr ? mr.live : c.ids).length) items.push({ label: (mr ? mr.muted : c.muted) ? "Unmute" : "Mute", act: () => this._mute(c, mr) });
    const id = r ? (r.live[0] ?? r.ids[0]) : c.lead;
    items.push({ label: "Open in Home Assistant", act: () => this._more(id) });
    const root = this.renderRoot.querySelector<HTMLElement>(".hearth")!.getBoundingClientRect();
    this._menu = { id: ++this._menuSeq, x: x - root.left, y: y - root.top, items };
    this._focusMenu = focus;
  }
  protected _mmenu(m: MMenu): TemplateResult {
    return html`<div class="mmenu" role="menu" data-id=${m.id} aria-label=${m.head ?? nothing}>
      ${m.head ? html`<div class="mhead" aria-hidden="true">${m.head}</div>` : nothing}
      ${m.items.map(
        (it, i) =>
          html`<button role=${it.on === undefined ? "menuitem" : "menuitemradio"} aria-checked=${it.on === undefined ? nothing : String(it.on)} class="${it.on ? "on" : ""} ${it.sep ? "sep" : ""}" data-i=${i} @click=${() => this._pickMenu(i)}
            >${it.sub ? html`<span>${it.label}</span><small>${it.sub}</small>` : it.label}</button
          >`,
      )}
    </div>`;
  }

  protected _groupMenu(x: number, y: number, focus: boolean, head: string | undefined, act: (c: MCard) => void): void {
    const h = this.hass;
    if (!h || this._menu) return;
    const cards = musicCards(h, this._cfg, this._now, this._asked);
    if (!cards.length) return;
    const cur = this._target()?.key ?? cards.find((c) => c.rooms.some((r) => r.ids.includes(this._cfg.play_room)))?.key;
    const root = this.renderRoot.querySelector<HTMLElement>(".hearth")!.getBoundingClientRect();
    this._menu = {
      id: ++this._menuSeq,
      x: x - root.left,
      y: y - root.top,
      ...(head ? { head } : {}),
      items: cards.map((c) => ({ label: c.rooms.map((r) => r.name).join(", "), sub: cardSays(h, this._cfg, c), on: c.key === cur, act: () => act(c) })),
    };
    this._focusMenu = focus;
  }

  protected _favMenu(item: FavItem, x: number, y: number, focus: boolean): void {
    this._groupMenu(x, y, focus, `Play ${item.name} in`, (c) => {
      if (this._markNow !== c.key) {
        this._markPrev = this._markNow;
        this._mark = c.key;
      }
      this._favOn(c, item);
    });
    const m = this._menu;
    if (m && m.head && this._favRemovable(item)) this._menu = { ...m, items: [...m.items, { label: "Remove", sep: true, act: () => this._favRemove(item) }] };
  }

  protected _placeMenu(): void {
    const m = this._menu;
    const el = this.renderRoot.querySelector<HTMLElement>(".mmenu");
    const root = this.renderRoot.querySelector<HTMLElement>(".hearth");
    if (!m || !el || !root || el.dataset["placed"] === String(m.id)) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    el.style.left = `${Math.max(6, Math.min(m.x - w / 2, root.clientWidth - w - 6))}px`;
    el.style.top = `${Math.max(6, Math.min(m.y - h / 2, root.clientHeight - h - 6))}px`;
    el.dataset["placed"] = String(m.id);
    if (this._focusMenu) el.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    this._focusMenu = false;
  }

  protected _hilite(x: number, y: number): HTMLElement | null {
    const menu = this.renderRoot.querySelector<HTMLElement>(".mmenu");
    if (!menu) return null;
    const el = (this.renderRoot as ShadowRoot).elementFromPoint?.(x, y) ?? null;
    const it = el?.closest<HTMLElement>(".mmenu button") ?? null;
    menu.querySelectorAll("button").forEach((b) => b.classList.toggle("hot", b === it));
    return it;
  }

  protected _pickMenu(i: number): void {
    const it = this._menu?.items[i];
    this._closeMenu();
    it?.act();
  }

  protected _closeMenu(): void {
    this._menu = null;
    this._menuFrom = null;
  }

  protected _fresh = (): void => {
    this._suppress = 0;
  };

  protected _gate = (e: Event): void => {
    const t = e.target as Element;
    if (Date.now() < this._suppress) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    if (this._mclick(e)) return;
    if (this._menu && !t.closest?.(".mmenu")) {
      e.stopPropagation();
      e.preventDefault();
      this._closeMenu();
    }
  };

  protected _listen(menu: boolean, pinch: boolean): void {
    if (menu !== this._outside) {
      this._outside = menu;
      if (menu) window.addEventListener("pointerdown", this._away, true);
      else window.removeEventListener("pointerdown", this._away, true);
    }
    if (pinch !== this._pinchOn) {
      this._pinchOn = pinch;
      const root = this.renderRoot;
      if (pinch) {
        root.addEventListener("touchstart", this._tstart as EventListener, { passive: true });
        root.addEventListener("touchmove", this._tmove as EventListener, { passive: false });
        root.addEventListener("touchend", this._tend as EventListener);
        root.addEventListener("touchcancel", this._tend as EventListener);
      } else {
        root.removeEventListener("touchstart", this._tstart as EventListener);
        root.removeEventListener("touchmove", this._tmove as EventListener);
        root.removeEventListener("touchend", this._tend as EventListener);
        root.removeEventListener("touchcancel", this._tend as EventListener);
        this._p0 = 0;
      }
    }
  }

  protected _away = (e: Event): void => {
    if (!e.composedPath().includes(this)) this._closeMenu();
  };

  protected _dist(e: TouchEvent): number {
    const a = e.touches[0]!;
    const b = e.touches[1]!;
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  protected _tstart = (e: TouchEvent): void => {
    if (e.touches.length !== 2 || !this._open) return;
    this._p0 = this._dist(e);
    this._pclose = false;
    clearTimeout(this._holdT);
    this._holdT = undefined;
    if (this._g?.drag) this._drag = null;
    this._g = null;
    this._follow(false);
  };

  protected _tmove = (e: TouchEvent): void => {
    if (!this._p0 || e.touches.length !== 2) return;
    if (e.cancelable) e.preventDefault();
    this._pclose = this._dist(e) / this._p0 < 0.8;
    this.renderRoot.querySelector(".tile.open")?.classList.toggle("pinching", this._pclose);
  };

  protected _tend = (e: TouchEvent): void => {
    if (!this._p0 || e.touches.length > 1) return;
    this._p0 = 0;
    this._suppress = Date.now() + 250;
    this.renderRoot.querySelector(".tile.open")?.classList.remove("pinching");
    if (this._pclose) this._close();
  };

  protected _drop(name: string, to: string | null, ghost?: DOMRect): void {
    const from = this._mlast.find((c) => c.rooms.some((r) => r.name === name));
    const r = from?.rooms.find((x) => x.name === name);
    if (!from || !r) return;
    const key = `room:${name}`;
    if (this._pend[key] && !this._pend[key]!.failed) return;
    if (to !== null) {
      const card = this._mlast.find((c) => c.key === to);
      if (!card || card === from || !this._takes(card.key, name)) return;
      if (r.offline) {
        if (!this._asked.includes(name)) this._asked = [...this._asked, name];
        return;
      }
      if (!r.live.length) return;
      this._move(key, [name], card.rooms[0]!.name, card.key, joinStep(card.lead, r.live), card.lead, ghost);
      return;
    }
    if (from.rooms.length === 1) {
      if (from.kind === "music" && from.playing) this._run(key, from.lead, "paused", [playStep(from.lead, false)]);
      return;
    }
    if (!r.live.length) return;
    this._move(key, [name], null, null, unjoinStep(r.live), r.live[0]!, ghost);
  }

  protected _dropGroup(from: string, to: string, ghost?: DOMRect): void {
    const c = this._mlast.find((k) => k.key === from);
    const card = this._mlast.find((k) => k.key === to);
    if (!c || !card || card === c || !this._takesAll(to, from)) return;
    const rooms = this._groupGoes(from);
    const off = rooms.filter((r) => r.offline).map((r) => r.name);
    if (off.length) this._asked = [...this._asked, ...off.filter((n) => !this._asked.includes(n))];
    const go = rooms.filter((r) => !r.offline);
    const ids = go.flatMap((r) => r.live);
    if (!ids.length) return;
    const lead = ids.filter((id) => id === c.lead);
    this._move(`group:${from}`, go.map((r) => r.name), card.rooms[0]!.name, card.key, joinStep(card.lead, [...ids.filter((id) => id !== c.lead), ...lead]), card.lead, ghost);
  }

  protected _move(key: string, rooms: string[], to: string | null, keep: string | null, step: MStep, entity: string, ghost?: DOMRect): void {
    if (!this.hass?.callService) return this._more(entity);
    const was = this._mmem ?? undefined;
    this._moves = [...this._moves.filter((m) => m.key !== key && !rooms.includes(m.room)), ...rooms.map((room) => ({ key, room, to, ...(was ? { was } : {}) }))];
    if (ghost) this._flipOver = new Map(rooms.map((r) => [`r:${r}`, ghost]));
    if (this._vol && rooms.includes(this._vol)) this._vol = null;
    this._mKeep = keep;
    this._run(key, entity, "", [step]);
  }

  protected _onlyHere(c: MCard, keep: CardRoom): void {
    for (const r of c.rooms) {
      if (r === keep || !r.live.length || (this._pend[`room:${r.name}`] && !this._pend[`room:${r.name}`]!.failed)) continue;
      this._move(`room:${r.name}`, [r.name], null, null, unjoinStep(r.live), r.live[0]!);
    }
  }

  protected _everyRooms(c: MCard): CardRoom[] {
    return this._mlast
      .filter((k) => k.key !== c.key && k.kind !== "tv")
      .flatMap((k) => k.rooms.filter((r) => !r.offline && r.live.length && r.live.every((id) => !!this.hass && joinable(this.hass, this._cfg, c.lead, id))));
  }

  protected _everyRoom(c: MCard): void {
    const rooms = this._everyRooms(c);
    if (!rooms.length) return;
    this._move(`every:${c.key}`, rooms.map((r) => r.name), c.rooms[0]!.name, c.key, joinStep(c.lead, rooms.flatMap((r) => r.live)), c.lead);
  }
}
