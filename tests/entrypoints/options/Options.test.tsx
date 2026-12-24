import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Options from "../../../entrypoints/options/Options";
import { t } from "@/i18n/config";
import { FakeElement, installDom, mount, run } from "@/test/dom";
import { mockedChrome } from "@/test/setup";
import { installStorage } from "@/test/storage";

let container: FakeElement;
let unmount: () => Promise<void>;
let fakeDocument: ReturnType<typeof installDom>;
let stored: Record<string, unknown>;

const defaults = {
  language: "en",
  notificationType: "alarm",
  colorScheme: "dark",
  alarmSound: "Simple",
  volume: 0.5,
  timerPosition: "top-right",
  presetTimers: [{ minutes: 1 }, { minutes: 3 }, { minutes: 5 }, { minutes: 10 }],
};

const open = async (settings: Record<string, unknown> = {}) => {
  stored = installStorage({ ...defaults, ...settings });
  ({ container, unmount } = await mount(<Options />));
};

const choose = (selector: string) => container.find(selector).change();
const presetInputs = () => container.findAll(".presets__input");
const presetValues = () => presetInputs().map((input) => Number(input.value));
const minutes = (...values: number[]) => values.map((value) => ({ minutes: value }));
const theme = (scheme: string) =>
  container.findAll(".theme").find((card) => card.getAttribute("data-theme") === scheme)!;

