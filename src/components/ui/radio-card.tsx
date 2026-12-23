import type { Icon } from "@/components/icons";

interface RadioCardProps {
  name: string;
  id: string;
  value: string;
  title: string;
  description?: string;
  icon: Icon;
  isSelected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

export function RadioCard({
  name,
  id,
  value,
  title,
  description,
  icon: Icon,
  isSelected,
  onSelect,
  disabled,
}: RadioCardProps) {
  return (
    <label htmlFor={id} className="choice">
      <input
        type="radio"
        name={name}
        id={id}
        value={value}
        checked={isSelected}
        onChange={onSelect}
        disabled={disabled}
      />
      <span className="choice__icon">
        <Icon />
      </span>
      <div>
        <p className="choice__title">{title}</p>
        {description && <p className="note">{description}</p>}
      </div>
      {isSelected && <span className="selected-dot" />}
    </label>
  );
}
