
interface BrowseChild {
  media_content_id?: unknown;
  media_class?: unknown;
  media_content_type?: unknown;
}

export function pictures(browse: unknown): string[] {
  const kids = (browse as { children?: unknown } | null)?.children;
  if (!Array.isArray(kids)) return [];
  return (kids as BrowseChild[])
    .filter((c) => typeof c?.media_content_id === "string" && (c.media_class === "image" || String(c.media_content_type ?? "").startsWith("image/")))
    .map((c) => c.media_content_id as string);
}

export function draw(left: string[], ids: string[], current: string | null, rand: () => number = Math.random): { id: string | null; left: string[] } {
  if (!ids.length) return { id: null, left: [] };
  let rest = left.filter((x) => ids.includes(x) && x !== current);
  if (!rest.length) {
    rest = ids.filter((x) => x !== current || ids.length === 1);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [rest[i], rest[j]] = [rest[j]!, rest[i]!];
    }
  }
  const [id, ...more] = rest;
  return { id: id ?? null, left: more };
}

export const namesIn = (ids: string[]): Set<string> => new Set(ids.map((id) => id.split("/").pop()!.toLowerCase()));

export function uploadName(name: string, taken: Set<string>): string {
  const base =
    name
      .replace(/\.[^.]*$/, "")
      .normalize("NFKD")
      .replace(/[^A-Za-z0-9._-]+/g, "-")
      .replace(/^[-.]+|[-.]+$/g, "")
      .slice(0, 60) || "picture";
  let n = `${base}.jpg`;
  for (let i = 2; taken.has(n.toLowerCase()); i++) n = `${base}-${i}.jpg`;
  return n;
}
