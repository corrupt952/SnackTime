import { useTranslation } from "@/i18n/config";
import { Duration } from "@/domain/timer/value/duration";

const TimerDisplay = ({ totalSeconds }: { totalSeconds: number }) => {
  const { t } = useTranslation();

  return (
    <div className="timer__display">
      {totalSeconds <= 0 ? t("timer.timesUp") : new Duration(totalSeconds).toFormatted()}
    </div>
  );
};

export default TimerDisplay;
