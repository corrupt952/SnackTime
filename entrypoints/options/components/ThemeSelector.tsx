import { useState } from "preact/hooks";
import { useTranslation } from "@/i18n/config";
import {
  ColorScheme,
  type ThemeCategory,
  themeCategories,
  themeCategoryOrder,
  getThemesByCategory,
  colorSchemeMetadata,
} from "@/lib/color-scheme";
import { ThemeCard } from "./ThemeCard";
import TimerCardPreview from "./TimerCardPreview";

interface ThemeSelectorProps {
  value: ColorScheme;
  onChange: (scheme: ColorScheme) => void;
}

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<ThemeCategory>(colorSchemeMetadata[value]?.category ?? "basic");

  return (
    <div className="theme-selector">
      <div className="tabs">
        {themeCategoryOrder.map((category) => {
          const { icon: Icon, labelKey } = themeCategories[category];
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className="tab"
              aria-pressed={activeCategory === category}
            >
              <Icon />
              <span>{t(labelKey)}</span>
            </button>
          );
        })}
      </div>

      <div className="themes">
        {getThemesByCategory(activeCategory).map((scheme) => (
          <ThemeCard key={scheme} scheme={scheme} isSelected={value === scheme} onClick={() => onChange(scheme)} />
        ))}
      </div>

      <div className="theme-selector__preview">
        <h4>{t("options.appearance.preview")}</h4>
        <TimerCardPreview colorScheme={value} />
      </div>
    </div>
  );
}
