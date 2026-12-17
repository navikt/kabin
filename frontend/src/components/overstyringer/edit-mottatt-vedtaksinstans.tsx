import { Datepicker } from '@app/components/date-picker/date-picker';
import { ReadOnlyTime } from '@app/components/read-only-info/read-only-info';
import { useCanEdit } from '@app/hooks/use-can-edit';
import { FIELD_NAMES } from '@app/hooks/use-field-name';
import { useIsUploadedDocuments, useJournalpost } from '@app/hooks/use-journalpost';
import { useRegistrering } from '@app/hooks/use-registrering';
import { useValidationError } from '@app/hooks/use-validation-error';
import { useSetMottattVedtaksinstansMutation } from '@app/redux/api/overstyringer/overstyringer';
import { SaksTypeEnum } from '@app/types/common';
import { ValidationFieldNames } from '@app/types/validation';
import { min, parseISO, subDays, subYears } from 'date-fns';
import { useCallback, useMemo } from 'react';

const ID = ValidationFieldNames.MOTTATT_VEDTAKSINSTANS;
const LABEL = FIELD_NAMES[ID];

export const EditMottattVedtaksinstans = () => {
  const { overstyringer, typeId } = useRegistrering();
  const { data: journalpost } = useJournalpost();
  const isUploadedDocuments = useIsUploadedDocuments();
  const canEdit = useCanEdit();

  const { mottattVedtaksinstans } = overstyringer;

  if (typeId !== SaksTypeEnum.KLAGE || (!isUploadedDocuments && journalpost === undefined)) {
    return null;
  }

  if (!canEdit) {
    return <ReadOnlyTime id={ID} label={LABEL} value={mottattVedtaksinstans} />;
  }

  const toDate = isUploadedDocuments ? new Date().toISOString() : (journalpost?.datoOpprettet ?? null);

  return <RenderEditMottattNav value={mottattVedtaksinstans} toDate={toDate} />;
};

interface Props {
  value: string | null;
  toDate: string | null;
}

const RenderEditMottattNav = ({ toDate }: Props) => {
  const error = useValidationError(ID);
  const registrering = useRegistrering();
  const [setMottattVedtaksinstans] = useSetMottattVedtaksinstansMutation();

  const parsedValue = useMemo(
    () =>
      registrering.overstyringer.mottattVedtaksinstans === null
        ? undefined
        : parseISO(registrering.overstyringer.mottattVedtaksinstans),
    [registrering],
  );

  const parsedToDate = useMemo(() => (toDate === null ? undefined : parseISO(toDate)), [toDate]);

  const onChange = useCallback(
    (mottattVedtaksinstans: string | null) => {
      if (registrering === undefined || registrering.typeId === null || mottattVedtaksinstans === null) {
        return;
      }

      setMottattVedtaksinstans({ id: registrering.id, mottattVedtaksinstans });
    },
    [registrering, setMottattVedtaksinstans],
  );

  return (
    <Datepicker
      label={LABEL}
      onChange={onChange}
      value={parsedValue}
      size="small"
      toDate={parsedToDate}
      id={ID}
      error={error}
      warningThreshold={ALMOST_ONE_YEAR_AGO}
      dangerThreshold={TWO_YEARS_AGO}
      fromDate={parsedToDate === undefined ? FIVE_YEARS_AGO : min([FIVE_YEARS_AGO, parsedToDate])}
    />
  );
};

// https://nav-it.slack.com/archives/G01CTUC8LSU/p1670942880406489?thread_ts=1670942111.313009&cid=G01CTUC8LSU
const ALMOST_ONE_YEAR_AGO = subDays(new Date(), 360);
const TWO_YEARS_AGO = subYears(new Date(), 2);
const FIVE_YEARS_AGO = subYears(new Date(), 5);
