import { LitElement, css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { discoverable, resolveConfig } from "../model/config";
import { discover, type EnergyFound } from "../model/discover";
import { assertConfig, computeLabel, computeHelper, toView, withBackgrounds, type FormField } from "../model/editor";
import { EDIT_SCHEMA, editorValues, writeEditor } from "../model/editor-state";
import { STARTER, STARTER_KEY } from "../model/starter";
import { canUpload, copyStarter, listFolder, removePicture, uploadFiles } from "./pictures";
import { HEARTH_FOLDER as DEFAULT_FOLDER, isCloud, browseCloud } from "./icloud-media";
import "./icloud";
import type { HassLike } from "../model/types";

type Rec = Record<string, unknown>;

const count = (k: number) => `${k} picture${k === 1 ? "" : "s"}`;

async function loadForm(): Promise<void> {
  if (customElements.get("ha-form")) return;
  try {
    const helpers = await (window as unknown as { loadCardHelpers?: () => Promise<{ createCardElement: (c: Rec) => HTMLElement }> }).loadCardHelpers?.();
    const card = helpers?.createCardElement({ type: "tile", entity: "sun.sun" });
    await (card?.constructor as { getConfigElement?: () => Promise<unknown> } | undefined)?.getConfigElement?.();
  } catch {
  }
}

export class HearthEditor extends LitElement {
  declare hass: HassLike | undefined;
  declare _view: Rec | null;
  declare _ready: boolean;
  declare _helper: typeof computeHelper;

  declare _pics: Array<{ id: string; url: string | null }> | null;
  declare _busy: string;
  declare _note: string;
  declare _arm: string | null;
  declare _cloudOpen: boolean;

  static override properties = {
    hass: { attribute: false },
    _view: { state: true },
    _ready: { state: true },
    _helper: { state: true },
    _pics: { state: true },
    _busy: { state: true },
    _note: { state: true },
    _arm: { state: true },
    _cloudOpen: { state: true },
  };

  static override styles = css`
    .pics { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--divider-color, #ccc); }
    .pics-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
    .pics-head h3 { margin:0; }
    ha-form[hidden] { display:none; }
    .pics h3 { margin: 0 0 8px; font-size: 16px; font-weight: 500; }
    .pics h3 small { font-weight: 400; color: var(--secondary-text-color); margin-left: 8px; }
    .pics p { margin: 0 0 8px; color: var(--secondary-text-color); font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 6px; margin-bottom: 10px; }
    .grid div { position: relative; aspect-ratio: 16 / 10; border-radius: 6px; overflow: hidden; background: var(--secondary-background-color, #eee); }
    .grid img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .grid button { position: absolute; top: 2px; right: 2px; min-width: 28px; height: 28px; padding: 0 6px; border: 0; border-radius: 14px; background: rgba(0, 0, 0, 0.6); color: #fff; font: inherit; font-size: 13px; cursor: pointer; }
    .grid button.arm { background: var(--error-color, #db4437); }
    .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .row button { min-height: 36px; padding: 0 14px; border-radius: 18px; border: 1px solid var(--primary-color, #03a9f4); background: none; color: var(--primary-color, #03a9f4); font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; }
    .row button.main { background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); }
    .row button:disabled { opacity: 0.5; cursor: default; }
    .pics.over { outline: 2px dashed var(--primary-color, #03a9f4); outline-offset: 4px; }
    .note { margin-top: 8px; font-size: 14px; }
  `;

  private _config: Rec = {};
  private _effective: Rec = {};
  private _valuesKey = "";

  constructor() {
    super();
    this._view = null;
    this._ready = !!customElements.get("ha-form");
    this._helper = (f: FormField) => {
      if (f.name === "rooms") return "Add, edit or remove the rooms shown on this dashboard. Choose each room's lights, sensors and speakers. Home Assistant's areas and devices are not changed.";
      if (f.name === "energy") return "Power now and what today cost.";
      if (f.name === "climate") return "Heating, cooling and the rooms' temperatures.";
      if (f.name === "discover") return "Automatically fill sections you have not configured from Home Assistant's areas, devices and Energy dashboard.";
      return computeHelper(f);
    };
    this._pics = null;
    this._busy = "";
    this._note = "";
    this._arm = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this._ready) {
      void loadForm();
      void customElements.whenDefined("ha-form").then(() => (this._ready = true));
    }
  }

  setConfig(config: Rec): void {
    assertConfig(config);
    this._config = config;
    this._valuesKey = "";
    this._hint();
  }

  private _found: Rec | null = null;
  private _from: unknown[] = [];
  private _eprefs: EnergyFound | null = null;
  private _asked = false;

  private _hint(): void {
    const open = discoverable(this._config);
    const h = this.hass;
    if (open.length && h) {
      if (open.includes("energy") && !this._asked && h.callWS) {
        this._asked = true;
        void (async () => {
          const prefs = await h.callWS!<EnergyFound["prefs"]>({ type: "energy/get_prefs" }).catch(() => null);
          const info = prefs ? await h.callWS!<EnergyFound["info"]>({ type: "energy/info" }).catch(() => null) : null;
          this._eprefs = { prefs: prefs ?? null, info: info ?? null };
          this._from = [];
          this._hint();
        })();
      }
      const from = [h.entities, h.devices, h.areas, h.floors, Object.keys(h.states).length, this._eprefs];
      if (from.length !== this._from.length || from.some((x, i) => x !== this._from[i])) {
        this._from = from;
        this._found = discover(h, this._eprefs) as Rec;
      }
    } else {
      this._found = null;
      this._from = [];
    }
    const effective = editorValues(this._config, this._found);
    const key = JSON.stringify(effective);
    if (key === this._valuesKey) return;
    this._valuesKey = key;
    this._effective = effective;
    this._view = toView(effective);
  }

  override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass")) this._hint();
  }

  override render() {
    if (!this._view) return nothing;
    if (!this._ready) return html`<p>Loading the form...</p>`;
    return html`<ha-form
        ?hidden=${this._cloudOpen}
        .hass=${this.hass}
        .data=${this._view}
        .schema=${EDIT_SCHEMA}
        .computeLabel=${(f: FormField) => f.name === "places" ? "Rooms" : computeLabel(f)}
        .computeHelper=${this._helper}
        @value-changed=${this._changed}
      ></ha-form
       >${this._cloudOpen ? html`<hearth-cloud-picker .hass=${this.hass} .current=${isCloud(this._source) ? this._source : ""}
        @close-picker=${this._closeCloud}
        @follow-album=${(e: CustomEvent<string>) => { this._set(e.detail); this._closeCloud(); }}
        @photo-imported=${() => { if (this._source === DEFAULT_FOLDER) void this._list(DEFAULT_FOLDER); }}
      ></hearth-cloud-picker>` : this._picsSection()}`;
  }

  private _closeCloud(): void {
    this._cloudOpen = false;
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLButtonElement>(".open-cloud")?.focus());
  }

  private _picsHeader(label: string) {
    return html`<div class="pics-head"><h3>Pictures<small>${label}</small></h3>
      ${this.hass?.callWS ? html`<div class="row"><button class="open-cloud" ?disabled=${!!this._busy}
        @click=${() => { this._cloudOpen = true; }}>${isCloud(this._source) ? "Browse iCloud album" : "Choose iCloud album"}</button></div>` : nothing}
    </div>`;
  }


  private get _source(): string {
    try {
      return resolveConfig(this._config).backgrounds;
    } catch {
      return "";
    }
  }

  private _listed = "";
  private _albumId = "";
  private _albumName = "";

  private async _nameAlbum(id: string): Promise<void> {
    this._albumId = id;
    this._albumName = "";
    const parent = await browseCloud(this.hass!, id.slice(0, id.lastIndexOf("/"))).catch(() => null);
    if (parent && this._albumId === id) {
      this._albumName = parent.children.find(x => x.media_content_id === id)?.title ?? "";
      this.requestUpdate();
    }
  }

  private async _list(folder: string): Promise<void> {
    const h = this.hass;
    if (!h?.callWS) return;
    this._listed = folder;
    const ids = await listFolder(h, folder);
    if (this._listed !== folder) return;
    this._pics = ids.map((id) => ({ id, url: null }));
    await Promise.all(
      ids.map(async (id) => {
        const r = await h.callWS!<{ url?: string }>({ type: "media_source/resolve_media", media_content_id: id }).catch(() => null);
        if (this._listed !== folder || !this._pics) return;
        this._pics = this._pics.map((p) => (p.id === id ? { ...p, url: r?.url ?? null } : p));
      }),
    );
  }

  override updated(): void {
    const src = this._source;
    if (isCloud(src) && this.hass?.callWS && this._albumId !== src) void this._nameAlbum(src);
    if (!isCloud(src)) this._albumId = "";
    if (!src || src === STARTER_KEY || isCloud(src)) {
      this._listed = "";
      this._pics = null;
    } else if (src !== this._listed && this.hass?.callWS) void this._list(src);
  }

  private _status() {
    return this._busy || this._note ? html`<div class="note">${this._busy || this._note}</div>` : nothing;
  }

  private _picsSection() {
    const h = this.hass;
    const src = this._source;
    if (!h) return nothing;
    if (!src) return html`<div class="pics">${this._picsHeader("Off")}</div>`;
    if (isCloud(src)) return html`<div class="pics">
      ${this._picsHeader(this._albumId === src && this._albumName ? `iCloud / ${this._albumName}` : "Following iCloud album")}
      <div class="row"><button @click=${() => { this._cloudOpen = false; this._set(DEFAULT_FOLDER); }}>Use the Hearth folder</button>
      <button @click=${() => { this._cloudOpen = false; this._set(STARTER_KEY); }}>Use the starter set online</button></div>
    </div>`;
    if (src === STARTER_KEY) {
      return html`<div class="pics">
        ${this._picsHeader("the starter set, online")}
        <p>${STARTER.length} public-domain paintings and photos, loaded from the Art Institute of Chicago and Wikimedia Commons.</p>
        <div class="row">
          ${canUpload(h, DEFAULT_FOLDER)
            ? html`<button class="main" ?disabled=${!!this._busy} @click=${() => this._copy(DEFAULT_FOLDER, true)}>Copy them into Home Assistant</button>`
            : nothing}
          <button ?disabled=${!!this._busy} @click=${() => this._set(DEFAULT_FOLDER)}>Use a folder</button>
        </div>
        ${this._status()}
      </div>`;
    }
    const up = canUpload(h, src);
    const pics = this._pics ?? [];
    return html`<div
      class="pics"
      @dragover=${(e: DragEvent) => {
        if (!up) return;
        e.preventDefault();
        (e.currentTarget as HTMLElement).classList.add("over");
      }}
      @dragleave=${(e: DragEvent) => (e.currentTarget as HTMLElement).classList.remove("over")}
      @drop=${(e: DragEvent) => {
        (e.currentTarget as HTMLElement).classList.remove("over");
        if (!up) return;
        e.preventDefault();
        void this._add([...(e.dataTransfer?.files ?? [])].filter((f) => f.type.startsWith("image/")), src);
      }}
    >
      ${this._picsHeader(this._pics ? count(pics.length) : "")}
      ${pics.length
        ? html`<div class="grid">
            ${repeat(
              pics,
              (p) => p.id,
              (p) => html`<div>
                ${p.url ? html`<img src=${p.url} alt="" loading="lazy" />` : nothing}
                ${up
                  ? html`<button class=${this._arm === p.id ? "arm" : ""} aria-label=${this._arm === p.id ? "Remove" : `Remove ${p.id.split("/").pop()}`} @click=${() => this._remove(p.id)}>
                      ${this._arm === p.id ? "Remove" : "\u00d7"}
                    </button>`
                  : nothing}
              </div>`,
            )}
          </div>`
        : nothing}
      <div class="row">
        ${up
          ? html`<button class="main" ?disabled=${!!this._busy} @click=${() => this.renderRoot.querySelector<HTMLInputElement>("input.add")?.click()}>Add pictures</button>
              <input
                class="add"
                type="file"
                accept="image/*"
                multiple
                hidden
                @change=${(e: Event) => {
                  const i = e.target as HTMLInputElement;
                  const files = [...(i.files ?? [])];
                  i.value = "";
                  void this._add(files, src);
                }}
              />
              <button ?disabled=${!!this._busy} @click=${() => this._copy(src, false)}>Add the starter set</button>`
          : nothing}
        <button ?disabled=${!!this._busy} @click=${() => this._set(STARTER_KEY)}>Use the starter set online</button>
      </div>
      ${this._status()}
    </div>`;
  }

  private _set(value: string): void {
    this._arm = null;
    this._write(withBackgrounds(this._config, value));
  }

  private _says(added: number, failed: number, what: string): string {
    return failed ? `${count(added)} ${what}; ${count(failed)} could not be` : `${count(added)} ${what}`;
  }

  private async _add(files: File[], folder: string): Promise<void> {
    const h = this.hass;
    if (!h || !files.length || this._busy) return;
    this._note = "";
    this._busy = `Adding 1 of ${files.length}`;
    const r = await uploadFiles(h, folder, files, (k) => (this._busy = `Adding ${Math.min(k + 1, files.length)} of ${files.length}`));
    this._busy = "";
    this._note = this._says(r.ids.length, r.failed, "added");
    await this._list(folder);
  }

  private async _copy(folder: string, switchTo: boolean): Promise<void> {
    const h = this.hass;
    if (!h || this._busy) return;
    this._note = "";
    this._busy = "Copying the starter set";
    const r = await copyStarter(h, folder, (k, of) => (this._busy = `Copying ${Math.min(k + 1, of)} of ${of}`));
    this._busy = "";
    this._note = r.ids.length || r.failed ? this._says(r.ids.length, r.failed, "copied") : "All there already";
    if (switchTo && (r.ids.length || !r.failed)) this._set(folder);
    else await this._list(folder);
  }

  private async _remove(id: string): Promise<void> {
    const h = this.hass;
    if (!h) return;
    if (this._arm !== id) {
      this._arm = id;
      return;
    }
    this._arm = null;
    if (await removePicture(h, id)) this._pics = (this._pics ?? []).filter((p) => p.id !== id);
    else this._note = "Could not remove it";
  }

  private _changed(e: CustomEvent<{ value: Rec }>): void {
    e.stopPropagation();
    if (!this._view) return;
    this._write(writeEditor(this._config, this._effective, this._view, e.detail.value, this._found));
  }

  private _write(next: Rec): void {
    this._config = next;
    this._valuesKey = "";
    this._hint();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: next }, bubbles: true, composed: true }));
  }
}
