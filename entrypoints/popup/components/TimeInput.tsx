interface TimeInputProps {
  value: string;
  onTimeChange: (time: string) => void;
  showSeconds?: boolean;
}

export const TimeInput = ({ value, onTimeChange, showSeconds = false }: TimeInputProps) => (
  <input
    type="time"
    step={showSeconds ? 1 : 60}
    value={value}
    onInput={(event) => onTimeChange(event.currentTarget.value)}
    className="modal__input"
  />
);
