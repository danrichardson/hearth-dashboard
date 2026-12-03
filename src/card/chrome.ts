
const KEY = "hearth-bars";
const ID = "hearth-bars-hidden";

export function barsHidden(): boolean {
  try {
    return localStorage.getItem(KEY) === "hidden";
  } catch {
    return false;
  }
}

export function keepBars(hidden: boolean): void {
  try {
    if (hidden) localStorage.setItem(KEY, "hidden");
    else localStorage.removeItem(KEY);
  } catch {
  }
}

function roots(card: HTMLElement): Array<[ShadowRoot, string]> {
  const out: Array<[ShadowRoot, string]> = [];
  const main = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot;
  if (main) {
    out.push([main, ":host { --ha-sidebar-width: 0px !important; --ha-top-app-bar-width: 100% !important; } ha-sidebar { display: none !important; }"]);
    const drawer = main.querySelector("ha-drawer")?.shadowRoot;
    if (drawer) out.push([drawer, ".sidebar-shell { display: none !important; } .app-content { padding-inline-start: 0 !important; }"]);
  }
  let n: Node = card;
  for (;;) {
    const r = n.getRootNode();
    if (!(r instanceof ShadowRoot)) break;
    if (r.host.tagName === "HUI-ROOT") {
      out.push([r, ".header { display: none !important; } hui-view-container { padding-top: var(--safe-area-inset-top, 0px) !important; }"]);
      break;
    }
    n = r.host;
  }
  return out;
}

const put = new WeakMap<HTMLElement, ShadowRoot[]>();

export function hideBars(card: HTMLElement, hide: boolean): boolean {
  const found = roots(card);
  if (!hide) for (const r of put.get(card) ?? []) r.getElementById(ID)?.remove();
  put.set(card, hide ? found.map(([r]) => r) : []);
  for (const [root, css] of found) {
    const had = root.getElementById(ID);
    if (hide && !had) {
      const s = document.createElement("style");
      s.id = ID;
      s.textContent = css;
      root.appendChild(s);
    } else if (!hide && had) had.remove();
  }
  return found.length > 0;
}

export function haAround(card: HTMLElement): boolean {
  return roots(card).length > 0;
}
