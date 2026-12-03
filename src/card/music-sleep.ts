import { html, nothing, type TemplateResult } from "lit";
import type { MCard } from "../model/cards";
import { SLEEP_ASK, SLEEP_FIRST, SLEEP_LENGTHS, keptSleep, lengthName, parseSleep, sleepLeft, sleepSays } from "../model/sleep";
import { sonosOf } from "../model/music";
import { queueDomain } from "../model/queue";
import { MusicQueue } from "./music-queue";
import { SLOP } from "./base";
import { glyph } from "./icons";

const KEPT_KEY = "hearth-sleep";
const LAST_KEY = "hearth-sleep-last";

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, v: string): void {
  try {
    localStorage.setItem(key, v);
  } catch {
  }
}

export abstract class MusicSleep extends MusicQueue {
  protected _sleep: Record<string, number> = keptSleep(stored(KEPT_KEY), Date.now());
  protected _sleepLast = Number(stored(LAST_KEY)) || SLEEP_FIRST;
  protected _sleepAt = 0;
  protected _sleepHold?: number;
  protected _sleepDown: { x: number; y: number } | null = null;

  protected _sleepReads(): boolean {
    return !!queueDomain(this.hass, "sleep");
  }

  protected _sleeps(c: MCard): boolean {
    return !!this.hass && sonosOf(this.hass, this._cfg, c.lead);
  }

  protected _sleepOf(lead: string): number | null {
    return sleepLeft(this._sleep[lead], Date.now());
  }

  protected _sleepKeep(next: Record<string, number>): void {
    this._sleep = next;
    if (!this._sleepReads()) store(KEPT_KEY, JSON.stringify(next));
    this.requestUpdate();
  }

  protected _wantSleep(): void {
    if (this._open !== "music" || !this._sleepReads() || Date.now() - this._sleepAt < SLEEP_ASK) return;
    const leads = this._mlast.filter((c) => c.kind === "music" && this._sleeps(c)).map((c) => c.lead);
    if (!leads.length) return;
    this._sleepAt = Date.now();
    this.hass
      ?.callWS?.<{ response?: unknown }>({ type: "call_service", domain: queueDomain(this.hass, "sleep") ?? "hearth_queue", service: "sleep", service_data: { entity_id: leads }, return_response: true })
      .then((r) => {
        const got = parseSleep(r?.response, Date.now());
        const next = { ...this._sleep };
        for (const [id, until] of Object.entries(got)) {
          if (this._pend[`sleep:${id}`] && !this._pend[`sleep:${id}`]!.failed) continue;
          if (until === null) delete next[id];
          else next[id] = until;
        }
        this._sleepKeep(next);
      })
      .catch(() => {
      });
  }

  protected _sleepSet(lead: string, min: number): void {
    const key = `sleep:${lead}`;
    const h = this.hass;
    const cur = this._pend[key];
    if (!h?.callService) return;
    clearTimeout(cur?.timer);
    const was = this._sleep[lead];
    const next = { ...this._sleep };
    if (min) {
      next[lead] = Date.now() + min * 60_000;
      this._sleepLast = min;
      store(LAST_KEY, String(min));
    } else delete next[lead];
    this._sleepKeep(next);
    const back = () => {
      const b = { ...this._sleep };
      if (was === undefined) delete b[lead];
      else b[lead] = was;
      this._sleepKeep(b);
    };
    const timer = window.setTimeout(() => {
      back();
      this._fail(key);
    }, this._cfg.waits.media_player * 1000);
    this._pend = { ...this._pend, [key]: { entity: lead, want: "sleep", failed: false, timer } };
    h.callService("sonos", min ? "set_sleep_timer" : "clear_sleep_timer", min ? { entity_id: lead, sleep_time: min * 60 } : { entity_id: lead })
      .then(() => {
        const p = this._pend[key];
        if (!p || p.failed || p.timer !== timer) return;
        clearTimeout(p.timer);
        const rest = { ...this._pend };
        delete rest[key];
        this._pend = rest;
        this._sleepAt = 0;
      })
      .catch(() => {
        const p = this._pend[key];
        if (!p || p.failed || p.timer !== timer) return;
        back();
        this._fail(key);
      });
  }

  protected _sleepTap(lead: string): void {
    this._sleepSet(lead, this._sleepOf(lead) !== null ? 0 : this._sleepLast);
  }

  protected _sleepMenu(c: MCard, x: number, y: number, focus: boolean): void {
    if (this._menu) return;
    const root = this.renderRoot.querySelector<HTMLElement>(".hearth")?.getBoundingClientRect();
    if (!root) return;
    const left = this._sleepOf(c.lead);
    const on = left === null ? null : (SLEEP_LENGTHS.find((m) => m >= left) ?? null);
    const items = SLEEP_LENGTHS.map((m) => ({ label: lengthName(m), on: m === on, act: () => this._sleepSet(c.lead, m) }));
    this._menu = {
      id: ++this._menuSeq,
      x: x - root.left,
      y: y - root.top,
      items: left === null ? items : [...items, { label: "Off", act: () => this._sleepSet(c.lead, 0) }],
    };
    this._focusMenu = focus;
  }

  protected _moon(c: MCard, head: boolean): TemplateResult {
    const left = this._sleepOf(c.lead);
    const p = this._pend[`sleep:${c.lead}`];
    const busy = !!p && !p.failed;
    const rooms = c.rooms.map((r) => r.name).join(", ");
    const says = left === null ? null : sleepSays(left);
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      clearTimeout(this._sleepHold);
      this._sleepDown = { x: e.clientX, y: e.clientY };
      this._sleepHold = window.setTimeout(() => {
        this._sleepHold = undefined;
        const at = this._sleepDown;
        this._sleepDown = null;
        if (!at) return;
        this._suppress = Date.now() + 60_000;
        this._sleepMenu(c, at.x, at.y, false);
      }, this._cfg.hold * 1000);
    };
    const move = (e: PointerEvent) => {
      const at = this._sleepDown;
      if (at && Math.hypot(e.clientX - at.x, e.clientY - at.y) > SLOP) this._sleepUp();
    };
    const ctx = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      this._sleepUp();
      if (this._menu) return;
      let { clientX: x, clientY: y } = e;
      const keys = !x && !y;
      if (keys) {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      this._sleepMenu(c, x, y, keys);
    };
    return html`<button
      class="mib mmoon ${head ? "hm" : ""} ${left !== null ? "set" : ""} ${says && says.length > 2 ? "long" : ""} ${busy ? "pend" : ""}"
      aria-label=${left === null ? `${rooms}: sleep` : `${rooms}: sleep in ${left} minutes. Turn off`}
      aria-busy=${String(busy)}
      @pointerdown=${down}
      @pointermove=${move}
      @pointerup=${this._sleepUp}
      @pointercancel=${this._sleepUp}
      @contextmenu=${ctx}
      @click=${() => this._sleepTap(c.lead)}
    >
      ${head || left === null ? glyph("sleep", true) : nothing}${says === null ? nothing : html`<span>${says}</span>`}
    </button>`;
  }

  protected _sleepUp = (): void => {
    clearTimeout(this._sleepHold);
    this._sleepHold = undefined;
    this._sleepDown = null;
  };
}
