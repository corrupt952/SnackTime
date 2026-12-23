import {
  Coffee,
  Volume2,
  Palette,
  Bell,
  Settings2,
  Globe,
  Info,
  ExternalLink,
  Scale,
  Heart,
  AtSign,
} from "@/components/icons";
import { GithubIcon } from "@/components/icons/github";
import { useEffect, useState } from "preact/hooks";
import { NotificationType } from "@/types/enums/NotificationType";
import {
  Settings,
  type AlarmSound,
  type TimerPosition,
  type PresetTimer,
  type Language,
} from "@/domain/settings/models/settings";
import { ColorScheme, applyColorSchemeClass } from "@/lib/color-scheme";
import { changeLanguage, supportedLanguages, useTranslation } from "@/i18n/config";
import "@/styles/options.css";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SettingsSection } from "@/components/ui/settings-section";
import { RadioCard } from "@/components/ui/radio-card";
import { VolumeControl } from "@/components/ui/volume-control";
import { useSettingsSync } from "@/lib/hooks/use-settings-sync";
import { useAudioPlayback } from "@/lib/hooks/use-audio-playback";
import { TimerPositionSelector } from "./components/TimerPositionSelector";
import { PresetTimerEditor } from "./components/PresetTimerEditor";
import { ThemeSelector } from "./components/ThemeSelector";

const alarmSounds: AlarmSound[] = ["Simple", "Piano", "Vibraphone", "SteelDrums"];

