import { svg, type SVGTemplateResult } from "lit";
export type Glyph = "door" | "window" | "light" | "lock" | "sound" | "pause" | "play" | "next" | "prev" | "note" | "tv" | "dots" | "search" | "close" | "more" | "past" | "list" | "grip" | "undo" | "sleep";

const DOOR_FRAME = "M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21";

function paths(kind: Glyph, on: boolean): SVGTemplateResult {
  switch (kind) {
    case "door":
      return on
        ? svg`<path d=${DOOR_FRAME}></path><path d="M3 21h18"></path>
            <path class="solid" d="M6 3.4l7 2.3V22.6L6 21z"></path>`
        : svg`<path d=${DOOR_FRAME}></path><path d="M3 21h18"></path>
            <circle class="solid" cx="14.6" cy="12.6" r="1.25"></circle>`;
    case "window":
      return on
        ? svg`<rect x="4" y="4" width="16" height="16" rx="1.5"></rect><path d="M12 4v7"></path>
            <path class="solid" d="M4 10h16v3.4H4z"></path>`
        : svg`<rect x="4" y="4" width="16" height="16" rx="1.5"></rect><path d="M12 4v16M4 12h16"></path>`;
    case "light":
      return on
        ? svg`<path class="solid" d="M12 5.2a5.3 5.3 0 0 0-3.1 9.6c.5.4.8.9.8 1.5v.7h4.6v-.7c0-.6.3-1.1.8-1.5A5.3 5.3 0 0 0 12 5.2z"></path>
            <path d="M9.8 19.6h4.4M10.6 22h2.8M12 .9v1.8M4.4 3.6l1.3 1.3M19.6 3.6l-1.3 1.3M1.6 10.4h1.8M20.6 10.4h1.8"></path>`
        : svg`<path d="M12 5.2a5.3 5.3 0 0 0-3.1 9.6c.5.4.8.9.8 1.5v.7h4.6v-.7c0-.6.3-1.1.8-1.5A5.3 5.3 0 0 0 12 5.2z"></path>
            <path d="M9.8 19.6h4.4M10.6 22h2.8"></path>`;
    case "lock":
      return on
        ? svg`<rect class="solid" x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7.5a4 4 0 0 1 7.7-1.6"></path>`
        : svg`<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7.5a4 4 0 0 1 8 0V11"></path>
            <circle class="solid" cx="12" cy="16" r="1.4"></circle>`;
    case "sound":
      return on
        ? svg`<path class="solid" d="M3 9.5h3.6L11.5 5v14l-4.9-4.5H3z"></path><path d="M15 9a4.2 4.2 0 0 1 0 6M18 6.2a8 8 0 0 1 0 11.6"></path>`
        : svg`<path class="solid" d="M3 9.5h3.6L11.5 5v14l-4.9-4.5H3z"></path><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"></path>`;
    case "pause":
      return svg`<rect class="solid" x="6" y="5" width="4" height="14" rx="1"></rect><rect class="solid" x="14" y="5" width="4" height="14" rx="1"></rect>`;
    case "play":
      return svg`<path class="solid" d="M7 4.8v14.4L19 12z"></path>`;
    case "next":
      return svg`<path class="solid" d="M5.5 5.5v13L15.5 12z"></path><path d="M18.5 5.5v13"></path>`;
    case "prev":
      return svg`<path class="solid" d="M18.5 5.5v13L8.5 12z"></path><path d="M5.5 5.5v13"></path>`;
    case "note":
      return svg`<path class="solid" d="M12 3.5v10.3a3.6 3.6 0 1 0 1.8 3.1V7.6h4.2V3.5z"></path>`;
    case "tv":
      return svg`<rect x="3" y="5" width="18" height="12" rx="1.5"></rect><path d="M8.5 20.5h7"></path>`;
    case "dots":
      return svg`<circle class="solid" cx="5" cy="12" r="2"></circle><circle class="solid" cx="12" cy="12" r="2"></circle><circle class="solid" cx="19" cy="12" r="2"></circle>`;
    case "search":
      return svg`<circle cx="10.5" cy="10.5" r="6"></circle><path d="M15 15l5.5 5.5"></path>`;
    case "close":
      return svg`<path d="M6 6l12 12M18 6L6 18"></path>`;
    case "more":
      return svg`<path d="M9.5 6l6 6-6 6"></path>`;
    case "past":
      return svg`<circle cx="12" cy="12" r="8"></circle><path d="M12 7.5V12l3 2"></path>`;
    case "list":
      return svg`<path d="M4 7h11M4 12h11M4 17h6"></path><path class="solid" d="M14.5 14.2l6 3.4-6 3.4z"></path>`;
    case "grip":
      return svg`<path d="M5 9.5h14M5 14.5h14"></path>`;
    case "undo":
      return svg`<path d="M8.5 5l-4 4 4 4"></path><path d="M4.5 9H14a5 5 0 0 1 0 10H9"></path>`;
    case "sleep":
      return svg`<path class="solid" d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5A8.5 8.5 0 0 0 19.5 14.6Z"></path>`;
  }
}

