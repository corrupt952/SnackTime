import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Popup from "../../../entrypoints/popup/Popup";
import { timerService } from "../../../entrypoints/popup/services/timer";
import { Duration } from "@/domain/timer/value/duration";
import { FakeElement, installDom, mount } from "@/test/dom";
import { installStorage } from "@/test/storage";

let container: FakeElement;
let unmount: () => Promise<void>;
let fakeDocument: ReturnType<typeof installDom>;
const openOptionsPage = vi.fn();

const open = async (settings: Record<string, unknown> = {}, histories: number[] = []) => {
  installStorage({
    settings: { language: "en", ...settings },
    history: JSON.stringify(histories.map((value) => ({ duration: { value }, createdAt: "2026-01-01T00:00:00.000Z" }))),
  });
  ({ container, unmount } = await mount(<Popup />));
};

const column = (index: number) =>
  container
    .findAll(".popup__list")
    [index]!.findAll("button")
    .map((button) => button.textContent);
const modals = () => container.findAll(".modal");

describe("Popup", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fakeDocument = installDom();
    Object.assign(chrome, { runtime: { openOptionsPage } });
    vi.spyOn(timerService, "start").mockResolvedValue();
  });

  afterEach(async () => {
    await unmount();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("lists the presets and the history", async () => {
    await open({ presetTimers: [1, 25, 60, 999].map((minutes) => ({ minutes })) }, [90, 3661]);

    expect(column(0)).toEqual(["01:00", "25:00", "01:00:00", "16:39:00", "⚡Custom"]);
    expect(column(1)).toEqual(["01:30", "01:01:01"]);
  });

  it("shows the default presets and no history when nothing is stored", async () => {
    installStorage();
    ({ container, unmount } = await mount(<Popup />));

    expect(column(0).slice(0, 4)).toEqual(["01:00", "03:00", "05:00", "10:00"]);
    expect(column(1)).toEqual([]);
  });

  it("uses the stored language and theme", async () => {
    await open({ language: "ja", colorScheme: "mint" });

    expect(container.findAll(".popup__heading").map((heading) => heading.textContent)).toEqual(["プリセット", "履歴"]);
    expect(fakeDocument.documentElement.className).toBe("mint");
  });

  it("starts the chosen preset or history item", async () => {
    await open({}, [90]);

    await container.button("03:00").click();
    expect(timerService.start).toHaveBeenLastCalledWith(new Duration(180));

    await container.button("01:30").click();
    expect(timerService.start).toHaveBeenLastCalledWith(new Duration(90));
  });

  it("opens the options page", async () => {
    await open();

    await container.find(".popup__settings").click();

    expect(openOptionsPage).toHaveBeenCalledTimes(1);
  });

  describe("custom duration", () => {
    beforeEach(async () => {
      await open();
      await container.button("⚡Custom").click();
    });

    it("accepts seconds", () => {
      const input = container.find(".modal input");

      expect(input.getAttribute("type")).toBe("time");
      expect(Number(input.getAttribute("step"))).toBe(1);
    });

    it("starts with five minutes", async () => {
      expect(container.find(".modal input").value).toBe("00:05:00");

      await container.button("Set").click();

      expect(timerService.start).toHaveBeenCalledExactlyOnceWith(new Duration(300));
      expect(modals()).toHaveLength(0);
    });

    it.each([
      ["00:00:01", 1],
      ["00:30", 1800],
      ["23:59:59", 86399],
    ])("starts a timer for %s", async (time, seconds) => {
      await container.find(".modal input").input(time);
      await container.button("Set").click();

      expect(timerService.start).toHaveBeenCalledExactlyOnceWith(new Duration(seconds));
    });

    it.each(["", "00:00", "00:00:00"])("cannot be set to %j", async (time) => {
      await container.find(".modal input").input(time);

      expect(container.button("Set").disabled).toBe(true);
    });

    it("can be set again after the input was empty", async () => {
      await container.find(".modal input").input("");
      await container.find(".modal input").input("00:00:10");

      expect(container.button("Set").disabled).toBe(false);
    });

    it("closes without starting a timer", async () => {
      await container.button("Cancel").click();
      expect(modals()).toHaveLength(0);

      await container.button("⚡Custom").click();
      await container.find(".modal__header button").click();
      expect(modals()).toHaveLength(0);
      expect(timerService.start).not.toHaveBeenCalled();
    });

    it("forgets the input after it was closed", async () => {
      await container.find(".modal input").input("01:00:00");
      await container.button("Cancel").click();
      await container.button("⚡Custom").click();

      expect(container.find(".modal input").value).toBe("00:05:00");
    });
  });

  describe("end time", () => {
    const openAt = async (now: string) => {
      vi.useFakeTimers({ now: new Date(now), toFake: ["Date"] });
      await open();
      await container.button("Set end time").click();
    };

    it.each([
      ["2026-01-01T10:00:00", "10:30"],
      ["2026-01-01T23:45:00", "00:15"],
      ["2026-01-01T08:35:00", "09:05"],
    ])("suggests 30 minutes after %s", async (now, expected) => {
      await openAt(now);

      expect(container.find(".modal input").value).toBe(expected);
    });

    it("accepts whole minutes only", async () => {
      await openAt("2026-01-01T10:00:00");
      const input = container.find(".modal input");

      expect(input.getAttribute("type")).toBe("time");
      expect(Number(input.getAttribute("step"))).toBe(60);
    });

    it("starts a timer until the entered time", async () => {
      await openAt("2026-01-01T10:00:00");

      await container.find(".modal input").input("14:30");
      await container.button("Set").click();

      expect(timerService.start).toHaveBeenCalledExactlyOnceWith(null, "14:30");
      expect(modals()).toHaveLength(0);
    });

    it("cannot be set while the input is empty", async () => {
      await openAt("2026-01-01T10:00:00");

      await container.find(".modal input").input("");

      expect(container.button("Set").disabled).toBe(true);
    });

    it("closes without starting a timer", async () => {
      await openAt("2026-01-01T10:00:00");

      await container.button("Cancel").click();

      expect(modals()).toHaveLength(0);
      expect(timerService.start).not.toHaveBeenCalled();
    });
  });
});
