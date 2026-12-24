import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "preact/test-utils";
import Timer from "../../../entrypoints/content/Timer";
import { changeLanguage } from "@/i18n/config";
import { installDom, mount, type FakeElement } from "@/test/dom";

const source = { buffer: null as unknown, connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
const gainNode = { gain: { value: 0 }, connect: vi.fn() };
const audioContext = {
  destination: {},
  createGain: vi.fn(),
  createBufferSource: vi.fn(),
  resume: vi.fn(),
  decodeAudioData: vi.fn(),
  close: vi.fn(),
};
const fetchSound = vi.fn();
const close = vi.fn();
const audioBuffer = { duration: 1 };

let fakeDocument: ReturnType<typeof installDom>;
let container: FakeElement;
let unmount: () => Promise<void>;

const start = async (props: Partial<Parameters<typeof Timer>[0]> = {}) => {
  ({ container, unmount } = await mount(
    <Timer initialTime={10} soundEnabled alarmSound="Simple" volume={0.4} close={close} {...props} />,
  ));
};

const advance = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
  });

const display = () => container.find(".timer__display").textContent;
const hasControl = (icon: string) => container.findAll(`button .lucide-${icon}`).length > 0;
const control = (icon: string) => {
  const button = container.findAll("button").find((element) => element.findAll(`.lucide-${icon}`).length > 0);
  if (!button) throw new Error(`No control shows the ${icon} icon`);
  return button;
};