const Options = () => {
  const { t } = useTranslation();
  const [language, setLanguage] = useState<Language>("system");
  const [notificationType, setNotificationType] = useState<NotificationType>(NotificationType.Alarm);
  const [colorScheme, setColorScheme] = useState<ColorScheme>(ColorScheme.System);
  const [alarmSound, setAlarmSound] = useState<AlarmSound>("Simple");
  const [volume, setVolume] = useState<number>(0.1);
  const [applyThemeToSettings, setApplyThemeToSettings] = useState<boolean>(false);
  const [timerPosition, setTimerPosition] = useState<TimerPosition>("top-right");
  const [presetTimers, setPresetTimers] = useState<PresetTimer[]>([
    { minutes: 1 },
    { minutes: 3 },
    { minutes: 5 },
    { minutes: 10 },
  ]);

  const { playSound } = useAudioPlayback(alarmSound, volume);

  useEffect(() => {
    Settings.get().then((settings) => {
      setLanguage(settings.language);
      setNotificationType(settings.notificationType);
      setColorScheme(settings.colorScheme);
      setAlarmSound(settings.alarmSound);
      setVolume(settings.volume);
      setApplyThemeToSettings(settings.applyThemeToSettings);
      setTimerPosition(settings.timerPosition);
      setPresetTimers(settings.presetTimers);
      changeLanguage(settings.language);
    });
  }, []);

  useSettingsSync("language", language);
  useSettingsSync("notificationType", notificationType);
  useSettingsSync("alarmSound", alarmSound);
  useSettingsSync("colorScheme", colorScheme);
  useSettingsSync("volume", volume);
  useSettingsSync("applyThemeToSettings", applyThemeToSettings);
  useSettingsSync("timerPosition", timerPosition);
  useSettingsSync("presetTimers", presetTimers);

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
    changeLanguage(newLanguage);
  };

  useEffect(() => {
    applyColorSchemeClass(document.documentElement, colorScheme);
  }, [colorScheme]);

  const isSilent = notificationType === NotificationType.None;
  const soundFieldClass = isSilent ? "field field--disabled" : "field";

  return (
    <div className="page">
      <header className="page__header">
        <div className="page__logo">
          <Coffee />
        </div>
        <div>
          <h1 className="page__title">{t("common.appName")}</h1>
          <p className="page__subtitle">{t("options.subtitle")}</p>
        </div>
      </header>

      <div className="page__body">
        <aside>
          <nav className="nav">
            <a href="#general">
              <Settings2 />
              {t("options.nav.general")}
            </a>
            <a href="#appearance">
              <Palette />
              {t("options.nav.appearance")}
            </a>
            <a href="#notification">
              <Bell />
              {t("options.nav.notification")}
            </a>
            <a href="#about">
              <Info />
              {t("options.nav.about")}
            </a>
          </nav>
        </aside>

        <main className="page__main">
          <SettingsSection id="general" icon={Settings2} title={t("options.general.title")}>
            <div>
              <h3 className="field__title">{t("options.general.language.label")}</h3>
              <p className="field__description">{t("options.general.language.description")}</p>
              <div role="radiogroup" aria-label={t("options.general.language.label")} className="choices choices--3">
                {supportedLanguages.map(({ code, nativeName }) => (
                  <RadioCard
                    key={code}
                    name="language"
                    id={`language-${code}`}
                    value={code}
                    title={t(`language.${code}`)}
                    description={code === "system" ? t("language.systemDescription") : nativeName}
                    icon={Globe}
                    isSelected={language === code}
                    onSelect={() => handleLanguageChange(code)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="field__title">{t("options.general.timerPosition.label")}</h3>
              <p className="field__description">{t("options.general.timerPosition.description")}</p>
              <TimerPositionSelector value={timerPosition} onChange={setTimerPosition} />
            </div>

            <div>
              <h3 className="field__title">{t("options.general.presetTimers")}</h3>
              <PresetTimerEditor presets={presetTimers} onChange={setPresetTimers} />
            </div>
          </SettingsSection>

          <SettingsSection id="appearance" icon={Palette} title={t("options.appearance.title")}>
            <div>
              <h3 className="field__title">{t("options.appearance.colorScheme")}</h3>
              <ThemeSelector value={colorScheme} onChange={setColorScheme} />
            </div>

            <div className="panel switch-row">
              <div>
                <label htmlFor="apply-theme-to-settings">{t("options.appearance.applyToSettings.label")}</label>
                <p className="note">{t("options.appearance.applyToSettings.description")}</p>
              </div>
              <Switch
                id="apply-theme-to-settings"
                checked={applyThemeToSettings}
                onCheckedChange={setApplyThemeToSettings}
              />
            </div>
          </SettingsSection>

          <SettingsSection id="notification" icon={Bell} title={t("options.notification.title")}>
            <div>
              <h3 className="field__title">{t("options.notification.type")}</h3>
              <div role="radiogroup" aria-label={t("options.notification.type")} className="choices choices--2">
                {Object.values(NotificationType).map((value) => (
                  <RadioCard
                    key={value}
                    name="notification-type"
                    id={`notification-type-${value}`}
                    value={value}
                    title={t(`notificationType.${value}`)}
                    description={t(`notificationType.${value}Description`)}
                    icon={Bell}
                    isSelected={notificationType === value}
                    onSelect={() => setNotificationType(value)}
                  />
                ))}
              </div>
            </div>

            <div className={soundFieldClass}>
              <div className="field__header">
                <h3 className="field__title">{t("options.notification.alarmSound")}</h3>
                <Button
                  variant="outline"
                  size="small"
                  onClick={playSound}
                  title={t("common.preview")}
                  disabled={isSilent}
                >
                  <Volume2 />
                  {t("common.preview")}
                </Button>
              </div>
              <div
                role="radiogroup"
                aria-label={t("options.notification.alarmSound")}
                className="choices choices--always-2"
              >
                {alarmSounds.map((value) => (
                  <RadioCard
                    key={value}
                    name="alarm-sound"
                    id={`alarm-sound-${value}`}
                    value={value}
                    title={value}
                    icon={Volume2}
                    isSelected={alarmSound === value}
                    onSelect={() => setAlarmSound(value)}
                    disabled={isSilent}
                  />
                ))}
              </div>
            </div>

            <div className={soundFieldClass}>
              <h3 className="field__title">{t("options.notification.volume")}</h3>
              <VolumeControl
                value={volume}
                onValueChange={setVolume}
                label={t("options.notification.volume")}
                disabled={isSilent}
              />
            </div>
          </SettingsSection>

          <SettingsSection id="about" icon={Info} title={t("options.about.title")}>
            <div className="panel about__app">
              <div className="about__logo">
                <Coffee />
              </div>
              <div>
                <h3 className="about__name">{t("common.appName")}</h3>
                <p className="text">{t("options.about.version")} 2025.06.4</p>
              </div>
            </div>

            <p className="text">{t("options.about.description")}</p>

            <div>
              <h3 className="field__title">{t("options.about.author")}</h3>
              <a href="https://zuki.dev" target="_blank" rel="noopener noreferrer" className="about__author">
                K@zuki.
              </a>
            </div>

            <div>
              <h3 className="field__title">{t("options.about.links")}</h3>
              <div className="links">
                <a href="https://github.com/corrupt952/SnackTime" target="_blank" rel="noopener noreferrer">
                  <GithubIcon />
                  {t("options.about.sourceCode")}
                  <ExternalLink />
                </a>
                <a href="https://ko-fi.com/corrupt952" target="_blank" rel="noopener noreferrer">
                  <Heart />
                  {t("options.about.support")}
                  <ExternalLink />
                </a>
              </div>
            </div>

            <div>
              <h3 className="field__title">{t("options.about.feedback")}</h3>
              <p className="field__description">{t("options.about.feedbackDescription")}</p>
              <div className="links">
                <a href="https://github.com/corrupt952/SnackTime/issues" target="_blank" rel="noopener noreferrer">
                  <GithubIcon />
                  {t("options.about.gitHubIssues")}
                  <ExternalLink />
                </a>
                <a href="https://x.com/corrupt952" target="_blank" rel="noopener noreferrer">
                  <AtSign />
                  {t("options.about.xTwitter")}
                  <ExternalLink />
                </a>
              </div>
            </div>

            <div className="panel">
              <h3 className="about__license">
                <Scale />
                {t("options.about.license")}
              </h3>
              <p className="note">{t("options.about.openSource")}</p>
            </div>
          </SettingsSection>
        </main>
      </div>
    </div>
  );
};

export default Options;
