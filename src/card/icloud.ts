import { LitElement, css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { HassLike } from "../model/types";
import { canUpload, uploadFiles } from "./pictures";
import { ICLOUD, HEARTH_FOLDER, isCloud, browseCloud, cloudPhoto, cloudThumbnail, type Media } from "./icloud-media";

type Level = "accounts" | "collections" | "albums" | "photos";
interface Place { id: string; level: Level; title: string; filter: string; page: number }
const PAGE = 12;
const ROOT: Place = { id: ICLOUD, level: "accounts", title: "iCloud albums", filter: "", page: 0 };
const icon = (name: string) => html`<ha-icon aria-hidden="true" .icon=${"mdi:" + name}></ha-icon>`;
const num = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export class HearthCloudPicker extends LitElement {
  declare hass: HassLike;
  declare current: string;
  static override properties = { hass: { attribute: false }, current: { attribute: false } };
  static override styles = css`
    :host { display:block; width:100%; min-width:0; color:var(--primary-text-color); font:inherit;
      --soft:var(--secondary-background-color,#eef0f2); --line:var(--divider-color,#bcc3c9);
      --muted:var(--secondary-text-color,#646b73); --accent:var(--primary-color,#0877aa); }
    *,*::before,*::after { box-sizing:border-box; }
    h3,p,figure { margin:0; }
    button,input { color:inherit; font:inherit; }
    button { border:0; background:transparent; cursor:pointer; }
    button:disabled { cursor:default; opacity:.55; }
    button:focus-visible,input:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
    header { display:flex; gap:10px; align-items:center; margin-block:4px 14px; }
    header .name { min-width:0; flex:1; }
    h3 { font-size:clamp(20px,4vw,25px); line-height:1.12; letter-spacing:-.03em; overflow-wrap:anywhere; }
    .meta,.range,.status { color:var(--muted); font-size:13px; line-height:1.4; }
    .meta { margin-top:3px; }
    .icon { flex:none; display:grid; place-items:center; width:44px; height:44px; border-radius:50%; }
    .icon:hover,.icon:focus-visible { background:var(--soft); }
    ha-icon { --mdc-icon-size:21px; }
    .primary,.secondary { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:42px;
      padding:8px 15px; border-radius:22px; font-size:14px; font-weight:650; line-height:1.25; }
    .primary { background:var(--accent); color:var(--text-primary-color,#fff); }
    .secondary { background:var(--soft); }
    .primary ha-icon,.secondary ha-icon { --mdc-icon-size:18px; }
    input { width:100%; border:1px solid var(--line); border-radius:10px; background:transparent;
      padding:10px 12px; min-height:42px; margin-bottom:10px; }
    .directories { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr)); gap:5px 10px; }
    .directory { display:flex; align-items:center; width:100%; text-align:start; gap:10px; min-height:49px;
      background:var(--soft); border-radius:9px; padding:7px 10px; }
    .directory span { flex:1; overflow-wrap:anywhere; font-size:15px; font-weight:600; }
    .directory ha-icon { color:var(--muted); --mdc-icon-size:19px; }
    .directory:hover,.photo:hover,.secondary:hover { filter:brightness(.93); }
    .grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:5px; }
    .photo { position:relative; overflow:hidden; border-radius:8px; padding:0; background:var(--soft); aspect-ratio:1.35;
      color:var(--muted); font-size:12px; display:grid; place-items:center; }
    .photo img { width:100%; height:100%; object-fit:cover; }
    .photo .fallback { max-width:100%; padding:6px; overflow-wrap:anywhere; line-height:1.2; }
    .photo[data-selected] { outline:3px solid var(--accent); outline-offset:-3px; }
    .photo[data-selected]::after { content:""; position:absolute; inset:0; border:3px solid var(--accent); border-radius:inherit; }
    footer { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:12px; }
    nav { display:flex; align-items:center; gap:4px; margin-inline-start:auto; }
    .range { font-variant-numeric:tabular-nums; }
    .preview { aspect-ratio:1.75; max-height:320px; display:grid; place-items:center; overflow:hidden; position:relative;
      background:var(--soft); border-radius:10px; }
    .preview img { width:100%; height:100%; position:absolute; inset:0; object-fit:contain; }
    .preview .status { padding:16px; text-align:center; }
    .status:not(:empty) { margin-top:8px; }
    @container (max-width:380px) { .grid {grid-template-columns:repeat(3,minmax(0,1fr))} }
    section { container-type:inline-size; }
    @media (max-width:480px) { .grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  `;

  private trail: Place[] = [];
  private place: Place = { ...ROOT };
  private items: Media[] = [];
  private selected = -1;
  private lastPhoto = -1;
  private loading = false;
  private error = "";
  private busy = false;
  private detailSeq = 0;
  private browseSeq = 0;
  private image?: { url: string; blob: Blob };
  private previewing = false;
  private imported = new Set<string>();
  private thumbnailUrls = new Map<string,string>();
  private thumbnailFailures = new Set<string>();
  private queue: Media[] = [];
  private workers = 0;
  private thumbSeq = 0;

  override firstUpdated() { void this.start(); }
  override connectedCallback() { super.connectedCallback(); if (this.hasUpdated) void this.start(); }
  override disconnectedCallback() {
    super.disconnectedCallback();
    ++this.browseSeq;
    this.clearPreview();
    this.clearThumbnails();
  }

  private start() {
    this.trail = [];
    if (this.current) {
      const parent = this.current.slice(0, this.current.lastIndexOf("/"));
      const account = parent.slice(0,parent.lastIndexOf("/"));
      this.trail = [{ ...ROOT }, { ...ROOT, id:account, level:"collections" },
        { ...ROOT, id:parent, level:"albums", title:parent.endsWith("/shared") ? "Shared albums" : "iCloud albums" }];
      return this.open({ ...ROOT, id:this.current, title:"Album", level:"photos" });
    }
    return this.open({ ...ROOT });
  }
  private clearPreview() {
    ++this.detailSeq;
    this.previewing = false;
    if (this.image) URL.revokeObjectURL(this.image.url);
    this.image = undefined;
  }
  private clearThumbnails() {
    ++this.thumbSeq;
    this.queue = [];
    for (const url of this.thumbnailUrls.values()) URL.revokeObjectURL(url);
    this.thumbnailUrls.clear();
    this.thumbnailFailures.clear();
  }
  private searchResults() {
    const query = this.place.filter.trim().toLocaleLowerCase();
    return query ? this.items.filter(x => x.title.toLocaleLowerCase().includes(query)) : this.items;
  }
  private pageItems() {
    const start = this.place.page * PAGE;
    return this.searchResults().slice(start,start + PAGE);
  }
  private loadPage() {
    this.clearThumbnails();
    if (this.place.level === "photos") {
      this.queue = this.pageItems();
      this.fillWorkers();
    }
    this.requestUpdate();
  }
  private fillWorkers() {
    const seq = this.thumbSeq;
    while (this.workers < 3 && this.queue.length) {
      const item = this.queue.shift()!;
      this.workers++;
      void cloudThumbnail(this.hass, item).then(url => {
        if (seq === this.thumbSeq) this.thumbnailUrls.set(item.media_content_id,url);
        else URL.revokeObjectURL(url);
      }).catch(() => {
        if (seq === this.thumbSeq) this.thumbnailFailures.add(item.media_content_id);
      }).finally(() => {
        this.workers--;
        if (seq === this.thumbSeq) this.requestUpdate();
        this.fillWorkers();
      });
    }
  }
  private async open(place: Place, auto = true) {
    this.clearPreview();
    this.clearThumbnails();
    const seq = ++this.browseSeq;
    this.place = place;
    this.items = [];
    this.selected = this.lastPhoto = -1;
    this.error = "";
    this.loading = true;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      if (seq === this.browseSeq) this.renderRoot.querySelector<HTMLElement>("h3")?.focus({preventScroll:true});
    });
    try {
      const result = await browseCloud(this.hass, place.id);
      if (seq !== this.browseSeq) return;
      const photos = place.level === "photos";
      this.items = result.children.filter(x => isCloud(x.media_content_id) && (photos ? x.media_class === "image" : x.can_expand));
      if (photos && place.id === this.current && place.title === "Album")
        place.title = result.title.split(" / ").pop() || "Album";
      if (auto && place.level === "accounts" && this.items.length === 1) return void this.enter(this.items[0]!);
      if (auto && place.level === "collections") {
        const albums = this.items.find(x => x.media_content_id.endsWith("/album"));
        if (albums) return void this.enter(albums);
      }
      place.page = Math.min(place.page, Math.max(0, Math.ceil(this.searchResults().length/PAGE)-1));
      this.loadPage();
    } catch {
      if (seq === this.browseSeq) this.error = "Could not load iCloud. Check the connection in Home Assistant.";
    } finally {
      if (seq === this.browseSeq) { this.loading = false; this.requestUpdate(); }
    }
  }
  private enter(entry: Media) {
    this.trail.push(this.place);
    const level = ({ accounts:"collections", collections:"albums", albums:"photos", photos:"photos" } as const)[this.place.level];
    const title = level === "photos" ? entry.title : level === "albums" && entry.media_content_id.endsWith("/shared") ? "Shared albums" : "iCloud albums";
    return this.open({ id:entry.media_content_id, level, title, page:0, filter:"" });
  }
  private back() {
    if (this.selected >= 0) {
      this.clearPreview();
      this.selected = -1;
      this.error = "";
      this.requestUpdate();
      void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLButtonElement>(".photo[data-selected]")?.focus());
    } else if (this.trail.length) void this.open(this.trail.pop()!,false);
    else if (this.place.id !== ICLOUD) void this.open({ ...ROOT });
    else this.dispatchEvent(new Event("close-picker"));
  }
  private async selectPhoto(index: number) {
    const entering = this.selected < 0;
    this.clearPreview();
    const seq = this.detailSeq;
    this.selected = this.lastPhoto = index;
    const page = Math.floor(index/PAGE);
    if (this.place.page !== page) { this.place.page = page; this.loadPage(); }
    const item = this.items[index]!;
    this.error = "";
    this.previewing = true;
    this.requestUpdate();
    if (entering) void this.updateComplete.then(() => {
      if (seq === this.detailSeq) this.renderRoot.querySelector<HTMLElement>("h3")?.focus({preventScroll:true});
    });
    try {
      const image = await cloudPhoto(this.hass,item.media_content_id);
      if (seq !== this.detailSeq) { URL.revokeObjectURL(image.url); return; }
      this.image = image;
    } catch {
      if (seq === this.detailSeq) this.error = "Full-size photo unavailable.";
    } finally {
      if (seq === this.detailSeq) { this.previewing = false; this.requestUpdate(); }
    }
  }
  private async copy() {
    const item = this.items[this.selected];
    if (!item || this.busy || this.imported.has(item.media_content_id) || !canUpload(this.hass, HEARTH_FOLDER)) return;
    this.busy = true;
    this.error = "";
    this.requestUpdate();
    try {
      const original = await cloudPhoto(this.hass, item.media_content_id, true).catch(() => undefined);
      const blob = original?.blob ?? this.image?.blob;
      if (original) URL.revokeObjectURL(original.url);
      if (!blob) throw new Error("Photo unavailable");
      const file = new File([blob], item.title, { type:blob.type.startsWith("image/") ? blob.type : "" });
      const result = await uploadFiles(this.hass, HEARTH_FOLDER, [file]);
      if (!result.ids.length) throw new Error("Import failed");
      this.imported.add(item.media_content_id);
      this.dispatchEvent(new Event("photo-imported"));
    } catch { this.error = "Could not import this photo. Try again."; }
    finally { this.busy = false; this.requestUpdate(); }
  }
  private pageBy(step: number) {
    this.place.page += step;
    this.loadPage();
  }
  private photoGrid() {
    return html`<div class="grid">${repeat(this.pageItems(), x=>x.media_content_id,(item,i)=>{
      const index = this.place.page*PAGE+i;
      const url = this.thumbnailUrls.get(item.media_content_id);
      return html`<button class="photo" aria-label=${item.title || `Photo ${index+1}`} title=${item.title}
        ?data-selected=${index === this.lastPhoto} @click=${() => void this.selectPhoto(index)}>
        ${url ? html`<img src=${url} alt="">` : this.thumbnailFailures.has(item.media_content_id)
          ? html`<span class="fallback">${item.title}</span>` : icon("image-outline")}
      </button>`;
    })}</div>`;
  }
  private directories() {
    return html`${this.items.length > 6 || this.place.filter ? html`<input type="search" aria-label="Find an album"
      placeholder="Find an album" .value=${this.place.filter} @input=${(e:Event)=>{
        this.place.filter = (e.target as HTMLInputElement).value;
        this.place.page = 0; this.requestUpdate();
      }}>` : nothing}
      <div class="directories">${repeat(this.pageItems(),x=>x.media_content_id,item=>html`<button class="directory"
        @click=${() => void this.enter(item)}>${icon(this.place.level === "accounts" ? "account-circle-outline" : "image-album")}
        <span>${item.title}</span>${icon("chevron-right")}</button>`)}</div>`;
  }
  private navigation(detail: boolean) {
    const total = detail ? this.items.length : this.searchResults().length;
    if (total <= (detail ? 1 : PAGE)) return nothing;
    const start = detail ? this.selected : this.place.page*PAGE;
    const end = detail ? start+1 : Math.min(start+PAGE,total);
    return html`<nav aria-label=${detail ? "Photo navigation" : "Pages"}>
      <button class="icon" aria-label=${detail ? "Previous photo" : "Previous page"} ?disabled=${this.busy || start===0}
        @click=${()=>detail ? void this.selectPhoto(start-1) : this.pageBy(-1)}>${icon("chevron-left")}</button>
      <span class="range">${detail ? start+1 : `${start+1}\u2013${end}`} / ${total}</span>
      <button class="icon" aria-label=${detail ? "Next photo" : "Next page"} ?disabled=${this.busy || end===total}
        @click=${()=>detail ? void this.selectPhoto(start+1) : this.pageBy(1)}>${icon("chevron-right")}</button>
    </nav>`;
  }
  override render() {
    const photos = this.place.level === "photos";
    const item = this.items[this.selected];
    const detail = !!item;
    const followed = photos && this.place.id === this.current;
    const preview = item && (this.image?.url || this.thumbnailUrls.get(item.media_content_id));
    const copied = item && this.imported.has(item.media_content_id);
    const backLabel = detail ? "Back to album" : photos ? "Back to albums" : "Back";
    return html`<section><header>
      ${(this.trail.length || detail || this.place.id !== ICLOUD) ? html`<button class="icon" aria-label=${backLabel}
        title=${backLabel} ?disabled=${this.busy} @click=${this.back}>${icon("arrow-left")}</button>` : nothing}
      <div class="name"><h3 tabindex="-1">${this.place.title}</h3>
        ${photos && !this.loading ? html`<p class="meta">${detail ? item.title : num(this.items.length,"photo")}
          ${followed && !detail ? "\u00b7 Following" : nothing}</p>` : nothing}</div>
      ${photos && !detail && !followed && !this.loading && !this.error ? html`<button class="primary"
        @click=${()=>this.dispatchEvent(new CustomEvent("follow-album",{detail:this.place.id}))}>Follow album</button>` : nothing}
      <button class="icon" aria-label="Close iCloud picker" title="Close" ?disabled=${this.busy}
        @click=${()=>this.dispatchEvent(new Event("close-picker"))}>${icon("close")}</button>
    </header>
    ${this.loading ? nothing : detail ? html`<figure class="preview">
      ${preview ? html`<img src=${preview} alt=${item.title}>` : html`<span class="status">${this.previewing ? "Loading preview..." : "Preview unavailable"}</span>`}
    </figure>` : photos ? this.photoGrid() : this.directories()}
    <p class="status" role="status">${this.error || (this.loading ? "Loading..." : !detail && !this.searchResults().length
      ? this.place.filter ? "No matching albums." : photos ? "No photos in this album." : "No albums available." : "")}</p>
    <footer>
      ${item && canUpload(this.hass, HEARTH_FOLDER) ? html`<button class="secondary" ?disabled=${this.busy || copied}
        @click=${this.copy}>${icon(copied ? "check" : "download-outline")}${copied ? "Imported to Hearth" : this.busy ? "Importing..." : "Import photo"}</button>` : nothing}
      ${this.navigation(detail)}
    </footer></section>`;
  }
}
if (!customElements.get("hearth-cloud-picker")) customElements.define("hearth-cloud-picker", HearthCloudPicker);
