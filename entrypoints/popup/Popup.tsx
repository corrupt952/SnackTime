import { Coffee, Clock, Settings as SettingsIcon } from "@/components/icons";
import { History } from "@/domain/timer/model/history";
import { Duration } from "@/domain/timer/value/duration";
import { useEffect, useState } from "preact/hooks";
import { Button } from "@/components/ui/button";
import "@/styles/popup.css";
import { Settings, type PresetTimer } from "@/domain/settings/models/settings";
import { ColorScheme, applyColorSchemeClass } from "@/lib/color-scheme";
import { changeLanguage, useTranslation } from "@/i18n/config";
import { timerService } from "./services/timer";
import { TimeInputModal } from "./components/TimeInputModal";
import { CustomDurationModal } from "./components/CustomDurationModal";

const Popup = () => {
  const { t } = useTranslation();
  const [presets, setPresets] = useState<PresetTimer[]>([]);
  const [histories, setHistories] = useState<History[]>([]);
  const [colorScheme, setColorScheme] = useState<ColorScheme | null>(null);
  const [showTimeInput, setShowTimeInput] = useState(false);
  const [showCustomDuration, setShowCustomDuration] = useState(false);

  useEffect(() => {
    History.all().then((histories) => setHistories(histories));

    Settings.get().then((settings) => {
      setColorScheme(settings.colorScheme);
      setPresets(settings.presetTimers);
      changeLanguage(settings.language);
    });
  }, []);

  useEffect(() => {
    applyColorSchemeClass(document.documentElement, colorScheme);
  }, [colorScheme]);

  const renderTimer = (duration: Duration, index: number) => (
    <Button key={index} variant="ghost" onClick={() => timerService.start(duration)}>
      {duration.toFormatted()}
    </Button>
  );

  return (
    <div className="popup">
      <div className="popup__header">
        <div className="popup__title">
          <Coffee />
          <span>{t("common.appName")}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="popup__settings"
          onClick={() => chrome.runtime.openOptionsPage()}
        >
          <SettingsIcon />
        </Button>
      </div>

      <div className="popup__end-time">
        <Button variant="outline" onClick={() => setShowTimeInput(true)}>
          <Clock />
          {t("popup.setEndTime")}
        </Button>
      </div>

      <div className="popup__columns">
        <div className="popup__column">
          <div className="popup__heading">{t("popup.presets")}</div>
          <div className="popup__list">
            {presets.map((preset, index) => renderTimer(new Duration(preset.minutes * 60), index))}
            <Button variant="ghost" onClick={() => setShowCustomDuration(true)}>
              {t("popup.custom")}
            </Button>
          </div>
        </div>

        <div className="popup__column">
          <div className="popup__heading">{t("popup.recent")}</div>
          <div className="popup__list">{histories.map((history, index) => renderTimer(history.duration, index))}</div>
        </div>
      </div>

      {showTimeInput && (
        <TimeInputModal
          onClose={() => setShowTimeInput(false)}
          onSubmit={(time) => {
            timerService.start(null, time);
            setShowTimeInput(false);
          }}
        />
      )}

      {showCustomDuration && (
        <CustomDurationModal
          onClose={() => setShowCustomDuration(false)}
          onSubmit={(duration) => {
            timerService.start(duration);
            setShowCustomDuration(false);
          }}
        />
      )}
    </div>
  );
};

export default Popup;
