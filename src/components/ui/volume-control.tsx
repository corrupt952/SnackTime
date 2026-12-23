import { Volume2 } from "@/components/icons";

interface VolumeControlProps {
  value: number;
  onValueChange: (value: number) => void;
  label: string;
  disabled?: boolean;
}

export function VolumeControl({ value, onValueChange, label, disabled = false }: VolumeControlProps) {
  const percentage = Math.round(value * 100);

  return (
    <div className="volume">
      <Volume2 />
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={percentage}
        onInput={(event) => onValueChange(event.currentTarget.valueAsNumber / 100)}
        disabled={disabled}
        aria-label={label}
        style={{ "--fill": `${percentage}%` }}
      />
      <output>{percentage}%</output>
    </div>
  );
}
