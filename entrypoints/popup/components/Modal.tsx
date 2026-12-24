import type { ComponentChildren } from "preact";
import { Clock, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/config";

interface ModalProps {
  title: string;
  description: ComponentChildren;
  canSubmit: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children: ComponentChildren;
}

export const Modal = ({ title, description, canSubmit, onClose, onSubmit, children }: ModalProps) => {
  const { t } = useTranslation();

  return (
    <div className="modal">
      <div className="modal__panel">
        <div className="modal__header">
          <Clock />
          <span>{title}</span>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X />
          </Button>
        </div>
        <div className="modal__description">{description}</div>
        {children}
        <div className="modal__actions">
          <Button variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button onClick={onSubmit} disabled={!canSubmit}>
            {t("common.set")}
          </Button>
        </div>
      </div>
    </div>
  );
};
