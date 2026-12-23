import { Volume2 } from "@/components/icons";
import { useDraft } from "@/lib/hooks/use-draft";

interface VolumeControlProps {
  value: number;
  onCommit: (value: number) => void;
  label: string;
  disabled?: boolean;
}

export function VolumeControl({ value, onCommit, label, disabled = false }: VolumeControlProps) {
  const { current, change, commitEvents } = useDraft(value, onCommit);
  const percentage = Math.round(current * 100);

  return (
    <div className="volume">
      <Volume2 />
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={percentage}
        onInput={(event) => change(event.currentTarget.valueAsNumber / 100)}
        {...commitEvents}
        disabled={disabled}
        aria-label={label}
        style={{ "--fill": `${percentage}%` }}
      />
      <output>{percentage}%</output>
    </div>
  );
}
