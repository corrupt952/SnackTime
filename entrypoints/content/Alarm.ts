import type { AlarmSound } from "@/domain/settings/models/settings";

export class Alarm {
  private readonly audioContext = new AudioContext();
  private readonly gainNode = this.audioContext.createGain();
  private audioBuffer: Promise<AudioBuffer> | null = null;
  private source: AudioBufferSourceNode | null = null;
  private request: symbol | null = null;

  constructor(
    private readonly sound: AlarmSound,
    volume: number,
  ) {
    this.gainNode.gain.value = volume;
    this.gainNode.connect(this.audioContext.destination);
    this.load().catch((error) => console.error("Error loading sound:", error));
  }

  private load(): Promise<AudioBuffer> {
    this.audioBuffer ??= this.fetchSound().catch((error) => {
      this.audioBuffer = null;
      throw error;
    });
    return this.audioBuffer;
  }

  private async fetchSound(): Promise<AudioBuffer> {
    const response = await fetch(chrome.runtime.getURL(`sounds/${this.sound}.wav`));
    return this.audioContext.decodeAudioData(await response.arrayBuffer());
  }

  async play(): Promise<void> {
    this.stop();
    const request = Symbol();
    this.request = request;
    try {
      const audioBuffer = await this.load();
      await this.audioContext.resume();
      if (this.request !== request) return;

      this.source = this.audioContext.createBufferSource();
      this.source.buffer = audioBuffer;
      this.source.connect(this.gainNode);
      this.source.start();
    } catch (error) {
      console.error("Error playing alarm:", error);
    }
  }

  stop(): void {
    this.request = null;
    try {
      this.source?.stop();
    } catch (error) {
      console.error("Error stopping sound:", error);
    }
    this.source = null;
  }

  dispose(): void {
    this.stop();
    this.audioContext.close();
  }
}
