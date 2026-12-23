import { NotificationType } from "@/types/enums/NotificationType";
import { ColorScheme } from "@/lib/color-scheme";

export type AlarmSound = "Simple" | "Piano" | "Vibraphone" | "SteelDrums";

export type TimerPosition = "top-right" | "top-left" | "bottom-right" | "bottom-left" | "center";

export type Language = "system" | "en" | "ja";

export interface PresetTimer {
  minutes: number;
}

export interface ExtensionSettings {
  language: Language;
  colorScheme: ColorScheme;
  notificationType: NotificationType;
  alarmSound: AlarmSound;
  volume: number;
  applyThemeToSettings: boolean;
  timerPosition: TimerPosition;
  presetTimers: PresetTimer[];
}

interface StoredSettings extends Partial<ExtensionSettings> {
  settings?: Partial<ExtensionSettings> | null;
}

export class Settings {
  static readonly defaultSettings: ExtensionSettings = {
    language: "system",
    notificationType: NotificationType.Alarm,
    colorScheme: ColorScheme.Dark,
    alarmSound: "Simple",
    volume: 0.5,
    applyThemeToSettings: false,
    timerPosition: "top-right",
    presetTimers: [{ minutes: 1 }, { minutes: 3 }, { minutes: 5 }, { minutes: 10 }],
  };

  private static readonly validAlarmSounds: AlarmSound[] = ["Simple", "Piano", "Vibraphone", "SteelDrums"];

  private static normalizeSettings(settings: Partial<ExtensionSettings>): Partial<ExtensionSettings> {
    const normalized = { ...settings };

    if (normalized.volume !== undefined) {
      normalized.volume = Math.max(0, Math.min(1, normalized.volume));
    }

    if (normalized.alarmSound && !this.validAlarmSounds.includes(normalized.alarmSound)) {
      normalized.alarmSound = "Simple";
    }

    if (normalized.presetTimers) {
      normalized.presetTimers = normalized.presetTimers
        .filter((timer) => timer.minutes > 0 && timer.minutes <= 999)
        .slice(0, 4);

      while (normalized.presetTimers.length < 4) {
        normalized.presetTimers.push({ minutes: 5 });
      }
    }

    return normalized;
  }

  static async get(): Promise<ExtensionSettings> {
    try {
      // Versions up to 2026.04.2 saved every setting under the single key "settings".
      const { settings: legacySettings, ...settings } = await chrome.storage.sync.get<StoredSettings>([
        "settings",
        ...(Object.keys(this.defaultSettings) as (keyof ExtensionSettings)[]),
      ]);
      return { ...this.defaultSettings, ...this.normalizeSettings({ ...legacySettings, ...settings }) };
    } catch (error) {
      console.warn("Failed to load settings:", error);
      return this.defaultSettings;
    }
  }

  static async set(settings: Partial<ExtensionSettings>): Promise<void> {
    try {
      await chrome.storage.sync.set(this.normalizeSettings(settings));
    } catch (error) {
      console.warn("Failed to save settings:", error);
    }
  }
}
