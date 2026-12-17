import { InfoBox } from '@app/components/info-box/info-box';
import { isBefore } from 'date-fns';

interface WarningProps {
  date: Date | undefined;
  warningThreshold: Date | undefined;
  dangerThreshold: Date | undefined;
}

export const Warning = ({ date, warningThreshold, dangerThreshold }: WarningProps) => {
  if (date === undefined) {
    return null;
  }

  if (dangerThreshold !== undefined && isBefore(date, dangerThreshold)) {
    return (
      <InfoBox variant="danger" className="mt-2">
        Du har satt en dato som ligger veldig langt tilbake i tid. Er du sikker på at du har fylt ut riktig dato?
      </InfoBox>
    );
  }

  if (warningThreshold !== undefined && isBefore(date, warningThreshold)) {
    return (
      <InfoBox variant="warning" className="mt-2">
        Du har satt en dato som ligger langt tilbake i tid. Er du sikker på at du har fylt ut riktig dato?
      </InfoBox>
    );
  }

  return null;
};
