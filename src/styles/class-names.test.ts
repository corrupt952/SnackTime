import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ColorScheme } from "@/lib/color-scheme";

const themes = Object.values(ColorScheme).filter((scheme) => scheme !== ColorScheme.System);
const buttonClasses = ["primary", "outline", "ghost", "small", "icon"].map((name) => `button--${name}`);

const readStyles = (file: string): string => {
  const css = readFileSync(join("src/styles", file), "utf8");
  return css.replace(/@import "\.\/([\w.]+)";/g, (_, imported) => readStyles(imported));
};

const styledClasses = (file: string) =>
  new Set([...readStyles(file).matchAll(/\.([a-z][\w-]*)/g)].map(([, name]) => name!));

const usedClasses = (directory: string) =>
  readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"))
    .map((file) => readFileSync(join(directory, file), "utf8"))
    .flatMap((source) => [...source.matchAll(/(?:className=(?:\{[^}]*|"[^"]*")|Class = .*)/g)].map(([match]) => match))
    .flatMap((attribute) => [...attribute.matchAll(/["`]([^"`$]*)/g)].flatMap(([, text]) => text!.split(/\s+/)))
    .filter((name) => /^[a-z][\w-]*[a-z0-9]$/.test(name));

const shared = [...usedClasses("src/components"), ...buttonClasses, ...themes];

describe.each([
  ["options.css", ["entrypoints/options"]],
  ["popup.css", ["entrypoints/popup"]],
  ["timer.css", ["entrypoints/content"]],
])("%s", (file, directories) => {
  it("styles every class that is used", () => {
    const styled = styledClasses(file);
    const used = directories.flatMap(usedClasses);

    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((name) => !styled.has(name))).toEqual([]);
  });
});

describe("all styles", () => {
  const styled = new Set(["options.css", "popup.css"].flatMap((file) => [...styledClasses(file)]));

  it("cover the shared components and every theme", () => {
    expect(shared.filter((name) => !styled.has(name))).toEqual([]);
  });

  it("contain no unused class", () => {
    const used = new Set([...shared, ...usedClasses("entrypoints")]);

    expect([...styled].filter((name) => !used.has(name))).toEqual([]);
  });
});
