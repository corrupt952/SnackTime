import { beforeEach, describe, expect, it, vi } from "vitest";
import { type ExtensionSettings, Settings } from "./settings";
import { NotificationType } from "@/types/enums/NotificationType";
import { ColorScheme } from "@/lib/color-scheme";
import { mockedChrome } from "@/test/setup";
import { installStorage } from "@/test/storage";

const defaultSettings: ExtensionSettings = {
  language: "system",
  notificationType: NotificationType.Alarm,
  colorScheme: ColorScheme.Dark,
  alarmSound: "Simple",
  volume: 0.5,
  timerPosition: "top-right",
  presetTimers: [{ minutes: 1 }, { minutes: 3 }, { minutes: 5 }, { minutes: 10 }],
};

const otherSettings: ExtensionSettings = {
  language: "ja",
  notificationType: NotificationType.None,
  colorScheme: ColorScheme.Light,
  alarmSound: "Piano",
  volume: 0.8,
  timerPosition: "bottom-left",
  presetTimers: [{ minutes: 25 }, { minutes: 5 }, { minutes: 15 }, { minutes: 30 }],
};

describe("Settings", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  describe("get", () => {
    it("returns the default values when nothing is stored", async () => {
      installStorage();

      expect(await Settings.get()).toEqual(defaultSettings);
    });

    it("fills up missing settings with the default values", async () => {
      installStorage({ colorScheme: ColorScheme.Light, volume: 0 });

      expect(await Settings.get()).toEqual({ ...defaultSettings, colorScheme: ColorScheme.Light, volume: 0 });
    });

    it("returns every stored setting and nothing else", async () => {
      installStorage({ ...otherSettings, history: "[]" });

      expect(await Settings.get()).toEqual(otherSettings);
    });

    it.each([
      ["Simple", "Simple"],
      ["Piano", "Piano"],
      ["Vibraphone", "Vibraphone"],
      ["SteelDrums", "SteelDrums"],
      ["Unknown", "Simple"],
    ])("returns the stored sound %s as %s", async (alarmSound, expected) => {
      installStorage({ alarmSound });

      expect((await Settings.get()).alarmSound).toBe(expected);
    });

    it("returns the default values when the storage fails", async () => {
      mockedChrome.storage.sync.get.mockRejectedValue(new Error("Storage error"));

      expect(await Settings.get()).toEqual(defaultSettings);
      expect(console.warn).toHaveBeenCalled();
    });

    it.each([
      ["keeps the limits 1 and 999", [1, 999, 5, 10], [1, 999, 5, 10]],
      ["replaces values outside the limits", [0, -1, 1000, 10], [10, 5, 5, 5]],
      ["fills up missing timers", [], [5, 5, 5, 5]],
      ["drops the fifth timer", [1, 2, 3, 4, 6], [1, 2, 3, 4]],
    ])("%s of the preset timers", async (_, input, expected) => {
      installStorage({ presetTimers: input.map((minutes) => ({ minutes })) });

      expect((await Settings.get()).presetTimers).toEqual(expected.map((minutes) => ({ minutes })));
    });
  });

  describe("settings saved by versions up to 2026.04.2", () => {
    it("are still used", async () => {
      installStorage({ settings: otherSettings });

      expect(await Settings.get()).toEqual(otherSettings);
    });

    it("are corrected and filled up with the default values", async () => {
      installStorage({ settings: { volume: 5, alarmSound: "Removed" } });

      expect(await Settings.get()).toEqual({ ...defaultSettings, volume: 1 });
    });

    it("give way to newer changes", async () => {
      installStorage({ settings: otherSettings });

      await Settings.set({ volume: 0.1 });

      expect(await Settings.get()).toEqual({ ...otherSettings, volume: 0.1 });
    });

    it("may be empty", async () => {
      installStorage({ settings: null });

      expect(await Settings.get()).toEqual(defaultSettings);
    });
  });

  describe("set", () => {
    it("hands the change to the browser at once, before the page can be closed", () => {
      installStorage(otherSettings);

      Settings.set({ volume: 0.3 });

      expect(mockedChrome.storage.sync.set).toHaveBeenCalledExactlyOnceWith({ volume: 0.3 });
    });

    it("keeps every change when different settings are saved at once", async () => {
      installStorage(defaultSettings);

      await Promise.all([
        Settings.set({ volume: 0.8 }),
        Settings.set({ language: "ja" }),
        Settings.set({ timerPosition: "center" }),
      ]);

      expect(await Settings.get()).toEqual({
        ...defaultSettings,
        volume: 0.8,
        language: "ja",
        timerPosition: "center",
      });
    });

    it("saves every setting", async () => {
      installStorage();

      await Settings.set(otherSettings);

      expect(await Settings.get()).toEqual(otherSettings);
    });

    it.each([
      [-0.5, 0],
      [0, 0],
      [1, 1],
      [1.5, 1],
    ])("saves the volume %f as %f", async (volume, expected) => {
      const stored = installStorage();

      await Settings.set({ volume });

      expect(stored).toEqual({ volume: expected });
    });

    it("saves an unknown alarm sound as Simple", async () => {
      const stored = installStorage();

      await Settings.set({ alarmSound: "Unknown" as never });

      expect(stored).toEqual({ alarmSound: "Simple" });
    });

    it("does not throw when the storage fails, and saves the next change", async () => {
      const stored = installStorage();
      mockedChrome.storage.sync.set.mockRejectedValueOnce(new Error("Storage error"));

      await expect(Settings.set({ volume: 0.8 })).resolves.toBeUndefined();
      await Settings.set({ language: "ja" });

      expect(console.warn).toHaveBeenCalledTimes(1);
      expect(stored).toEqual({ language: "ja" });
    });
  });
});