describe("Options", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fakeDocument = installDom();
    Object.assign(chrome, { runtime: { getManifest: () => ({ version_name: "2099.01.2" }) } });
  });

  afterEach(async () => {
    await unmount();
    vi.restoreAllMocks();
  });

  it("shows the stored settings without changing them", async () => {
    const settings = {
      language: "ja",
      notificationType: "alarm",
      colorScheme: "mint",
      alarmSound: "Piano",
      volume: 0.8,
      timerPosition: "bottom-left",
      presetTimers: minutes(7, 14, 21, 28),
    };
    await open(settings);

    expect(container.find("#language-ja").checked).toBe(true);
    expect(container.find("#general h2").textContent).toBe("一般設定");
    expect(container.find("#notification-type-alarm").checked).toBe(true);
    expect(theme("mint").getAttribute("data-selected")).toBe("true");
    expect(container.find("#alarm-sound-Piano").checked).toBe(true);
    expect(container.find("output").textContent).toBe("80%");
    expect(container.find("#position-bottom-left").getAttribute("aria-pressed")).toBe("true");
    expect(presetValues()).toEqual([7, 14, 21, 28]);
    expect(mockedChrome.storage.sync.set).not.toHaveBeenCalled();
  });

  it("groups the choices so that only one of each can be selected", async () => {
    await open();

    expect(
      container
        .findAll(".choices")
        .filter((group) => group.getAttribute("role") === "radiogroup")
        .map((group) => ({
          label: group.getAttribute("aria-label"),
          names: [...new Set(group.findAll("input").map((input) => input.getAttribute("name")))],
        })),
    ).toEqual([
      { label: "Language", names: ["language"] },
      { label: "Notification Type", names: ["notification-type"] },
      { label: "Alarm Sound", names: ["alarm-sound"] },
    ]);
  });

  it("explains the system language and names the others in their own language", async () => {
    await open();

    const notes = container.findAll("#general .choices--3 .note").map((note) => note.textContent);
    expect(notes).toEqual([t("language.systemDescription"), "English", "日本語"]);
  });

  it.each([
    [{ version: "2099.1.2", version_name: "2099.01.2" }, "Version 2099.01.2"],
    [{ version: "2099.12.1" }, "Version 2099.12.1"],
  ])("shows the version of the manifest %j", async (manifest, expected) => {
    Object.assign(chrome, { runtime: { getManifest: () => manifest } });
    await open();

    expect(container.find(".about__app .text").textContent).toBe(expected);
  });

  it("links every section in the sidebar", async () => {
    await open();

    const links = container.findAll("nav a").map((link) => link.getAttribute("href"));
    expect(links).toEqual(["#general", "#appearance", "#notification", "#about"]);
    links.forEach((link) => expect(container.findAll(`section${link}`)).toHaveLength(1));
  });

  it("links the author, the source code, the support page and the feedback pages", async () => {
    await open();

    const links = container.findAll("#about a");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["K@zuki.", "https://zuki.dev"],
      ["Source Code", "https://github.com/corrupt952/SnackTime"],
      ["Support", "https://ko-fi.com/corrupt952"],
      ["GitHub Issues", "https://github.com/corrupt952/SnackTime/issues"],
      ["X (@corrupt952)", "https://x.com/corrupt952"],
    ]);
    links.forEach((link) => {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    });
  });

  it("does not overwrite the stored settings when they cannot be loaded", async () => {
    stored = installStorage({ ...defaults, language: "ja" });
    mockedChrome.storage.sync.get.mockRejectedValue(new Error("Storage error"));
    vi.spyOn(console, "warn").mockImplementation(() => {});

    ({ container, unmount } = await mount(<Options />));

    expect(presetValues()).toEqual([1, 3, 5, 10]);
    expect(mockedChrome.storage.sync.set).not.toHaveBeenCalled();
  });

  it("saves in the same tick as the click, before the page can be closed", async () => {
    await open();

    container.find("#position-center").dispatch("click");

    expect(stored).toEqual({ ...defaults, timerPosition: "center" });
  });

  it("keeps every change when several settings are changed in a row", async () => {
    await open();

    await run(() => {
      container.find("#position-center").dispatch("click");
      theme("rose").dispatch("click");
      container.find("#alarm-sound-Vibraphone").dispatch("change");
    });

    expect(container.find("#position-center").getAttribute("aria-pressed")).toBe("true");
    expect(container.find("#alarm-sound-Vibraphone").checked).toBe(true);
    expect(stored).toEqual({
      ...defaults,
      timerPosition: "center",
      colorScheme: "rose",
      alarmSound: "Vibraphone",
    });
  });

  it("switches the language at once and saves it", async () => {
    await open();
    expect(container.find("#general h2").textContent).toBe("General Settings");

    await choose("#language-ja");

    expect(container.find("#general h2").textContent).toBe("一般設定");
    expect(container.find(".presets .text").textContent).toBe("プリセット 1");
    expect(stored).toMatchObject({ language: "ja" });
  });

  it.each(["top-left", "top-right", "bottom-left", "bottom-right", "center"])(
    "selects only the position %s",
    async (position) => {
      await open({ timerPosition: position === "center" ? "top-left" : "center" });

      await container.find(`#position-${position}`).click();

      const pressed = container
        .findAll(".position__option")
        .filter((option) => option.getAttribute("aria-pressed") === "true");
      expect(pressed.map((option) => option.id)).toEqual([`position-${position}`]);
      expect(stored).toMatchObject({ timerPosition: position });
    },
  );

  describe("theme", () => {
    it("applies and saves the selected theme", async () => {
      await open();

      await theme("rose").click();

      expect(fakeDocument.documentElement.className).toBe("rose");
      expect(container.findAll(".preview .rose")).toHaveLength(1);
      expect(container.findAll(".theme .selected-dot")).toHaveLength(1);
      expect(stored).toMatchObject({ colorScheme: "rose" });
    });

    it("shows one category at a time", async () => {
      await open();
      const schemes = () => container.findAll(".theme").map((card) => card.getAttribute("data-theme"));
      expect(schemes()).toEqual(["system", "light", "dark", "lemon", "mint", "rose", "lavender"]);

      await container.button("Seijaku").click();
      expect(schemes()).toEqual(["nightsky", "deepsea", "twilight", "ink", "sepia", "eveningrain"]);
      expect(container.button("Seijaku").getAttribute("aria-pressed")).toBe("true");
      expect(container.button("Basic").getAttribute("aria-pressed")).toBe("false");
      expect(stored).toEqual(defaults);
    });

    it("shows the system theme with the colors of the OS", async () => {
      window.matchMedia = vi.fn().mockReturnValue({ matches: true });
      await open({ colorScheme: "system" });

      expect(fakeDocument.documentElement.className).toBe("dark");
      expect(theme("system").findAll(".dark")).toHaveLength(1);
    });
  });

  describe("notification", () => {
    const soundControls = () => [
      container.button("Preview"),
      container.find(".volume input"),
      ...["Simple", "Piano", "Vibraphone", "SteelDrums"].map((sound) => container.find(`#alarm-sound-${sound}`)),
    ];

    it("disables every sound control while notifications are off", async () => {
      await open();
      expect(soundControls().every((control) => !control.disabled)).toBe(true);

      await choose("#notification-type-none");
      expect(soundControls().every((control) => control.disabled)).toBe(true);
      expect(container.findAll(".field--disabled")).toHaveLength(2);
      expect(stored).toMatchObject({ notificationType: "none", alarmSound: "Simple", volume: 0.5 });

      await choose("#notification-type-alarm");
      expect(soundControls().every((control) => !control.disabled)).toBe(true);
      expect(container.findAll(".field--disabled")).toHaveLength(0);
    });

    it("previews the selected sound at the current volume", async () => {
      const source = { buffer: null, connect: vi.fn(), start: vi.fn() };
      const gainNode = { gain: { value: 1 }, connect: vi.fn() };
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => ({ arrayBuffer: async () => new ArrayBuffer(8) })),
      );
      Object.assign(chrome.runtime, { getURL: (path: string) => `chrome-extension://test/${path}` });
      vi.stubGlobal(
        "AudioContext",
        class {
          createGain = () => gainNode;
          createBufferSource = () => source;
          decodeAudioData = async () => ({});
          resume = async () => {};
          close = async () => {};
        },
      );
      await open({ alarmSound: "Piano", volume: 0.8 });

      await container.button("Preview").click();
      expect(fetch).toHaveBeenLastCalledWith("chrome-extension://test/sounds/Piano.wav");
      expect(source.start).toHaveBeenCalledTimes(1);
      expect(gainNode.gain.value).toBe(0.8);

      await choose("#alarm-sound-SteelDrums");
      await container.find(".volume input").input("30");
      await container.find(".volume input").change();
      await container.button("Preview").click();
      expect(fetch).toHaveBeenLastCalledWith("chrome-extension://test/sounds/SteelDrums.wav");
      expect(source.start).toHaveBeenCalledTimes(2);
      expect(gainNode.gain.value).toBe(0.3);
      vi.unstubAllGlobals();
    });

    it("shows the volume while the slider moves and saves it once on release", async () => {
      await open();
      const slider = container.find(".volume input");
      const pageRenders = vi.spyOn(chrome.runtime, "getManifest");

      for (let position = 0; position <= 100; position++) {
        await slider.input(String(position));
        expect(container.find("output").textContent).toBe(`${position}%`);
      }
      expect(mockedChrome.storage.sync.set).not.toHaveBeenCalled();
      expect(pageRenders).not.toHaveBeenCalled();

      await slider.change();
      expect(mockedChrome.storage.sync.set).toHaveBeenCalledExactlyOnceWith({ volume: 1 });
    });
  });

  describe("presets", () => {
    const dots = () => container.findAll(".preset-editor .selected-dot").map((dot) => dot.parentNode!.textContent);

    it.each([
      ["1", 1],
      ["999", 999],
      ["0", 1],
      ["007", 7],
    ])("accepts %s as %i", async (value, expected) => {
      await open({ presetTimers: minutes(20, 3, 5, 10) });

      await presetInputs()[0]!.input(value);
      expect(presetValues()).toEqual([expected, 3, 5, 10]);

      await presetInputs()[0]!.change();
      expect(presetValues()).toEqual([expected, 3, 5, 10]);
      expect(stored).toMatchObject({ presetTimers: minutes(expected, 3, 5, 10) });
    });

    it("uses number inputs from 0 to 999", async () => {
      await open();

      for (const input of presetInputs()) {
        expect(["type", "min", "max"].map((name) => input.getAttribute(name))).toEqual(["number", "0", "999"]);
      }
    });

    it("saves once when the arrow key is held down", async () => {
      await open();
      const input = presetInputs()[0]!;

      for (let value = 2; value <= 200; value++) {
        input.dispatch("keydown");
        await input.input(String(value));
        await input.change();
      }
      expect(presetValues()).toEqual([200, 3, 5, 10]);
      expect(mockedChrome.storage.sync.set).not.toHaveBeenCalled();

      await run(() => input.dispatch("keyup"));
      expect(mockedChrome.storage.sync.set).toHaveBeenCalledExactlyOnceWith({ presetTimers: minutes(200, 3, 5, 10) });
    });

    it("keeps the changes of several inputs", async () => {
      await open();

      for (const [index, value] of ["11", "12", "13", "14"].entries()) {
        await presetInputs()[index]!.input(value);
        await run(() => presetInputs()[index]!.dispatch("blur"));
      }

      expect(stored).toMatchObject({ presetTimers: minutes(11, 12, 13, 14) });
    });

    it.each(["", "-1", "1000", "abc"])("puts the last value back for %j", async (value) => {
      await open({ presetTimers: minutes(20, 3, 5, 10) });

      await presetInputs()[0]!.input(value);
      await presetInputs()[0]!.change();

      expect(presetValues()).toEqual([20, 3, 5, 10]);
      expect(mockedChrome.storage.sync.set).not.toHaveBeenCalled();
    });

    it("puts the latest value back after a valid change", async () => {
      await open();

      await presetInputs()[3]!.input("42");
      await presetInputs()[3]!.input("4200");

      expect(presetValues()).toEqual([1, 3, 5, 42]);
    });

    it.each([
      ["Breaks", [1, 3, 5, 10]],
      ["Pomodoro", [25, 5, 15, 30]],
      ["Study", [45, 10, 60, 90]],
      ["Meditation", [2, 5, 10, 20]],
      ["Meetings", [15, 30, 45, 60]],
    ])("applies the template %s", async (name, expected) => {
      await open({ presetTimers: minutes(7, 7, 7, 7) });
      expect(dots()).toEqual(["CustomUser defined"]);

      await container
        .findAll("button.choice")
        .find((button) => button.textContent.startsWith(name))!
        .click();

      expect(presetValues()).toEqual(expected);
      expect(dots()).toHaveLength(1);
      expect(dots()[0]).toContain(name);
      expect(stored).toMatchObject({ presetTimers: minutes(...expected) });
    });

    it("returns to the defaults", async () => {
      await open({ presetTimers: minutes(7, 7, 7, 7) });

      await container.button("Reset to Defaults").click();

      expect(presetValues()).toEqual([1, 3, 5, 10]);
      expect(stored).toMatchObject({ presetTimers: minutes(1, 3, 5, 10) });
    });
  });
});
