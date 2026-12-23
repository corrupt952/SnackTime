import { ColorScheme, getEffectiveColorScheme } from "@/lib/color-scheme";
import TimerControls from "../../content/components/TimerControls";

const noop = () => {};

const TimerCardPreview = ({ colorScheme }: { colorScheme: ColorScheme }) => (
  <div className="preview">
    <div className="text">Timer Card Preview</div>

    <div className="preview__page">
      <div className={getEffectiveColorScheme(colorScheme)}>
        <div className="timer">
          <div className="timer__display">15:00</div>
          <TimerControls
            isRunning={false}
            isFullscreen={false}
            soundEnabled={true}
            onStart={noop}
            onPause={noop}
            onReset={noop}
            onToggleSound={noop}
            onToggleFullscreen={noop}
            onClose={noop}
          />
        </div>
      </div>
    </div>

    <div className="note">This preview shows how the timer will appear on web pages</div>
  </div>
);

export default TimerCardPreview;
