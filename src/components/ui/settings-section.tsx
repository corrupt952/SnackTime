import type { ComponentChildren } from "preact";
import type { Icon } from "@/components/icons";

interface SettingsSectionProps {
  id: string;
  icon: Icon;
  title: string;
  children: ComponentChildren;
}

export function SettingsSection({ id, icon: Icon, title, children }: SettingsSectionProps) {
  return (
    <section id={id} className="section">
      <div className="section__header">
        <Icon />
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}
