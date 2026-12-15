import { InfoBox } from '@app/components/info-box/info-box';
import { ENVIRONMENT } from '@app/environment';
import { parseDate } from '@app/functions/date';
import { useCanEdit } from '@app/hooks/use-can-edit';
import { useJournalpostFromMulighet } from '@app/hooks/use-journalpost';
import { useRegistrering } from '@app/hooks/use-registrering';
import { SaksTypeEnum } from '@app/types/common';
import { isBefore } from 'date-fns';

const START_OF_2027 = parseDate('2027-01-01');
const FAKE_START_OF_2027 = parseDate('2026-06-06');

const getIsTooOld = (date: string | undefined | null) => {
  if (date === undefined || date === null) {
    return false;
  }

  return isBefore(parseDate(date), START_OF_2027);
};

const getIsTooNew = (date: string | undefined | null) => {
  if (date === undefined || date === null) {
    return false;
  }

  const endDate = ENVIRONMENT.isProduction ? START_OF_2027 : FAKE_START_OF_2027;

  return !isBefore(parseDate(date), endDate);
};

interface MulighetWarningForSakFraTRAfter2027Props {
  date: string | undefined | null;
  typeId: SaksTypeEnum.ANKE_AFTER_2027 | SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027;
}

export const MulighetWarningForSakFraTRAfter2027 = ({ date, typeId }: MulighetWarningForSakFraTRAfter2027Props) => {
  const isTooOld = getIsTooOld(date);
  const canEdit = useCanEdit();

  if (!isTooOld || !canEdit || date === undefined || date === null) {
    return null;
  }

  return (
    <InfoBox variant="warning" className="w-fit">
      {getOldMulighetWarningMessage(typeId)}
    </InfoBox>
  );
};

interface MulighetWarningForSakFraTRBefore2027Props {
  date: string | undefined | null;
  typeId: SaksTypeEnum.ANKE | SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK;
}

export const MulighetWarningForSakFraTRBefore2027 = ({ date, typeId }: MulighetWarningForSakFraTRBefore2027Props) => {
  const isTooNew = getIsTooNew(date);
  const canEdit = useCanEdit();

  if (!isTooNew || !canEdit || date === undefined || date === null) {
    return null;
  }

  return (
    <InfoBox variant="warning" className="w-fit">
      {getNewMulighetWarningMessage(typeId)}
    </InfoBox>
  );
};

export const JournalpostForSakFraTRAfter2027Warning = () => {
  const { mulighetIsBasedOnJournalpost, typeId } = useRegistrering();
  const { data, isSuccess } = useJournalpostFromMulighet();
  const canEdit = useCanEdit();

  if (!mulighetIsBasedOnJournalpost || !isSuccess || !canEdit) {
    return null;
  }

  if (typeId !== SaksTypeEnum.ANKE_AFTER_2027 && typeId !== SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027) {
    return null;
  }

  if (getIsTooOld(data?.datoOpprettet)) {
    return (
      <InfoBox variant="warning" className="w-fit">
        {getOldMulighetWarningMessage(typeId)}
      </InfoBox>
    );
  }

  return null;
};

export const JournalpostForSakFraTRBefore2027Warning = () => {
  const { mulighetIsBasedOnJournalpost, typeId } = useRegistrering();
  const { data, isSuccess } = useJournalpostFromMulighet();
  const isTooNew = getIsTooNew(data?.datoOpprettet);
  const canEdit = useCanEdit();

  if (!mulighetIsBasedOnJournalpost || !isSuccess || !canEdit) {
    return null;
  }

  if (typeId !== SaksTypeEnum.ANKE && typeId !== SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK) {
    return null;
  }

  if (isTooNew) {
    return (
      <InfoBox variant="warning" className="w-fit">
        {getNewMulighetWarningMessage(typeId)}
      </InfoBox>
    );
  }

  return null;
};

const getOldMulighetWarningMessage = (
  type: SaksTypeEnum.ANKE_AFTER_2027 | SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027,
): string => {
  switch (type) {
    case SaksTypeEnum.ANKE_AFTER_2027:
      return 'Du har valgt at anken gjelder et vedtak før 1. januar 2027. Er du sikker på at du har valgt riktig?';
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027:
      return 'Du har valgt at begjæringen om gjenopptak gjelder et vedtak før 1. januar 2027. Er du sikker på at du har valgt riktig?';
  }
};

const getNewMulighetWarningMessage = (type: SaksTypeEnum.ANKE | SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK): string => {
  switch (type) {
    case SaksTypeEnum.ANKE:
      return 'Du har valgt at anken gjelder et vedtak etter 1. januar 2027. Er du sikker på at du har valgt riktig?';
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK:
      return 'Du har valgt at begjæringen om gjenopptak gjelder et vedtak etter 1. januar 2027. Er du sikker på at du har valgt riktig?';
  }
};
