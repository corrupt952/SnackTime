import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ColorScheme } from "@/lib/color-scheme";

type Color = [hue: number, saturation: number, lightness: number];

const css = readFileSync("src/styles/base.css", "utf8");

const readTheme = (name: string): Record<string, Color> => {
  const block = css.match(new RegExp(`\\.${name} \\{([^}]*)\\}`))![1]!;
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+): ([\d.]+) ([\d.]+)% ([\d.]+)%;/g)].map(([, key, h, s, l]) => [
      key,
      [Number(h), Number(s) / 100, Number(l) / 100],
    ]),
  );
};

const luminance = ([hue, saturation, lightness]: Color) => {
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    const value = lightness - saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
};

const contrast = (a: Color, b: Color) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light! + 0.05) / (dark! + 0.05);
};

describe.each(Object.values(ColorScheme).filter((scheme) => scheme !== ColorScheme.System))("%s theme", (name) => {
  const theme = readTheme(name);

  it.each(["card", "background"])("keeps text readable on the %s color", (surface) => {
    expect(contrast(theme.foreground!, theme[surface]!)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["card", "background"])("keeps highlighted icons and marks visible on the %s color", (surface) => {
    expect(contrast(theme.highlight ?? theme.primary!, theme[surface]!)).toBeGreaterThanOrEqual(3);
  });
});
