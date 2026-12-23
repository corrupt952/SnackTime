import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayback } from "./use-audio-playback";
import type { AlarmSound } from "@/domain/settings/models/settings";
import { installDom, mount, run } from "@/test/dom";

const newContext = vi.fn();
const gainNode = { gain: { value: 1 }, connect: vi.fn() };
const audioContext = {
  destination: {},
  createGain: vi.fn(),
  createBufferSource: vi.fn(),
  decodeAudioData: vi.fn(),
  resume: vi.fn(),
  close: vi.fn(),
};
const fetchSound = vi.fn();
let played: { buffer: unknown; connect: ReturnType<typeof vi.fn>; start: ReturnType<typeof vi.fn> }[];

const Player = ({ sound, volume }: { sound: AlarmSound; volume: number }) => {
  const { playSound } = useAudioPlayback(sound, volume);
  return <button onClick={playSound}>Play</button>;
};

const open = async (sound: AlarmSound, volume = 0.5) => {
  const { container, update, unmount } = await mount(<Player sound={sound} volume={volume} />);
  return {
    play: () => container.button("Play").click(),
    select: (sound: AlarmSound, volume = 0.5) => update(<Player sound={sound} volume={volume} />),
    unmount,
  };
};

const respondWith = (url: string) => ({ arrayBuffer: async () => `data of ${url}` });
const urlOf = (sound: AlarmSound) => `chrome-extension://test/sounds/${sound}.wav`;
const bufferOf = (sound: AlarmSound) => `decoded data of ${urlOf(sound)}`;

describe("useAudioPlayback", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    installDom();
    played = [];
    gainNode.gain.value = 1;
    audioContext.createGain.mockReturnValue(gainNode);
    audioContext.createBufferSource.mockImplementation(() => {
      const source: (typeof played)[number] = { buffer: null, connect: vi.fn(), start: vi.fn() };
      source.start.mockImplementation(() => played.push(source));
      return source;
    });
    audioContext.decodeAudioData.mockImplementation(async (data) => `decoded ${data}`);
    audioContext.resume.mockResolvedValue(undefined);
    fetchSound.mockImplementation(async (url) => respondWith(url));
    vi.stubGlobal("fetch", fetchSound);
    vi.stubGlobal(
      "AudioContext",
      class {
        constructor() {
          newContext();
          return audioContext;
        }
      },
    );
    Object.assign(chrome, { runtime: { getURL: (path: string) => `chrome-extension://test/${path}` } });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("loads nothing before the first play", async () => {
    await open("Simple");

    expect(newContext).not.toHaveBeenCalled();
    expect(fetchSound).not.toHaveBeenCalled();
  });

  it.each(["Simple", "Piano", "Vibraphone", "SteelDrums"] as const)("plays %s through the gain node", async (sound) => {
    const { play } = await open(sound);

    await play();

    expect(fetchSound).toHaveBeenCalledExactlyOnceWith(urlOf(sound));
    expect(played.map((source) => source.buffer)).toEqual([bufferOf(sound)]);
    expect(played[0]!.connect).toHaveBeenCalledExactlyOnceWith(gainNode);
    expect(gainNode.connect).toHaveBeenCalledExactlyOnceWith(audioContext.destination);
    expect(audioContext.resume).toHaveBeenCalledTimes(1);
  });

  it.each([0, 0.7, 1])("plays at the volume %f", async (volume) => {
    const { play } = await open("Simple", volume);

    await play();

    expect(gainNode.gain.value).toBe(volume);
  });

  it("loads each sound once and shares one audio context", async () => {
    const { play, select } = await open("Simple");

    await play();
    await play();
    await select("Piano", 0.2);
    await play();
    await select("Simple");
    await play();

    expect(fetchSound.mock.calls).toEqual([[urlOf("Simple")], [urlOf("Piano")]]);
    expect(played.map((source) => source.buffer)).toEqual([
      bufferOf("Simple"),
      bufferOf("Simple"),
      bufferOf("Piano"),
      bufferOf("Simple"),
    ]);
    expect(newContext).toHaveBeenCalledTimes(1);
  });

  it("plays the selected sound although the previous one finishes loading later", async () => {
    let finishLoading!: () => void;
    fetchSound.mockImplementationOnce(
      (url) => new Promise((resolve) => (finishLoading = () => resolve(respondWith(url)))),
    );
    const { play, select } = await open("Simple");
    await play();
    await select("Piano");
    await run(finishLoading);
    played = [];

    await play();

    expect(played.map((source) => source.buffer)).toEqual([bufferOf("Piano")]);
  });

  it.each([
    ["the file cannot be loaded", () => fetchSound.mockRejectedValueOnce(new Error("offline"))],
    ["the file cannot be decoded", () => audioContext.decodeAudioData.mockRejectedValueOnce(new Error("broken"))],
    ["the browser refuses to play", () => audioContext.resume.mockRejectedValueOnce(new Error("blocked"))],
  ])("reports that %s and plays at the next attempt", async (_, breakAudio) => {
    breakAudio();
    const { play } = await open("Simple");

    await play();
    expect(console.error).toHaveBeenCalledExactlyOnceWith("Error playing sound:", expect.any(Error));
    expect(played).toHaveLength(0);

    await play();
    expect(played.map((source) => source.buffer)).toEqual([bufferOf("Simple")]);
  });

  it("closes the audio context on unmount", async () => {
    const { play, unmount } = await open("Simple");
    await play();
    expect(audioContext.close).not.toHaveBeenCalled();

    await unmount();

    expect(audioContext.close).toHaveBeenCalledTimes(1);
  });

  it("can be unmounted without having played", async () => {
    const { unmount } = await open("Simple");

    await unmount();

    expect(audioContext.close).not.toHaveBeenCalled();
  });
});
