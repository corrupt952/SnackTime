import type { PresetTimer } from "@/domain/settings/models/settings";
import { Button } from "@/components/ui/button";
import { Settings } from "@/components/icons";
import { useTranslation } from "@/i18n/config";
import {
  quickTemplateData,
  getSelectedTemplateId,
  updatePresetAtIndex,
  DEFAULT_PRESETS,
} from "./PresetTimerEditor.logic";

interface PresetTimerEditorProps {
  presets: PresetTimer[];
  onChange: (presets: PresetTimer[]) => void;
}

export function PresetTimerEditor({ presets, onChange }: PresetTimerEditorProps) {
  const { t } = useTranslation();
  const selectedTemplateId = getSelectedTemplateId(presets);

  const handleMinutesInput = (index: number, minutes: number, input: HTMLInputElement) => {
    const newPresets = updatePresetAtIndex(presets, index, input.value);
    if (newPresets) {
      onChange(newPresets);
    } else {
      input.value = String(minutes);
    }
  };

  return (
    <div className="preset-editor">
      <div>
        <h3 className="field__title">{t("presetEditor.quickTemplates.title")}</h3>
        <p className="field__description">{t("presetEditor.quickTemplates.description")}</p>
        <div className="choices choices--always-3">
          {quickTemplateData.map((template) => (
            <button key={template.id} type="button" onClick={() => onChange(template.presets)} className="choice">
              <span className="choice__icon">
                <template.icon />
              </span>
              <div>
                <p className="choice__title">{t(`templates.${template.id}.name`)}</p>
                <p className="note">{t(`templates.${template.id}.description`)}</p>
              </div>
              {selectedTemplateId === template.id && <span className="selected-dot" />}
            </button>
          ))}
          <div className="choice choice--static">
            <span className="choice__icon">
              <Settings />
            </span>
            <div>
              <p className="choice__title">{t("presetEditor.custom")}</p>
              <p className="note">{t("presetEditor.userDefined")}</p>
            </div>
            {selectedTemplateId === "custom" && <span className="selected-dot" />}
          </div>
        </div>
      </div>

      <div>
        <h3 className="field__title">{t("presetEditor.customPresets.title")}</h3>
        <p className="field__description">{t("presetEditor.customPresets.description")}</p>
        <div className="presets">
          {presets.map((preset, index) => (
            <label key={index}>
              <span className="text">{t("presetEditor.preset", { number: index + 1 })}</span>
              <input
                type="number"
                value={preset.minutes}
                onInput={(event) => handleMinutesInput(index, preset.minutes, event.currentTarget)}
                min="0"
                max="999"
                className="presets__input"
              />
              <span className="note">{t("presetEditor.minutes")}</span>
            </label>
          ))}
        </div>
      </div>

      <Button variant="outline" size="small" onClick={() => onChange(DEFAULT_PRESETS)}>
        {t("presetEditor.resetToDefaults")}
      </Button>
    </div>
  );
}
