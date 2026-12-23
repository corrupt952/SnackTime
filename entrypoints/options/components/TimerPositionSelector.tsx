import type { TimerPosition } from "@/domain/settings/models/settings";
import { Coffee } from "@/components/icons";
import { useTranslation, type TranslationKey } from "@/i18n/config";

interface TimerPositionSelectorProps {
  value: TimerPosition;
  onChange: (value: TimerPosition) => void;
}

const labelKeys: Record<TimerPosition, TranslationKey> = {
  "top-left": "position.topLeft",
  "top-right": "position.topRight",
  "bottom-left": "position.bottomLeft",
  "bottom-right": "position.bottomRight",
  center: "position.center",
};

const positions = Object.keys(labelKeys) as TimerPosition[];

export function TimerPositionSelector({ value, onChange }: TimerPositionSelectorProps) {
  const { t } = useTranslation();

  return (
    <div className="position">
      <div className="position__browser">
        <div className="position__toolbar">
          <i />
          <i />
          <i />
          <div className="position__address note">example.com</div>
        </div>

        <div className="position__page">
          {positions.map((position) => (
            <button
              key={position}
              type="button"
              id={`position-${position}`}
              onClick={() => onChange(position)}
              className="position__option"
              aria-label={t(labelKeys[position])}
              aria-pressed={value === position}
            >
              <Coffee />
              <span>05:00</span>
            </button>
          ))}
        </div>
      </div>

      <p className="position__label text">
        {t("options.general.timerPosition.selectPrompt")} <strong>{t(labelKeys[value])}</strong>
      </p>
    </div>
  );
}
