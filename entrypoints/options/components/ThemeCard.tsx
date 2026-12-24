import { useTranslation } from "@/i18n/config";
import { ColorScheme, colorSchemeMetadata, getEffectiveColorScheme } from "@/lib/color-scheme";

interface ThemeCardProps {
  scheme: ColorScheme;
  isSelected: boolean;
  onClick: () => void;
}

export function ThemeCard({ scheme, isSelected, onClick }: ThemeCardProps) {
  const { t } = useTranslation();
  const Icon = colorSchemeMetadata[scheme].icon;

  return (
    <button type="button" data-theme={scheme} data-selected={isSelected} onClick={onClick} className="theme">
      <div className={`theme__swatches ${getEffectiveColorScheme(scheme)}`}>
        <i />
        <i />
        <i />
      </div>
      <div className="theme__name">
        <Icon />
        <span>{t(`colorScheme.${scheme}`)}</span>
      </div>
      {isSelected && <span className="selected-dot" />}
    </button>
  );
}
