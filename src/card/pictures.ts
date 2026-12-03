import { namesIn, pictures, uploadName } from "../model/backgrounds";
import { STARTER, starterUrl } from "../model/starter";
import type { HassLike } from "../model/types";

const MAX = 2560;

export async function shrink(blob: Blob): Promise<Blob | null> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch {
    return null;
  }
  const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const [w, h] = [Math.round(bmp.width * k), Math.round(bmp.height * k)];
  const c = document.createElement("canvas");
  [c.width, c.height] = [w, h];
  c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return new Promise((ok) => c.toBlob((b) => ok(b), "image/jpeg", 0.85));
}

export const canUpload = (hass: HassLike | undefined, folder: string): boolean =>
  !!hass?.fetchWithAuth && !!hass.user?.is_admin && folder.startsWith("media-source://media_source/");

export async function listFolder(hass: HassLike, folder: string): Promise<string[]> {
  return pictures(await hass.callWS?.({ type: "media_source/browse_media", media_content_id: folder }).catch(() => null));
}

export async function uploadOne(hass: HassLike, folder: string, blob: Blob, name: string): Promise<string | null> {
  const form = new FormData();
  form.append("media_content_id", folder);
  form.append("file", blob, name);
  try {
    const r = await hass.fetchWithAuth!("/api/media_source/local_source/upload", { method: "POST", body: form });
    if (!r.ok) return null;
    return ((await r.json()) as { media_content_id?: string }).media_content_id ?? null;
  } catch {
    return null;
  }
}

export interface Uploaded {
  ids: string[];
  failed: number;
}

export async function uploadFiles(hass: HassLike, folder: string, files: File[], step?: (done: number) => void): Promise<Uploaded> {
  const taken = namesIn(await listFolder(hass, folder));
  const out: Uploaded = { ids: [], failed: 0 };
  for (const f of files) {
    const b = f.type.startsWith("image/") || !f.type ? await shrink(f) : null;
    const name = uploadName(f.name, taken);
    const id = b ? await uploadOne(hass, folder, b, name) : null;
    if (id) {
      taken.add(name.toLowerCase());
      out.ids.push(id);
    } else out.failed++;
    step?.(out.ids.length + out.failed);
  }
  return out;
}

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

export async function copyStarter(hass: HassLike, folder: string, step?: (done: number, of: number) => void, pause = 1500): Promise<Uploaded> {
  const taken = namesIn(await listFolder(hass, folder));
  const todo = STARTER.filter((p) => !taken.has(`${p.id}.jpg`));
  const out: Uploaded = { ids: [], failed: 0 };
  for (const p of todo) {
    let id: string | null = null;
    if (p.wm && pause) await wait(pause);
    for (let t = 0; t < 2 && !id; t++) {
      if (t) await wait(pause && 5000);
      try {
        const r = await fetch(starterUrl(p, true));
        const b = r.ok ? await shrink(await r.blob()) : null;
        if (b) id = await uploadOne(hass, folder, b, `${p.id}.jpg`);
      } catch {
      }
    }
    if (id) out.ids.push(id);
    else out.failed++;
    step?.(out.ids.length + out.failed, todo.length);
  }
  return out;
}

export async function removePicture(hass: HassLike, id: string): Promise<boolean> {
  return hass
    .callWS!({ type: "media_source/local_source/remove", media_content_id: id })
    .then(() => true)
    .catch(() => false);
}
