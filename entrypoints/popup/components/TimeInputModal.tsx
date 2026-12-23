import { useState } from "preact/hooks";
import { useTranslation } from "@/i18n/config";
import { Modal } from "./Modal";
import { TimeInput } from "./TimeInput";

interface TimeInputModalProps {
  onClose: () => void;
  onSubmit: (time: string) => void;
}

const getDefaultTime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 30);
  return now.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

export const TimeInputModal = ({ onClose, onSubmit }: TimeInputModalProps) => {
  const { t } = useTranslation();
  const [time, setTime] = useState(getDefaultTime);

  return (
    <Modal
      title={t("modal.setEndTime.title")}
      description={
        <>
          {t("modal.setEndTime.description")}
          <br />
          {t("modal.setEndTime.descriptionTomorrow")}
        </>
      }
      canSubmit={time !== ""}
      onClose={onClose}
      onSubmit={() => onSubmit(time)}
    >
      <TimeInput value={time} onTimeChange={setTime} />
    </Modal>
  );
};
