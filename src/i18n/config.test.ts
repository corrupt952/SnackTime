import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installDom, mount } from "@/test/dom";
import { act } from "preact/test-utils";
import { h } from "preact";
import { changeLanguage, resolveLanguage, supportedLanguages, t, useTranslation, type TranslationKey } from "./config";
import { en, ja } from "./locales";

const originalChrome = globalThis.chrome;
const getUILanguage = vi.fn();

const flatten = (node: object, prefix = ""): [string, string][] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string" ? [[prefix + key, value]] : flatten(value, `${prefix}${key}.`),
  );

describe("i18n/config", () => {
  beforeEach(() => {
    getUILanguage.mockReset();
    vi.stubGlobal("chrome", { i18n: { getUILanguage } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    globalThis.chrome = originalChrome;
  });

  it("offers the system language, English and Japanese", () => {
    expect(supportedLanguages).toEqual([
      { code: "system", nativeName: "System" },
      { code: "en", nativeName: "English" },
      { code: "ja", nativeName: "日本語" },
    ]);
  });

  describe("resolveLanguage", () => {
    it.each(["en", "ja"] as const)("returns %s as it is", (language) => {
      getUILanguage.mockReturnValue(language === "en" ? "ja" : "en");

      expect(resolveLanguage(language)).toBe(language);
    });

    it.each([
      ["ja", "ja"],
      ["ja-JP", "ja"],
      ["en", "en"],
      ["en-US", "en"],
      ["fr", "en"],
      ["", "en"],
    ])("resolves the browser language %j to %s", (browserLanguage, expected) => {
      getUILanguage.mockReturnValue(browserLanguage);

      expect(resolveLanguage("system")).toBe(expected);
    });

    it.each([
      ["ja-JP", "ja"],
      ["de-DE", "en"],
      [undefined, "en"],
    ])("uses navigator.language %j when chrome.i18n is missing", (language, expected) => {
      vi.stubGlobal("chrome", undefined);
      vi.stubGlobal("navigator", { language });

      expect(resolveLanguage("system")).toBe(expected);
    });
  });

  describe("t", () => {
    it.each([
      ["en", en],
      ["ja", ja],
    ] as const)("returns every text in %s", (language, dictionary) => {
      changeLanguage(language);

      flatten(dictionary).forEach(([key, text]) => {
        expect(t(key as TranslationKey)).toBe(text);
      });
    });

    it("has the same keys in both languages", () => {
      const keys = (dictionary: object) => flatten(dictionary).map(([key]) => key);

      expect(keys(ja)).toEqual(keys(en));
    });

    it("follows the browser when the system language is selected", () => {
      getUILanguage.mockReturnValue("ja");

      changeLanguage("system");

      expect(t("common.cancel")).toBe("キャンセル");
    });

    it("fills in the parameters", () => {
      changeLanguage("en");
      expect(t("presetEditor.preset", { number: 1 })).toBe("Preset 1");
      expect(t("presetEditor.preset", { number: 0 })).toBe("Preset 0");

      changeLanguage("ja");
      expect(t("presetEditor.preset", { number: 4 })).toBe("プリセット 4");
    });

    it("leaves the placeholder when a parameter is missing", () => {
      changeLanguage("en");

      expect(t("presetEditor.preset")).toBe("Preset {{number}}");
    });
  });

  it("starts with the browser language", async () => {
    getUILanguage.mockReturnValue("ja-JP");
    vi.resetModules();

    const fresh = await import("./config");

    expect(fresh.t("common.set")).toBe("設定");
  });

  describe("useTranslation", () => {
    const Label = () => h("p", null, useTranslation().t("common.cancel"));

    beforeEach(() => {
      installDom();
      changeLanguage("en");
    });

    it("renders again when the language changes", async () => {
      const { container, unmount } = await mount(h("div", null, h(Label, null), h(Label, null)));
      expect(container.textContent).toBe("CancelCancel");

      await act(async () => changeLanguage("ja"));
      expect(container.textContent).toBe("キャンセルキャンセル");

      await act(async () => changeLanguage("en"));
      expect(container.textContent).toBe("CancelCancel");
      await unmount();
    });

    it("stops listening after it is removed", async () => {
      const add = vi.spyOn(Set.prototype, "add");
      const { container, unmount } = await mount(h(Label, null));
      const index = add.mock.calls.findIndex(([value]) => typeof value === "function");
      const listeners = add.mock.contexts[index] as Set<unknown>;
      add.mockRestore();
      expect(listeners.size).toBe(1);

      await unmount();
      await act(async () => changeLanguage("ja"));

      expect(listeners.size).toBe(0);
      expect(container.textContent).toBe("");
    });
  });
});
