import { useRef } from "preact/hooks";
import { Volume2 } from "@/components/icons";

interface VolumeControlProps {
  value: number;
  onValueChange: (value: number) => void;
  onValueCommit: (value: number) => void;
  label: string;
  disabled?: boolean;
}

export function VolumeControl({ value, onValueChange, onValueCommit, label, disabled = false }: VolumeControlProps) {
  const percentage = Math.round(value * 100);
  const uncommitted = useRef<number | null>(null);
  const isKeyDown = useRef(false);

  const commit = () => {
    isKeyDown.current = false;
    if (uncommitted.current !== null) {
      onValueCommit(uncommitted.current);
      uncommitted.current = null;
    }
  };

  return (
    <div className="volume">
      <Volume2 />
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={percentage}
        onInput={(event) => {
          uncommitted.current = event.currentTarget.valueAsNumber / 100;
          onValueChange(uncommitted.current);
        }}
        onChange={() => {
          if (!isKeyDown.current) commit();
        }}
        onKeyDown={() => {
          isKeyDown.current = true;
        }}
        onKeyUp={commit}
        onBlur={commit}
        disabled={disabled}
        aria-label={label}
        style={{ "--fill": `${percentage}%` }}
      />
      <output>{percentage}%</output>
    </div>
  );
}
