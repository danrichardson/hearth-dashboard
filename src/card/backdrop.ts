import type { ReactiveController, ReactiveControllerHost } from "lit";
import { draw, pictures } from "../model/backgrounds";
import { STARTER_KEY, starterIds, starterPic, starterUrl } from "../model/starter";
import type { HassLike } from "../model/types";
import { cloudPhoto, isCloud } from "./icloud-media";

export interface Layer {
  key: number;
  url: string;
  on: boolean;
}

const HOUR = 3_600_000;
const FADE = 3000;
const still = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

export class Backdrop implements ReactiveController {
  layers: Layer[] = [];
  private ids: string[] = [];
  private folder = "";
  private listedAt = 0;
  private left: string[] = [];
  private cur: string | null = null;
  private on = false;
  private live = false;
  private timer?: number;
  private busy = false;
  private seq = 0;

  constructor(
    private host: ReactiveControllerHost,
    private ctx: () => { hass?: HassLike; folder: string; minutes: number },
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    this.live = true;
  }

  hostDisconnected(): void {
    this.live = false;
    this.on = false;
    clearInterval(this.timer);
    this.drop(Infinity);
    this.cur = null;
  }

  want(show: boolean): void {
    if (show && this.folder && this.ctx().folder !== this.folder) {
      this.reset();
      if (this.on) void this.next();
    }
    if (show === this.on) return;
    this.on = show;
    clearInterval(this.timer);
    if (!show) return;
    if (!this.layers.length) void this.next();
    this.timer = window.setInterval(() => {
      if (!document.hidden) void this.next();
    }, this.ctx().minutes * 60_000);
  }

  async next(): Promise<void> {
    const { hass, folder } = this.ctx();
    if (this.busy || !hass?.callWS || !folder) return;
    this.busy = true;
    try {
      if (folder !== this.folder || Date.now() - this.listedAt > HOUR) {
        const r = folder === STARTER_KEY ? null : await hass.callWS({ type: "media_source/browse_media", media_content_id: folder }).catch(() => null);
        if (folder !== this.ctx().folder || (isCloud(folder) && !r)) return;
        this.folder = folder;
        this.listedAt = Date.now();
        this.ids = folder === STARTER_KEY ? starterIds() : pictures(r);
      }
      for (let tries = 0; tries < 3; tries++) {
        const want = this.want1;
        this.want1 = null;
        const d = want ? { id: want, left: this.left.filter((x) => x !== want) } : draw(this.left, this.ids, this.cur);
        this.left = d.left;
        if (!d.id) return this.fadeOut();
        if (d.id === this.cur && this.layers.length) return;
        const url = await this.load(hass, d.id);
        if (!url) continue;
        if (!this.live || folder !== this.ctx().folder) return URL.revokeObjectURL(url);
        this.cur = d.id;
        return this.show(url);
      }
    } finally {
      this.busy = false;
      if (this.live && this.on && folder !== this.ctx().folder) void this.next();
    }
  }

  async added(ids: string[]): Promise<void> {
    this.listedAt = 0;
    this.want1 = ids[0] ?? null;
    if (this.on) await this.next();
  }
  private want1: string | null = null;

  private async load(hass: HassLike, id: string): Promise<string | null> {
    try {
      const p = starterPic(id);
      if (isCloud(id)) return (await cloudPhoto(hass, id)).url;
      const r = p ? { url: starterUrl(p) } : await hass.callWS!<{ url?: string }>({ type: "media_source/resolve_media", media_content_id: id });
      if (!r?.url) return null;
      const res = await fetch(r.url);
      if (!res.ok || !(res.headers.get("content-type") ?? "image/").startsWith("image/")) return null;
      const url = URL.createObjectURL(await res.blob());
      const img = new Image();
      img.src = url;
      try {
        await img.decode();
      } catch {
        URL.revokeObjectURL(url);
        return null;
      }
      return url;
    } catch {
      return null;
    }
  }

  private show(url: string): void {
    const key = ++this.seq;
    if (still()) {
      this.drop(key);
      this.layers = [...this.layers, { key, url, on: true }];
      this.host.requestUpdate();
      return;
    }
    this.layers = [...this.layers, { key, url, on: false }];
    this.host.requestUpdate();
    void this.host.updateComplete.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          this.layers = this.layers.map((l) => (l.key === key ? { ...l, on: true } : l));
          this.host.requestUpdate();
          window.setTimeout(() => {
            this.drop(key);
            this.host.requestUpdate();
          }, FADE + 100);
        }),
      ),
    );
  }

  private fadeOut(): void {
    this.cur = null;
    if (!this.layers.length) return;
    const last = this.seq;
    if (still()) this.drop(last + 1);
    else {
      this.layers = this.layers.map((l) => ({ ...l, on: false }));
      window.setTimeout(() => {
        this.drop(last + 1);
        this.host.requestUpdate();
      }, FADE + 100);
    }
    this.host.requestUpdate();
  }

  private drop(key: number): void {
    for (const l of this.layers) if (l.key < key) URL.revokeObjectURL(l.url);
    this.layers = this.layers.filter((l) => l.key >= key);
  }

  private reset(): void {
    this.drop(Infinity);
    this.host.requestUpdate();
    this.cur = null;
    this.folder = "";
    this.listedAt = 0;
    this.ids = [];
    this.left = [];
  }
}
