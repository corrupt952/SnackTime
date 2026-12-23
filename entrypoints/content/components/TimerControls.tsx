import { Button } from "@/components/ui/button";
import { Maximize, Minimize, Pause, Play, RotateCw, Volume2, VolumeX, X } from "@/components/icons";

interface TimerControlsProps {
  isRunning: boolean;
  isFullscreen: boolean;
  soundEnabled: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onClose: () => void;
}

const TimerControls = ({
  isRunning,
  isFullscreen,
  soundEnabled,
  onStart,
  onPause,
  onReset,
  onToggleSound,
  onToggleFullscreen,
  onClose,
}: TimerControlsProps) => (
  <div className="timer__controls">
    <Button size="icon" onClick={isRunning ? onPause : onStart} className={isRunning ? "timer__toggle--running" : ""}>
      {isRunning ? <Pause /> : <Play />}
    </Button>
    <Button variant="outline" size="icon" onClick={onReset}>
      <RotateCw />
    </Button>
    <Button variant="ghost" size="icon" onClick={onToggleSound} className={soundEnabled ? "" : "button--danger"}>
      {soundEnabled ? <Volume2 /> : <VolumeX />}
    </Button>
    <Button variant="ghost" size="icon" onClick={onToggleFullscreen}>
      {isFullscreen ? <Minimize /> : <Maximize />}
    </Button>
    <Button variant="ghost" size="icon" onClick={onClose} className="button--danger">
      <X />
    </Button>
  </div>
);

export default TimerControls;
