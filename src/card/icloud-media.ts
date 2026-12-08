import type { HassLike } from "../model/types";

export const ICLOUD = "media-source://icloud";
export const HEARTH_FOLDER = "media-source://media_source/local/hearth";
export const isCloud = (id: string) => id.startsWith(ICLOUD + "/");

export interface Media {
  media_content_id: string;
  title: string;
  thumbnail?: string;
  can_expand?: boolean;
  media_class?: string;
}
export interface Listing { title: string; children: Media[] }

export async function browseCloud(hass: HassLike, id: string): Promise<Listing> {
  const result = await hass.callWS?.<Listing>({ type: "media_source/browse_media", media_content_id: id });
  if (!Array.isArray(result?.children)) throw new Error("Album unavailable");
  return result;
}

const SERVE = "/api/icloud/media_source/serve/";

function mediaUrl(path: string): URL {
  const url = new URL(path, location.origin);
  if (url.origin !== location.origin || !url.pathname.startsWith(SERVE)) throw new Error("Invalid photo URL");
  return url;
}

async function decoded(hass: HassLike, path: string): Promise<{ blob: Blob; url: string }> {
  const response = await hass.fetchWithAuth?.(path);
  if (!response?.ok) throw new Error("Photo unavailable");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { blob, url };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

export async function cloudThumbnail(hass: HassLike, photo: Media): Promise<string> {
  if (!photo.thumbnail) throw new Error("No thumbnail");
  const url = mediaUrl(photo.thumbnail);
  return (await decoded(hass, url.pathname + url.search)).url;
}

export async function cloudPhoto(hass: HassLike, id: string, preferOriginal = false): Promise<{ blob: Blob; url: string }> {
  const resolved = await hass.callWS?.<{ url: string }>({ type: "media_source/resolve_media", media_content_id: id });
  if (!resolved?.url) throw new Error("Photo unavailable");
  const url = mediaUrl(resolved.url);
  const original = SERVE + "original/";
  const signed = url.pathname + url.search;
  if (!url.pathname.startsWith(original)) return decoded(hass, signed);
  const medium = url.pathname.replace(original, SERVE + "medium/");
  try {
    return await decoded(hass, preferOriginal ? signed : medium);
  } catch {
    return decoded(hass, preferOriginal ? medium : signed);
  }
}
