import { html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { findNear, maPlayingAt, moved, parseMaQueue, parseQueue, playingAt, queueDomain, queueable, type QItem } from "../model/queue";
import { maDriving } from "../model/ma";
import type { MCard } from "../model/cards";
import { PlacesView } from "./places-view";
import { SLOP } from "./base";
import { glyph } from "./icons";

const Q_UNDO = 4000;
const Q_EDGE = 48;
const Q_ROLL = 10;

type QGone = { lead: string; uri: string; pos: number; timer?: number; out?: boolean };

interface QData {
  size: number;
  at: number;
  items: QItem[] | null;
  busy: boolean;
  failed?: boolean;
  miss?: string;
  ma?: { qid: string; index: number | null };
}

const qk = (it: QItem): string => it.id || it.uri;

interface QPress {
  id: number;
  y: number;
  x: number;
  cy: number;
  i: number;
  to: number;
  lead: string;
  drag: boolean;
  list: HTMLElement;
  rows: HTMLElement[];
  mid: number[];
  h: number[];
  gap: number;
  s0: number;
  raf?: number;
}

export abstract class MusicQueue extends PlacesView {
  protected _qd: Record<string, QData> = {};
  protected _qGone: QGone[] = [];
  protected _qFail: Record<string, number> = {};
  protected _qp: QPress | null = null;
  protected _qNoClick = 0;
  protected _qPlaced = false;

  protected abstract _mpp(c: MCard): TemplateResult;
  protected abstract _mart(c: MCard): TemplateResult;

  protected _qMover(lead: string): boolean {
    return !!queueDomain(this.hass, this._maQ(lead) ? "ma_move" : "move");
  }

  protected _maQ(lead: string): { player: string; qid: string } | null {
    const h = this.hass;
    if (!h || !queueDomain(h, "ma_queue")) return null;
    const player = maDriving(h, lead);
    const qid = player ? h.states[player]?.attributes["active_queue"] : null;
    return player && typeof qid === "string" && qid ? { player, qid } : null;
  }

  protected _qOf(c: MCard): { items: QItem[]; now: number } | null {
    const h = this.hass;
    if (!h || c.kind !== "music") return null;
    if (this._maQ(c.lead)) {
      const d = this._qd[c.lead];
      if (!d?.items || d.items.length < 2 || !d.ma) return null;
      const at = maPlayingAt(h.states[c.lead], d.items, d.ma.index);
      return at < 0 ? null : { items: d.items, now: at };
    }
    if (!queueable(h, this._cfg, c.lead)) return null;
    const items = this._qd[c.lead]?.items;
    if (!items || items.length < 2) return null;
    const now = playingAt(h.states[c.lead], items);
    return now < 0 ? null : { items, now };
  }

  protected _wantQueues(): void {
    const h = this.hass;
    if (!h?.callWS || this._open !== "music") return;
    const t = Date.now();
    for (const c of this._mlast) {
      if (c.kind !== "music") continue;
      if (this._maQ(c.lead)) {
        const d = this._qd[c.lead];
        const title = String(h.states[c.lead]?.attributes["media_title"] ?? "");
        if (d?.busy) continue;
        const stale = !d?.ma || (d.failed ? t - d.at > 30_000 : maPlayingAt(h.states[c.lead], d.items ?? [], d.ma.index) < 0 && d.miss !== title);
        if (stale && (!d || t - d.at > 1500)) this._qFetch(c.lead);
        continue;
      }
      if (!queueable(h, this._cfg, c.lead)) continue;
      const e = h.states[c.lead]!;
      const size = Number(e.attributes["queue_size"]);
      const uri = String(e.attributes["media_content_id"] ?? "");
      const d = this._qd[c.lead];
      if (d?.busy) continue;
      const stale = !d || d.size !== size || (d.failed ? t - d.at > 30_000 : !!d.items && playingAt(e, d.items) < 0 && d.miss !== uri);
      if (stale && (!d || t - d.at > 1500)) this._qFetch(c.lead);
    }
  }

  protected _qFetch(lead: string): Promise<QItem[] | null> {
    const h = this.hass;
    if (!h?.callWS) return Promise.resolve(null);
    const d = this._qd[lead];
    this._qd = { ...this._qd, [lead]: { size: d?.size ?? -1, at: Date.now(), items: d?.items ?? null, busy: true } };
    const e = () => h.states[lead];
    const ma = this._maQ(lead);
    if (ma)
      return h
        .callWS<{ response?: unknown }>({ type: "call_service", domain: queueDomain(h, "ma_queue") ?? "hearth_queue", service: "ma_queue", service_data: { queue_id: ma.qid }, return_response: true })
        .then((r) => parseMaQueue(r?.response))
        .catch(() => null)
        .then((got) => {
          const title = String((this.hass?.states[lead] ?? e())?.attributes["media_title"] ?? "");
          const was = this._qd[lead];
          this._qd = {
            ...this._qd,
            [lead]: got
              ? { size: got.items.length, at: Date.now(), items: got.items, busy: false, ma: { qid: ma.qid, index: got.index }, ...(maPlayingAt(this.hass?.states[lead], got.items, got.index) < 0 ? { miss: title } : {}) }
              : { size: -1, at: Date.now(), items: was?.items ?? null, busy: false, failed: true, ...(was?.ma ? { ma: was.ma } : {}) },
          };
          this.requestUpdate();
          return got?.items ?? null;
        });
    return h
      .callWS<{ response?: unknown }>({ type: "call_service", domain: "sonos", service: "get_queue", target: { entity_id: lead }, return_response: true })
      .then((r) => parseQueue(r?.response, lead))
      .catch(() => null)
      .then((items) => {
        const now = this.hass?.states[lead] ?? e();
        const size = Number(now?.attributes["queue_size"]);
        const uri = String(now?.attributes["media_content_id"] ?? "");
        this._qd = {
          ...this._qd,
          [lead]: items ? { size, at: Date.now(), items, busy: false, ...(playingAt(now, items) < 0 ? { miss: uri } : {}) } : { size, at: Date.now(), items: this._qd[lead]?.items ?? null, busy: false, failed: true },
        };
        this.requestUpdate();
        return items;
      });
  }

  protected _qBtn(c: MCard): TemplateResult | typeof nothing {
    if (!this._qOf(c)) return nothing;
    return html`<button class="mib mql" aria-label="Playlist" aria-haspopup="dialog" @click=${() => this._qOpen(c)}>${glyph("list", true)}</button>`;
  }

  protected _qOpen(c: MCard): void {
    this._qPlaced = false;
    this._mq = { key: c.key };
  }

  protected _qNothing = (e: Event): void => {
    const hit = e.composedPath().some((n) => n instanceof Element && (n.tagName === "BUTTON" || n.classList.contains("ql")));
    if (Date.now() < this._qNoClick || hit) return;
    this._qClose();
  };

  protected _qClose = (): void => {
    this._qCancel();
    this._mq = null;
  };

  protected _qPlace(): void {
    if (!this._mq) return;
    const list = this.renderRoot.querySelector<HTMLElement>(".ql");
    if (!list) {
      this._mq = null;
      return;
    }
    if (this._qPlaced) return;
    this._qPlaced = true;
    const rows = [...list.querySelectorAll<HTMLElement>(".qr")];
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    const at = rows.findIndex((r) => r.classList.contains("now"));
    let top = 0;
    for (let k = 0; k < at - 1; k++) top += rows[k]!.offsetHeight + gap;
    list.scrollTop = Math.max(0, top);
    this.renderRoot.querySelector<HTMLElement>(".qwin")?.focus({ preventScroll: true });
  }

  protected _qWin(skin: string): TemplateResult | typeof nothing {
    const q = this._mq;
    const c = q ? this._mlast.find((k) => k.key === q.key) : undefined;
    const got = c ? this._qOf(c) : null;
    if (!q || !c || !got) return nothing;
    const { items, now } = got;
    const p = this._pend[`mq:${c.lead}`];
    const t = Date.now();
    const mover = this._qMover(c.lead);
    const names = c.rooms.map((r) => r.name).join(", ");
    return html`<div class="qscrim" @click=${this._qClose}></div>
      <div class="qwin" role="dialog" aria-modal="true" aria-label=${`Playlist, ${names}`} tabindex="-1" style=${skin} @contextmenu=${(e: Event) => e.preventDefault()} @click=${this._qNothing}>
        <div class="qhead"><b>${names}</b></div>
        <div class="ql" role="list" @pointerdown=${this._qDown}>
          ${repeat(
            items.map((it, i) => ({ it, i })),
            (r) => `${qk(r.it)}|${r.i}`,
            ({ it, i }) => {
              if (i === now)
                return html`<div class="qr now" role="listitem" data-qi=${i} aria-current="true">
                  ${this._mart(c)}<span class="qtx"><b>${it.title}</b>${it.artist ? html`<i>${it.artist}</i>` : nothing}</span>${c.pp === false ? nothing : this._mpp(c)}
                </div>`;
              const gone = this._qGone.find((g) => g.lead === c.lead && g.uri === qk(it));
              const failed = (this._qFail[`${c.lead}|${qk(it)}`] ?? 0) > t || (!!p?.failed && p.want === qk(it));
              const busy = !!p && !p.failed && p.want === qk(it);
              return html`<div class="qr ${i < now ? "past" : ""} ${gone ? "gone" : ""} ${gone?.out ? "out" : ""} ${busy ? "pend" : ""}" role="listitem" data-qi=${i}>
                ${mover ? html`<span class="qgrip" aria-hidden="true">${glyph("grip", true)}</span>` : nothing}
                <button class="qplay" aria-label=${`${it.title}${it.artist ? `, ${it.artist}` : ""}${gone ? ", removed" : ""}`} @click=${() => this._qTap(c, i)}>
                  <b>${failed ? "No answer" : it.title}</b>${it.artist ? html`<i>${it.artist}</i>` : nothing}
                </button>
                <button class="qx" aria-label=${`${gone ? "Keep" : "Remove"} ${it.title}`} ?disabled=${!!gone?.out} @click=${() => this._qX(c, i)}>${glyph(gone ? "undo" : "close", true)}</button>
              </div>`;
            },
          )}
        </div>
      </div>`;
  }

  protected _qTap(c: MCard, i: number): void {
    if (Date.now() < this._qNoClick) return;
    const got = this._qOf(c);
    const it = got?.items[i];
    if (!got || !it || i === got.now) return;
    if (this._qGone.some((g) => g.lead === c.lead && g.uri === qk(it))) return this._qX(c, i);
    const lead = c.lead;
    const ma = this._maQ(lead);
    if (ma)
      return this._run(`mq:${lead}`, lead, qk(it), [
        { domain: queueDomain(this.hass, "ma_play") ?? "hearth_queue", service: "ma_play", data: { queue_id: ma.qid, index: i }, done: (s) => s[lead]?.state === "playing" && s[lead]?.attributes["media_title"] === it.title },
      ]);
    this._run(`mq:${lead}`, lead, it.uri, [
      { domain: "sonos", service: "play_queue", data: { entity_id: lead, queue_position: i }, done: (s) => s[lead]?.state === "playing" && s[lead]?.attributes["media_content_id"] === it.uri },
    ]);
  }

  protected _qX(c: MCard, i: number): void {
    if (Date.now() < this._qNoClick) return;
    const it = this._qOf(c)?.items[i];
    if (!it) return;
    const gone = this._qGone.find((g) => g.lead === c.lead && g.uri === qk(it));
    if (!gone) return this._qRemove(c.lead, i, qk(it));
    if (gone.out) return;
    clearTimeout(gone.timer);
    this._qGone = this._qGone.filter((g) => g !== gone);
    this.requestUpdate();
  }

  protected _qRemove(lead: string, i: number, uri: string): void {
    const g: QGone = { lead, uri, pos: i };
    g.timer = window.setTimeout(() => {
      g.out = true;
      this.requestUpdate();
      void this._qFetch(lead)
        .then((items) => {
          const ma = this._maQ(lead);
          if (ma) {
            if (!items?.some((x) => x.id === uri)) return;
            return this.hass?.callService?.(queueDomain(this.hass, "ma_remove") ?? "hearth_queue", "ma_remove", { queue_id: ma.qid, item_id: uri }).then(() => new Promise((ok) => setTimeout(ok, 400)));
          }
          const at = items ? findNear(items, uri, g.pos) : -1;
          if (at < 0) return;
          return this.hass?.callService?.("sonos", "remove_from_queue", { entity_id: lead, queue_position: at }).then(() => new Promise((ok) => setTimeout(ok, 400)));
        })
        .then(() => this._qFetch(lead))
        .catch(() => {
          this._qFail = { ...this._qFail, [`${lead}|${uri}`]: Date.now() + 10_000 };
          setTimeout(() => this.requestUpdate(), 10_050);
        })
        .finally(() => {
          this._qGone = this._qGone.filter((x) => x !== g);
          this.requestUpdate();
        });
    }, Q_UNDO);
    this._qGone = [...this._qGone, g];
    this.requestUpdate();
  }
  protected _qDown = (e: PointerEvent): void => {
    if (e.button !== 0 || this._qp) return;
    const t = e.target as Element;
    const row = t.closest<HTMLElement>(".qr");
    const c = this._mlast.find((k) => k.key === this._mq?.key);
    if (!row || !c || !this._qMover(c.lead) || row.classList.contains("now") || row.classList.contains("gone") || t.closest(".qx")) return;
    if (!t.closest(".qgrip") && e.pointerType !== "mouse") return;
    const i = Number(row.dataset["qi"]);
    this._qp = { id: e.pointerId, x: e.clientX, y: e.clientY, cy: e.clientY, i, to: i, lead: c.lead, drag: false, list: e.currentTarget as HTMLElement, rows: [], mid: [], h: [], gap: 0, s0: 0 };
    window.addEventListener("pointermove", this._qMove, true);
    window.addEventListener("pointerup", this._qUp, true);
    window.addEventListener("pointercancel", this._qCancel, true);
  };

  protected _qMove = (e: PointerEvent): void => {
    const p = this._qp;
    if (!p || e.pointerId !== p.id) return;
    p.cy = e.clientY;
    if (!p.drag) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) <= SLOP) return;
      p.drag = true;
      this._qNoClick = Date.now() + 60_000;
      p.rows = [...p.list.querySelectorAll<HTMLElement>(".qr")];
      p.gap = parseFloat(getComputedStyle(p.list).rowGap) || 0;
      let y = 0;
      p.h = p.rows.map((r) => r.offsetHeight);
      p.mid = p.h.map((h) => {
        const m = y + h / 2;
        y += h + p.gap;
        return m;
      });
      p.s0 = p.list.scrollTop;
      p.rows.forEach((r) => r.classList.add("moving"));
      p.rows[p.i]?.classList.add("lifted");
      try {
        p.rows[p.i]?.setPointerCapture(e.pointerId);
      } catch {
      }
      const roll = () => {
        const q = this._qp;
        if (q !== p || !p.drag) return;
        const b = p.list.getBoundingClientRect();
        const was = p.list.scrollTop;
        if (p.cy < b.top + Q_EDGE) p.list.scrollTop = was - Q_ROLL;
        else if (p.cy > b.bottom - Q_EDGE) p.list.scrollTop = was + Q_ROLL;
        if (p.list.scrollTop !== was) this._qLay(p);
        p.raf = requestAnimationFrame(roll);
      };
      p.raf = requestAnimationFrame(roll);
    }
    e.preventDefault();
    this._qLay(p);
  };

  protected _qDy(p: QPress): number {
    const n = p.rows.length;
    const dy = p.cy - p.y + (p.list.scrollTop - p.s0);
    const top = p.mid[p.i]! - p.h[p.i]! / 2;
    const end = p.mid[n - 1]! + p.h[n - 1]! / 2;
    return Math.max(-top, Math.min(end - top - p.h[p.i]!, dy));
  }

  protected _qLay(p: QPress): void {
    const dy = this._qDy(p);
    const c = p.mid[p.i]! + dy;
    const half = p.h[p.i]! / 2;
    let to = p.i;
    for (let k = p.i + 1; k < p.rows.length; k++) if (c + half > p.mid[k]!) to = k;
    for (let k = p.i - 1; k >= 0; k--) if (c - half < p.mid[k]!) to = k;
    p.to = to;
    const step = p.h[p.i]! + p.gap;
    p.rows.forEach((r, k) => {
      if (k === p.i) r.style.transform = `translateY(${dy}px)`;
      else r.style.transform = p.i < to && k > p.i && k <= to ? `translateY(${-step}px)` : p.i > to && k < p.i && k >= to ? `translateY(${step}px)` : "";
    });
  }

  protected _qUp = (e: PointerEvent): void => {
    const p = this._qp;
    if (!p || e.pointerId !== p.id) return;
    if (p.drag) {
      this._qNoClick = Date.now() + 250;
      this._suppress = Date.now() + 250;
      const row = p.rows[p.i];
      let off = 0;
      for (let k = Math.min(p.i, p.to); k <= Math.max(p.i, p.to); k++) if (k !== p.i) off += (p.h[k]! + p.gap) * (p.to > p.i ? 1 : -1);
      const done = () => this._qDrop(p.lead, p.i, p.to);
      this._qEnd(true);
      if (row && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const a = row.animate([{ transform: row.style.transform || "none" }, { transform: `translateY(${off}px)` }], { duration: 120, easing: "ease-out", fill: "forwards" });
        a.finished.then(done, done);
      } else done();
      return;
    }
    this._qEnd();
  };

  protected _qCancel = (e?: Event): void => {
    if (e && this._qp && (e as PointerEvent).pointerId !== this._qp.id) return;
    const drag = this._qp?.drag;
    this._qEnd();
    if (drag) this._qClear();
  };

  protected _qEnd(keep = false): void {
    window.removeEventListener("pointermove", this._qMove, true);
    window.removeEventListener("pointerup", this._qUp, true);
    window.removeEventListener("pointercancel", this._qCancel, true);
    if (this._qp?.raf) cancelAnimationFrame(this._qp.raf);
    if (this._qp) this._qp.drag = keep && this._qp.drag;
    if (!keep) this._qp = null;
  }

  protected _qClear(): void {
    for (const r of this.renderRoot.querySelectorAll<HTMLElement>(".qr")) {
      r.getAnimations().forEach((a) => a.cancel());
      r.style.transform = "";
      r.classList.remove("moving", "lifted");
    }
  }

  protected _qDrop(lead: string, from: number, to: number): void {
    this._qp = null;
    const d = this._qd[lead];
    const it = d?.items?.[from];
    if (d?.items && from !== to) this._qd = { ...this._qd, [lead]: { ...d, items: moved(d.items, from, to) } };
    this.requestUpdate();
    void this.updateComplete.then(() => this._qClear());
    if (!it || from === to || !this.hass?.callService) return;
    const ma = this._maQ(lead);
    this.hass
      .callService(queueDomain(this.hass, ma ? "ma_move" : "move") ?? "hearth_queue", ma ? "ma_move" : "move", ma ? { queue_id: ma.qid, item_id: it.id, shift: to - from } : { entity_id: lead, from_position: from, to_position: to })
      .then(() => new Promise((ok) => setTimeout(ok, 400)))
      .then(() => this._qFetch(lead))
      .catch(() => {
        this._qFail = { ...this._qFail, [`${lead}|${qk(it)}`]: Date.now() + 10_000 };
        setTimeout(() => this.requestUpdate(), 10_050);
        return this._qFetch(lead);
      });
  }
}
