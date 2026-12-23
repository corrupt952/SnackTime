import { createElement, type ComponentChild } from "preact";

type Shape = string | ["circle" | "line" | "rect", Record<string, string>];

export type Icon = () => ComponentChild;

const createIcon =
  (name: string, ...shapes: Shape[]): Icon =>
  () =>
    createElement(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        width: 24,
        height: 24,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": true,
        class: `lucide lucide-${name}`,
      },
      ...shapes.map((shape) =>
        typeof shape === "string" ? createElement("path", { d: shape }) : createElement(shape[0], shape[1]),
      ),
    );

const SPEAKER =
  "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z";
const CRESCENT =
  "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401";

export const AtSign = createIcon(
  "at-sign",
  ["circle", { cx: "12", cy: "12", r: "4" }],
  "M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8",
);
export const Bell = createIcon(
  "bell",
  "M10.268 21a2 2 0 0 0 3.464 0",
  "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
);
export const BookOpen = createIcon(
  "book-open",
  "M12 5v16",
  "M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z",
);
export const Brain = createIcon(
  "brain",
  "M12 18V5",
  "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
  "M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5",
  "M17.997 5.125a4 4 0 0 1 2.526 5.77",
  "M18 18a4 4 0 0 0 2-7.464",
  "M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517",
  "M6 18a4 4 0 0 1-2-7.464",
  "M6.003 5.125a4 4 0 0 0-2.526 5.77",
);
export const Briefcase = createIcon("briefcase", "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16", [
  "rect",
  { width: "20", height: "14", x: "2", y: "6", rx: "2" },
]);
export const Circle = createIcon("circle", ["circle", { cx: "12", cy: "12", r: "10" }]);
export const Citrus = createIcon(
  "citrus",
  "M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z",
  "M19.65 15.66A8 8 0 0 1 8.35 4.34",
  "m14 10-5.5 5.5",
  "M14 17.85V10H6.15",
);
export const Clock = createIcon("clock", ["circle", { cx: "12", cy: "12", r: "10" }], "M12 6v6l4 2");
export const CloudRain = createIcon(
  "cloud-rain",
  "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242",
  "M16 14v6",
  "M8 14v6",
  "M12 16v6",
);
export const Coffee = createIcon(
  "coffee",
  "M10 2v2",
  "M14 2v2",
  "M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1",
  "M6 2v2",
);
export const ExternalLink = createIcon(
  "external-link",
  "M15 3h6v6",
  "M10 14 21 3",
  "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
);
export const Film = createIcon(
  "film",
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
  "M7 3v18",
  "M3 7.5h4",
  "M3 12h18",
  "M3 16.5h4",
  "M17 3v18",
  "M17 7.5h4",
  "M17 16.5h4",
);
export const Fish = createIcon(
  "fish",
  "M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z",
  "M18 12v.5",
  "M16 17.93a9.77 9.77 0 0 1 0-11.86",
  "M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33",
  "M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4",
  "m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98",
);
export const Flower = createIcon(
  "flower",
  ["circle", { cx: "12", cy: "12", r: "3" }],
  "M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5",
  "M12 7.5V9",
  "M7.5 12H9",
  "M16.5 12H15",
  "M12 16.5V15",
  "m8 8 1.88 1.88",
  "M14.12 9.88 16 8",
  "m8 16 1.88-1.88",
  "M14.12 14.12 16 16",
);
export const Flower2 = createIcon(
  "flower-2",
  "M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1",
  ["circle", { cx: "12", cy: "8", r: "2" }],
  "M12 10v12",
  "M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z",
  "M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z",
);
export const Globe = createIcon(
  "globe",
  ["circle", { cx: "12", cy: "12", r: "10" }],
  "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
  "M2 12h20",
);
export const Heart = createIcon(
  "heart",
  "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
);
export const Info = createIcon("info", ["circle", { cx: "12", cy: "12", r: "10" }], "M12 16v-4", "M12 8h.01");
export const Leaf = createIcon(
  "leaf",
  "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z",
  "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12",
);
export const Maximize = createIcon(
  "maximize",
  "M8 3H5a2 2 0 0 0-2 2v3",
  "M21 8V5a2 2 0 0 0-2-2h-3",
  "M3 16v3a2 2 0 0 0 2 2h3",
  "M16 21h3a2 2 0 0 0 2-2v-3",
);
export const Minimize = createIcon(
  "minimize",
  "M8 3v3a2 2 0 0 1-2 2H3",
  "M21 8h-3a2 2 0 0 1-2-2V3",
  "M3 16h3a2 2 0 0 1 2 2v3",
  "M16 21v-3a2 2 0 0 1 2-2h3",
);
export const Monitor = createIcon(
  "monitor",
  ["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2" }],
  ["line", { x1: "8", x2: "16", y1: "21", y2: "21" }],
  ["line", { x1: "12", x2: "12", y1: "17", y2: "21" }],
);
export const Moon = createIcon("moon", CRESCENT);
export const MoonStar = createIcon("moon-star", "M18 5h4", "M20 3v4", CRESCENT);
export const Palette = createIcon(
  "palette",
  "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
  ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor" }],
  ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor" }],
  ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor" }],
  ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor" }],
);
export const Pause = createIcon(
  "pause",
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1" }],
);
export const PenTool = createIcon(
  "pen-tool",
  "M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z",
  "m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18",
  "m2.3 2.3 7.286 7.286",
  ["circle", { cx: "11", cy: "11", r: "2" }],
);
export const Play = createIcon(
  "play",
  "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
);
export const RotateCw = createIcon("rotate-cw", "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", "M21 3v5h-5");
export const Scale = createIcon(
  "scale",
  "M12 3v18",
  "m19 8 3 8a5 5 0 0 1-6 0zV7",
  "M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1",
  "m5 8 3 8a5 5 0 0 1-6 0zV7",
  "M7 21h10",
);
export const Settings = createIcon(
  "settings",
  "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
  ["circle", { cx: "12", cy: "12", r: "3" }],
);
export const Settings2 = createIcon(
  "settings-2",
  "M14 17H5",
  "M19 7h-9",
  ["circle", { cx: "17", cy: "17", r: "3" }],
  ["circle", { cx: "7", cy: "7", r: "3" }],
);
export const Sun = createIcon(
  "sun",
  ["circle", { cx: "12", cy: "12", r: "4" }],
  "M12 2v2",
  "M12 20v2",
  "m4.93 4.93 1.41 1.41",
  "m17.66 17.66 1.41 1.41",
  "M2 12h2",
  "M20 12h2",
  "m6.34 17.66-1.41 1.41",
  "m19.07 4.93-1.41 1.41",
);
export const Sunset = createIcon(
  "sunset",
  "M12 10V2",
  "m4.93 10.93 1.41 1.41",
  "M2 18h2",
  "M20 18h2",
  "m19.07 10.93-1.41 1.41",
  "M22 22H2",
  "m16 6-4 4-4-4",
  "M16 18a4 4 0 0 0-8 0",
);
export const Timer = createIcon(
  "timer",
  ["line", { x1: "10", x2: "14", y1: "2", y2: "2" }],
  ["line", { x1: "12", x2: "15", y1: "14", y2: "11" }],
  ["circle", { cx: "12", cy: "14", r: "8" }],
);
export const Volume2 = createIcon("volume-2", SPEAKER, "M16 9a5 5 0 0 1 0 6", "M19.364 18.364a9 9 0 0 0 0-12.728");
export const VolumeX = createIcon(
  "volume-x",
  SPEAKER,
  ["line", { x1: "22", x2: "16", y1: "9", y2: "15" }],
  ["line", { x1: "16", x2: "22", y1: "9", y2: "15" }],
);
export const X = createIcon("x", "M18 6 6 18", "m6 6 12 12");
