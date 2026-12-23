import type { AlarmSound } from "@/domain/settings/models/settings";
import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { Alarm } from "./Alarm";
import TimerControls from "./components/TimerControls";
import TimerDisplay from "./components/TimerDisplay";

interface TimerProps {
  initialTime: number;
  soundEnabled: boolean;
  alarmSound: AlarmSound;
  volume: number;
  close: () => void;
}

const Timer = ({ initialTime, soundEnabled: initialSoundEnabled, alarmSound, volume, close }: TimerProps) => {
  const [totalSeconds, setTotalSeconds] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(initialSoundEnabled);

  const startedAtRef = useRef(Date.now());
  const elapsedRef = useRef(0);
  const alarmRef = useRef<Alarm | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const alarm = new Alarm(alarmSound, volume);
    alarmRef.current = alarm;
    return () => alarm.dispose();
  }, [alarmSound, volume]);

  useEffect(() => {
    if (!isRunning) return;

    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      const elapsed = Date.now() - startedAtRef.current;
      const remainingSeconds = initialTime - Math.floor(elapsed / 1000);

      if (remainingSeconds <= 0) {
        setTotalSeconds(0);
        setIsRunning(false);
        if (soundEnabled) alarmRef.current?.play();
        return;
      }

      setTotalSeconds(remainingSeconds);
      timeout = setTimeout(tick, 1000 - (elapsed % 1000));
    };
    tick();
    return () => clearTimeout(timeout);
  }, [isRunning, soundEnabled, initialTime]);

  const startTimer = useCallback(() => {
    if (totalSeconds === 0) {
      alarmRef.current?.stop();
      elapsedRef.current = 0;
      setTotalSeconds(initialTime);
    }
    startedAtRef.current = Date.now() - elapsedRef.current;
    setIsRunning(true);
  }, [totalSeconds, initialTime]);

  const pauseTimer = useCallback(() => {
    elapsedRef.current = Date.now() - startedAtRef.current;
    setIsRunning(false);
  }, []);

  const toggleSound = useCallback(() => {
    alarmRef.current?.stop();
    setSoundEnabled((prev) => !prev);
  }, []);

  const resetTimer = useCallback(() => {
    alarmRef.current?.stop();
    elapsedRef.current = 0;
    setIsRunning(false);
    setTotalSeconds(initialTime);
  }, [initialTime]);

  const closeTimer = useCallback(() => {
    alarmRef.current?.stop();
    setIsRunning(false);
    close();
  }, [close]);

  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await cardRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  return (
    <div ref={cardRef} className={isFullscreen ? "timer timer--fullscreen" : "timer"}>
      <TimerDisplay totalSeconds={totalSeconds} />
      <TimerControls
        isRunning={isRunning}
        isFullscreen={isFullscreen}
        soundEnabled={soundEnabled}
        onStart={startTimer}
        onPause={pauseTimer}
        onReset={resetTimer}
        onToggleSound={toggleSound}
        onToggleFullscreen={toggleFullscreen}
        onClose={closeTimer}
      />
    </div>
  );
};

export default Timer;