describe("Timer", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});

    fakeDocument = installDom();
    gainNode.gain.value = 0;
    source.buffer = null;
    audioContext.createGain.mockReturnValue(gainNode);
    audioContext.createBufferSource.mockReturnValue(source);
    audioContext.resume.mockResolvedValue(undefined);
    audioContext.decodeAudioData.mockResolvedValue(audioBuffer);
    fetchSound.mockResolvedValue({ arrayBuffer: async () => new ArrayBuffer(8) });

    vi.stubGlobal(
      "AudioContext",
      class {
        constructor() {
          return audioContext;
        }
      },
    );
    Object.assign(globalThis, { fetch: fetchSound });
    Object.assign(chrome, { runtime: { getURL: (path: string) => `chrome-extension://test/${path}` } });
    changeLanguage("en");
  });

  afterEach(async () => {
    await unmount();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("countdown", () => {
    it("starts by itself with the full duration", async () => {
      await start();

      expect(display()).toBe("00:10");
      expect(hasControl("pause")).toBe(true);
    });

    it("wakes up once per second", async () => {
      await start();

      for (const expected of ["00:09", "00:08", "00:07"]) {
        await act(async () => {
          await vi.advanceTimersToNextTimerAsync();
        });
        expect(display()).toBe(expected);
      }
    });

    it("keeps the part of a second that passed before each pause", async () => {
      await start();

      for (let i = 0; i < 4; i++) {
        await advance(490);
        await control("pause").click();
        await advance(5000);
        await control("play").click();
      }
      expect(display()).toBe("00:09");

      await advance(39);
      expect(display()).toBe("00:09");
      await advance(1);
      expect(display()).toBe("00:08");
    });

    it("changes only when a whole second has passed", async () => {
      await start();

      await advance(950);
      expect(display()).toBe("00:10");

      await advance(50);
      expect(display()).toBe("00:09");
    });

    it.each([
      [59, "00:59"],
      [60, "01:00"],
      [3599, "59:59"],
      [3600, "01:00:00"],
      [86400, "24:00:00"],
    ])("shows %i seconds as %s", async (initialTime, expected) => {
      await start({ initialTime });

      expect(display()).toBe(expected);
    });

    it("drops the hours when it falls below one hour", async () => {
      await start({ initialTime: 3600 });

      await advance(1000);

      expect(display()).toBe("59:59");
    });

    it("catches up when the browser has delayed the update", async () => {
      await start();

      vi.setSystemTime(Date.now() + 6300);
      await advance(1000);
      expect(display()).toBe("00:03");

      await advance(699);
      expect(display()).toBe("00:03");
      await advance(1);
      expect(display()).toBe("00:02");
    });
  });

  describe("pause and resume", () => {
    it("stops while paused", async () => {
      await start();
      await advance(3000);

      await control("pause").click();
      await advance(60_000);

      expect(display()).toBe("00:07");
      expect(hasControl("play")).toBe(true);
    });

    it("does not count the paused time after resuming", async () => {
      await start();
      await advance(3000);
      await control("pause").click();
      await advance(60_000);

      await control("play").click();
      expect(display()).toBe("00:07");

      await advance(1000);
      expect(display()).toBe("00:06");
    });

    it("keeps the fraction of a second that had passed before pausing", async () => {
      await start();
      await advance(1500);
      await control("pause").click();
      await advance(5000);
      await control("play").click();

      await advance(450);
      expect(display()).toBe("00:09");

      await advance(50);
      expect(display()).toBe("00:08");
    });

    it("stays accurate over repeated pauses", async () => {
      await start();

      for (let i = 0; i < 5; i++) {
        await advance(1000);
        await control("pause").click();
        await advance(3000);
        await control("play").click();
      }

      expect(display()).toBe("00:05");
    });
  });

  describe("reset", () => {
    it("restores the duration and stops while running", async () => {
      await start();
      await advance(4000);

      await control("rotate-cw").click();
      expect(display()).toBe("00:10");
      expect(hasControl("play")).toBe(true);

      await advance(5000);
      expect(display()).toBe("00:10");
    });

    it("restores the duration while paused", async () => {
      await start();
      await advance(4000);
      await control("pause").click();

      await control("rotate-cw").click();

      expect(display()).toBe("00:10");
    });

    it("counts from the full duration when started again", async () => {
      await start();
      await advance(4000);
      await control("rotate-cw").click();
      await advance(20_000);

      await control("play").click();
      await advance(1000);

      expect(display()).toBe("00:09");
    });

    it("forgets the time that passed before a pause", async () => {
      await start();
      await advance(3500);
      await control("pause").click();
      await control("rotate-cw").click();
      await control("play").click();

      await advance(999);
      expect(display()).toBe("00:10");
      await advance(1);
      expect(display()).toBe("00:09");
    });

    it("can run again after the time is up", async () => {
      await start({ initialTime: 2 });
      await advance(2000);

      await control("rotate-cw").click();
      expect(display()).toBe("00:02");

      await control("play").click();
      await advance(2000);

      expect(display()).toBe("Time's up!");
      expect(source.start).toHaveBeenCalledTimes(2);
    });
  });

  describe("completion", () => {
    it("shows the message exactly when the time is up", async () => {
      await start({ initialTime: 1 });

      await advance(950);
      expect(display()).toBe("00:01");

      await advance(50);
      expect(display()).toBe("Time's up!");
      expect(hasControl("play")).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    });

    it("shows the message when the update comes long after the end", async () => {
      await start();

      vi.setSystemTime(Date.now() + 3_600_000);
      await advance(1000);

      expect(display()).toBe("Time's up!");
    });

    it("starts over from the full duration when played again", async () => {
      await start({ initialTime: 2 });
      await advance(5000);

      await control("play").click();
      expect(display()).toBe("00:02");
      expect(source.stop).toHaveBeenCalledTimes(1);

      await advance(1950);
      expect(display()).toBe("00:01");
      expect(hasControl("pause")).toBe(true);
      expect(source.start).toHaveBeenCalledTimes(1);

      await advance(50);
      expect(display()).toBe("Time's up!");
      expect(source.start).toHaveBeenCalledTimes(2);
    });

    it("starts over from the full duration although it was paused before", async () => {
      await start({ initialTime: 3 });
      await advance(1500);
      await control("pause").click();
      await control("play").click();
      await advance(1500);
      expect(display()).toBe("Time's up!");

      await control("play").click();

      await advance(999);
      expect(display()).toBe("00:03");
      await advance(1);
      expect(display()).toBe("00:02");
    });

    it("shows the message in the selected language", async () => {
      changeLanguage("ja");
      await start({ initialTime: 1 });

      await advance(1000);

      expect(display()).toBe("時間です！");
    });
  });

  describe("alarm", () => {
    it.each(["Simple", "Piano", "Vibraphone", "SteelDrums"] as const)("loads the %s sound", async (alarmSound) => {
      await start({ alarmSound });

      expect(fetchSound).toHaveBeenCalledExactlyOnceWith(`chrome-extension://test/sounds/${alarmSound}.wav`);
    });

    it("plays once at the configured volume when the time is up", async () => {
      await start({ initialTime: 1 });
      expect(source.start).not.toHaveBeenCalled();

      await advance(5000);

      expect(source.start).toHaveBeenCalledTimes(1);
      expect(source.buffer).toBe(audioBuffer);
      expect(source.connect).toHaveBeenCalledWith(gainNode);
      expect(gainNode.connect).toHaveBeenCalledWith(audioContext.destination);
      expect(gainNode.gain.value).toBe(0.4);
    });

    it("stays silent when the sound is off from the start", async () => {
      await start({ initialTime: 1, soundEnabled: false });
      expect(hasControl("volume-x")).toBe(true);

      await advance(1000);

      expect(display()).toBe("Time's up!");
      expect(source.start).not.toHaveBeenCalled();
    });

    it("stays silent when muted while running", async () => {
      await start({ initialTime: 2 });
      await advance(1000);

      await control("volume-2").click();
      expect(hasControl("volume-x")).toBe(true);
      await advance(1000);

      expect(display()).toBe("Time's up!");
      expect(source.start).not.toHaveBeenCalled();
    });

    it.each(["volume-2", "rotate-cw"])("stops ringing when %s is clicked", async (icon) => {
      await start({ initialTime: 1 });
      await advance(1000);
      expect(source.stop).not.toHaveBeenCalled();

      await control(icon).click();

      expect(source.stop).toHaveBeenCalledTimes(1);
      expect(source.start).toHaveBeenCalledTimes(1);
    });

    it.each(["volume-2", "rotate-cw", "x", "play"])("stays silent when %s is clicked before loading", async (icon) => {
      let finishLoading = (_: unknown) => {};
      audioContext.decodeAudioData.mockReturnValue(new Promise((resolve) => (finishLoading = resolve)));
      await start({ initialTime: 1 });
      await advance(1000);
      expect(display()).toBe("Time's up!");

      await control(icon).click();
      finishLoading(audioBuffer);
      await advance(0);

      expect(source.start).not.toHaveBeenCalled();
    });

    it("rings once the sound is ready although the time is already up", async () => {
      let finishLoading = (_: unknown) => {};
      audioContext.decodeAudioData.mockReturnValue(new Promise((resolve) => (finishLoading = resolve)));
      await start({ initialTime: 1 });
      await advance(1000);
      expect(source.start).not.toHaveBeenCalled();

      finishLoading(audioBuffer);
      await advance(0);

      expect(fetchSound).toHaveBeenCalledTimes(1);
      expect(source.start).toHaveBeenCalledTimes(1);
    });

    it("plays when unmuted while running", async () => {
      await start({ initialTime: 2, soundEnabled: false });
      await advance(1000);

      await control("volume-x").click();
      await advance(1000);

      expect(source.start).toHaveBeenCalledTimes(1);
    });

    it("loads the sound again when the first attempt failed", async () => {
      fetchSound.mockRejectedValueOnce(new Error("offline"));
      await start({ initialTime: 1 });

      await advance(1000);

      expect(fetchSound).toHaveBeenCalledTimes(2);
      expect(source.start).toHaveBeenCalledTimes(1);
    });

    it.each([
      ["the sound cannot be loaded", () => fetchSound.mockRejectedValue(new Error("offline"))],
      ["the sound cannot be decoded", () => audioContext.decodeAudioData.mockRejectedValue(new Error("broken"))],
      ["the browser refuses to play", () => audioContext.resume.mockRejectedValue(new Error("blocked"))],
    ])("still finishes when %s", async (_, breakAudio) => {
      breakAudio();
      await start({ initialTime: 1 });

      await advance(1000);

      expect(display()).toBe("Time's up!");
      expect(source.start).not.toHaveBeenCalled();
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe("close", () => {
    it("calls close and stops the interval", async () => {
      await start();

      await control("x").click();

      expect(close).toHaveBeenCalledTimes(1);
      expect(vi.getTimerCount()).toBe(0);
      expect(source.stop).not.toHaveBeenCalled();
    });

    it("stops the alarm that is playing", async () => {
      await start({ initialTime: 1 });
      await advance(1000);

      await control("x").click();

      expect(source.stop).toHaveBeenCalledTimes(1);
      expect(close).toHaveBeenCalledTimes(1);
    });

    it("still closes when the alarm cannot be stopped", async () => {
      source.stop.mockImplementation(() => {
        throw new Error("already stopped");
      });
      await start({ initialTime: 1 });
      await advance(1000);

      await control("x").click();

      expect(close).toHaveBeenCalledTimes(1);
    });
  });

  describe("unmount", () => {
    it("stops the interval of a running timer", async () => {
      await start();
      expect(vi.getTimerCount()).toBe(1);

      await unmount();

      expect(vi.getTimerCount()).toBe(0);
    });

    it("closes the audio context", async () => {
      await start();
      expect(audioContext.close).not.toHaveBeenCalled();

      await unmount();

      expect(audioContext.close).toHaveBeenCalledTimes(1);
    });

    it("stops the alarm and the fullscreen listener", async () => {
      await start({ initialTime: 1 });
      expect(fakeDocument.listenerCount("fullscreenchange")).toBe(1);
      await advance(1000);

      await unmount();

      expect(source.stop).toHaveBeenCalledTimes(1);
      expect(fakeDocument.listenerCount("fullscreenchange")).toBe(0);
    });
  });

  describe("fullscreen", () => {
    beforeEach(async () => {
      await start();
      const card = container.find(".timer");
      card.requestFullscreen = vi.fn(async () => {
        fakeDocument.fullscreenElement = card;
      });
      fakeDocument.exitFullscreen = vi.fn(async () => {
        fakeDocument.fullscreenElement = null;
      });
    });

    it("enters and leaves with the button", async () => {
      await control("maximize").click();
      expect(container.findAll(".timer--fullscreen")).toHaveLength(1);

      await control("minimize").click();
      expect(fakeDocument.exitFullscreen).toHaveBeenCalledTimes(1);
      expect(container.findAll(".timer--fullscreen")).toHaveLength(0);
      expect(hasControl("maximize")).toBe(true);
    });

    it("follows the browser when fullscreen ends with the Escape key", async () => {
      await control("maximize").click();

      fakeDocument.fullscreenElement = null;
      await act(async () => fakeDocument.dispatch("fullscreenchange"));

      expect(container.findAll(".timer--fullscreen")).toHaveLength(0);
    });

    it("keeps counting while switching", async () => {
      await advance(1000);
      await control("maximize").click();
      await advance(1000);

      expect(display()).toBe("00:08");
    });
  });
});
