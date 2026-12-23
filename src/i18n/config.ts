import { useLayoutEffect, useState } from "preact/hooks";
import { en, ja } from "./locales";
import type { Language } from "@/domain/settings/models/settings";

type ResolvedLanguage = Exclude<Language, "system">;

type Leaves<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Leaves<T[K]>}`;
}[keyof T & string];

type Dictionary<T> = { [K in keyof T]: T[K] extends string ? string : Dictionary<T[K]> };

export type TranslationKey = Leaves<typeof en>;

const dictionaries: Record<ResolvedLanguage, Dictionary<typeof en>> = { en, ja };

export const supportedLanguages: { code: Language; nativeName: string }[] = [
  { code: "system", nativeName: "System" },
  { code: "en", nativeName: "English" },
  { code: "ja", nativeName: "日本語" },
];

const getSystemLanguage = (): ResolvedLanguage => {
  const language =
    typeof chrome !== "undefined" && chrome.i18n?.getUILanguage ? chrome.i18n.getUILanguage() : navigator.language;
  return language?.startsWith("ja") ? "ja" : "en";
};

export const resolveLanguage = (setting: Language): ResolvedLanguage =>
  setting === "system" ? getSystemLanguage() : setting;

let currentLanguage = getSystemLanguage();
const listeners = new Set<(language: ResolvedLanguage) => void>();

export const changeLanguage = (language: Language): void => {
  currentLanguage = resolveLanguage(language);
  listeners.forEach((listener) => listener(currentLanguage));
};

export const t = (key: TranslationKey, params: Record<string, string | number> = {}): string => {
  const text = key
    .split(".")
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], dictionaries[currentLanguage]) as string;
  return text.replace(/\{\{(\w+)\}\}/g, (placeholder, name) => String(params[name] ?? placeholder));
};

export const useTranslation = () => {
  const [, setLanguage] = useState(currentLanguage);

  useLayoutEffect(() => {
    listeners.add(setLanguage);
    return () => {
      listeners.delete(setLanguage);
    };
  }, []);

  return { t };
};
