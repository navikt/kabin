import { Datepicker } from '@app/components/date-picker/date-picker';
import { ReadOnlyTime } from '@app/components/read-only-info/read-only-info';
import { FORMAT } from '@app/domain/date-formats';
import { ENVIRONMENT } from '@app/environment';
import { useCanEdit } from '@app/hooks/use-can-edit';
import { FIELD_NAMES } from '@app/hooks/use-field-name';
import { useIsUploadedDocuments, useJournalpost } from '@app/hooks/use-journalpost';
import { useMulighetDate } from '@app/hooks/use-mulighet-date';
import { useRegistrering } from '@app/hooks/use-registrering';
import { useValidationError } from '@app/hooks/use-validation-error';
import { useSetMottattKlageinstansMutation } from '@app/redux/api/overstyringer/overstyringer';
import { SaksTypeEnum } from '@app/types/common';
import type { IArkivertDocument } from '@app/types/dokument';
import { ValidationFieldNames } from '@app/types/validation';
import { parseISO, subMonths, subYears } from 'date-fns';
import { type JSX, useCallback, useMemo } from 'react';

const ID = ValidationFieldNames.MOTTATT_KLAGEINSTANS;
const LABEL = FIELD_NAMES[ID];

export const EditMottattKlageinstans = (): JSX.Element | null => {
  const { typeId, overstyringer } = useRegistrering();
  const canEdit = useCanEdit();

  if (!canEdit) {
    return <ReadOnlyTime id={ID} label={LABEL} value={overstyringer.mottattKlageinstans} />;
  }

  switch (typeId) {
    case null:
      return null;
    case SaksTypeEnum.KLAGE:
      return <FromJournalpostToNow />;
    case SaksTypeEnum.OMGJØRINGSKRAV:
    case SaksTypeEnum.ANKE:
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK:
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027:
      return <FromVedtakToJournalpost />;
    case SaksTypeEnum.ANKE_AFTER_2027:
      return <From2027ToNow />;
  }
};

const FromJournalpostToNow = () => {
  const { overstyringer } = useRegistrering();
  const { data: journalpost } = useJournalpost();
  const isUploadedDocuments = useIsUploadedDocuments();
  const selectedDate = getSelectedDate(overstyringer.mottattKlageinstans);

  const fromDate =
    isUploadedDocuments || journalpost === undefined
      ? undefined
      : parseISO(journalpost.datoOpprettet.substring(0, FORMAT.length));

  const toDate = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    return now;
  }, []);

  return <RenderEditMottattNav value={selectedDate} fromDate={fromDate} toDate={toDate} />;
};

const useFromDate = () => {
  const mulighetDate = useMulighetDate();

  return mulighetDate === null ? undefined : parseISO(mulighetDate);
};

const FromVedtakToJournalpost = () => {
  const { overstyringer } = useRegistrering();
  const { data: journalpost } = useJournalpost();
  const isUploadedDocuments = useIsUploadedDocuments();
  const selectedDate = getSelectedDate(overstyringer.mottattKlageinstans);

  const fromDate = useFromDate();

  const toDate = isUploadedDocuments ? new Date() : getToDate(journalpost);

  return <RenderEditMottattNav value={selectedDate} fromDate={fromDate} toDate={toDate} />;
};

const From2027ToNow = () => {
  const { overstyringer } = useRegistrering();
  const selectedDate = getSelectedDate(overstyringer.mottattKlageinstans);

  const fromDate = ENVIRONMENT.isProduction ? '2027-01-01' : '2026-09-09';

  return <RenderEditMottattNav value={selectedDate} fromDate={parseISO(fromDate)} />;
};

const getToDate = (journalpost: IArkivertDocument | undefined): Date | undefined =>
  journalpost === undefined ? undefined : parseISO(journalpost.datoOpprettet.substring(0, FORMAT.length));

const getSelectedDate = (mottattKlageinstans: string | null) =>
  mottattKlageinstans === null ? undefined : parseISO(mottattKlageinstans);

interface Props {
  value?: Date;
  toDate?: Date;
  fromDate?: Date;
}

const RenderEditMottattNav = ({ value, toDate, fromDate }: Props) => {
  const { id } = useRegistrering();
  const [setMottattKlageinstans] = useSetMottattKlageinstansMutation();
  const error = useValidationError(ID);

  const onChange = useCallback(
    (mottattKlageinstans: string | null) => {
      if (mottattKlageinstans === null) {
        return;
      }
      setMottattKlageinstans({ id, mottattKlageinstans });
    },
    [id, setMottattKlageinstans],
  );

  return (
    <Datepicker
      label={LABEL}
      onChange={onChange}
      value={value}
      size="small"
      toDate={toDate}
      fromDate={fromDate ?? FIVE_YEARS_AGO}
      id={ValidationFieldNames.MOTTATT_KLAGEINSTANS}
      error={error}
      warningThreshold={SIX_MONTHS_AGO}
      dangerThreshold={TWO_YEARS_AGO}
    />
  );
};

const SIX_MONTHS_AGO = subMonths(new Date(), 6);
const TWO_YEARS_AGO = subYears(new Date(), 2);
const FIVE_YEARS_AGO = subYears(new Date(), 5);