export function glyph(kind: Glyph, on: boolean): SVGTemplateResult {
  return svg`<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${paths(kind, on)}</svg>`;
}
export type Sky = "sun" | "moon" | "part" | "partnight" | "cloud" | "fog" | "rain" | "pour" | "snow" | "sleet" | "hail" | "bolt" | "boltrain" | "wind" | "windcloud" | "alert";

const CL = "M6.5 18H17.5A3.5 3.5 0 0 0 18 11.04A6 6 0 0 0 6.6 10.5A3.75 3.75 0 0 0 6.5 18Z";
const MOON = "M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5A8.5 8.5 0 0 0 19.5 14.6Z";
const BOLT = "M13 14.4l-3.1 4.7h2.7l-1.1 3.7 4.1-5.4h-2.7l1.3-3z";

function skyPaths(kind: Sky): SVGTemplateResult {
  const up = svg`<path d=${CL} transform="translate(0 -4.5)"></path>`;
  const front = svg`<g transform="translate(3.4 3.6) scale(.86)"><path class="bgf ns" d=${CL}></path></g>`;
  switch (kind) {
    case "sun":
      return svg`<circle cx="12" cy="12" r="4"></circle><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.55 1.55M17.1 17.1l1.55 1.55M5.35 18.65l1.55-1.55M17.1 6.9l1.55-1.55"></path>`;
    case "moon":
      return svg`<path d=${MOON}></path>`;
    case "part":
      return svg`<circle cx="8.6" cy="8.6" r="3.3"></circle><path d="M8.6 2.4v1.6M2.4 8.6h1.6M4.2 4.2l1.1 1.1M13 4.2l-1.1 1.1M4.2 13l1.1-1.1"></path>${front}`;
    case "partnight":
      return svg`<g transform="translate(.6 .4) scale(.58)"><path class="ns" d=${MOON}></path></g>${front}`;
    case "cloud":
      return svg`<path d=${CL}></path>`;
    case "fog":
      return svg`${up}<path d="M4 16.8h11.5M8.5 20.4h11.5"></path>`;
    case "rain":
      return svg`${up}<path d="M8.6 16.6l-1.2 3.2M12.6 16.6l-1.2 3.2M16.6 16.6l-1.2 3.2"></path>`;
    case "pour":
      return svg`${up}<path d="M7.4 16.4l-1.8 5M11 16.4l-1.8 5M14.6 16.4l-1.8 5M18.2 16.4l-1.8 5"></path>`;
    case "snow":
      return svg`${up}<path d="M8 16.6v3M6.5 18.1h3M16 16.6v3M14.5 18.1h3M12 19.3v3M10.5 20.8h3"></path>`;
    case "sleet":
      return svg`${up}<path d="M8.6 16.6l-1.2 3.2M16.4 16.6l-1.2 3.2M12 18.8v3M10.5 20.3h3"></path>`;
    case "hail":
      return svg`${up}<circle class="solid" cx="8" cy="18" r="1.3"></circle><circle class="solid" cx="12.2" cy="20.6" r="1.3"></circle><circle class="solid" cx="16.4" cy="18" r="1.3"></circle>`;
    case "bolt":
      return svg`${up}<path class="solid" d=${BOLT}></path>`;
    case "boltrain":
      return svg`${up}<path class="solid" d=${BOLT}></path><path d="M7.4 16.6l-1.2 3.2M18.4 16.6l-1.2 3.2"></path>`;
    case "wind":
      return svg`<path d="M3 8.6h10.6a2.6 2.6 0 1 0-2.6-2.6M3 12.6h15.4a2.6 2.6 0 1 1-2.6 2.6M3 16.6h8"></path>`;
    case "windcloud":
      return svg`${up}<path d="M3.5 17.2h11.2a2.1 2.1 0 1 1-2.1 2.1M7 20.8h4"></path>`;
    case "alert":
      return svg`<path d="M12 3.6L21.4 20H2.6Z"></path><path d="M12 9.6v4.6"></path><circle class="solid" cx="12" cy="17.2" r="1.05"></circle>`;
  }
}

export function skyGlyph(kind: Sky, label: string): SVGTemplateResult {
  return svg`<svg class="wg" viewBox="0 0 24 24" role="img" aria-label=${label}>${skyPaths(kind)}</svg>`;
}
