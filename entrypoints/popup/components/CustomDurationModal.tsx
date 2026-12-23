import { useState } from "preact/hooks";
import { useTranslation } from "@/i18n/config";
import { Duration } from "@/domain/timer/value/duration";
import { Modal } from "./Modal";
import { TimeInput } from "./TimeInput";
import { parseTimeToSeconds, DEFAULT_TIME } from "./CustomDurationModal.logic";

interface CustomDurationModalProps {
  onClose: () => void;
  onSubmit: (duration: Duration) => void;
}

export const CustomDurationModal = ({ onClose, onSubmit }: CustomDurationModalProps) => {
  const { t } = useTranslation();
  const [time, setTime] = useState(DEFAULT_TIME);
  const totalSeconds = parseTimeToSeconds(time);

  return (
    <Modal
      title={t("modal.customDuration.title")}
      description={t("modal.customDuration.description")}
      canSubmit={totalSeconds > 0}
      onClose={onClose}
      onSubmit={() => onSubmit(new Duration(totalSeconds))}
    >
      <TimeInput value={time} onTimeChange={setTime} showSeconds />
    </Modal>
  );
};
