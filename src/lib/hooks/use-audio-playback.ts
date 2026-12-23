import { useRef, useCallback, useEffect } from "preact/hooks";
import type { AlarmSound } from "@/domain/settings/models/settings";

export function useAudioPlayback(alarmSound: AlarmSound, volume: number) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const audioBuffersRef = useRef(new Map<AlarmSound, AudioBuffer>());

  const playSound = useCallback(async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.connect(audioContextRef.current.destination);
      }
      const audioContext = audioContextRef.current;
      const gainNode = gainNodeRef.current!;

      let audioBuffer = audioBuffersRef.current.get(alarmSound);
      if (!audioBuffer) {
        const response = await fetch(chrome.runtime.getURL(`sounds/${alarmSound}.wav`));
        audioBuffer = await audioContext.decodeAudioData(await response.arrayBuffer());
        audioBuffersRef.current.set(alarmSound, audioBuffer);
      }

      await audioContext.resume();
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      gainNode.gain.value = volume;
      source.connect(gainNode);
      source.start();
    } catch (error) {
      console.error("Error playing sound:", error);
    }
  }, [alarmSound, volume]);

  useEffect(
    () => () => {
      audioContextRef.current?.close();
    },
    [],
  );

  return { playSound };
}
