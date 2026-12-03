import { HearthCard } from "./card/hearth-card";
import { HearthEditor } from "./card/editor";
import { VERSION } from "./version";
const base = import.meta.url.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
if (!document.getElementById("hearth-font")) {
  const s = document.createElement("style");
  s.id = "hearth-font";
  const face = (file: string, range: string) =>
    `@font-face{font-family:"Bricolage Grotesque";font-style:normal;font-weight:400 800;font-display:swap;` +
    `src:url("${base}fonts/${file}") format("woff2");unicode-range:${range}}`;
  s.textContent =
    face("bricolage-latin.woff2", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD") +
    face("bricolage-latin-ext.woff2", "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF");
  document.head.appendChild(s);
}

if (!customElements.get("hearth-card")) customElements.define("hearth-card", HearthCard);
if (!customElements.get("hearth-card-editor")) customElements.define("hearth-card-editor", HearthEditor);

const w = window as unknown as { customCards?: Array<Record<string, unknown>> };
w.customCards = w.customCards ?? [];
if (!w.customCards.some((c) => c["type"] === "hearth-card")) {
  w.customCards.push({ type: "hearth-card", name: "Hearth", description: "Energy, Climate, Music and House at a glance." });
}
console.info(`%c HEARTH %c ${VERSION} `, "background:#1f4a8a;color:#fff;font-weight:700", "");
