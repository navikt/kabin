import { getKlagerTitle } from '@app/functions/get-klager-name';
import { InfoItem, NavEmployee, Part } from '@app/pages/status/common-components';
import { DateInfoItem, getDifference } from '@app/pages/status/date';
import { getDuration } from '@app/pages/status/duration';
import { Journalpost } from '@app/pages/status/journalpost';
import { StyledCard } from '@app/pages/status/layout';
import { Mulighet } from '@app/pages/status/mulighet';
import { Svarbrev } from '@app/pages/status/svarbrev';
import { UploadedDocuments } from '@app/pages/status/uploaded-documents';
import { Source } from '@app/redux/api/registreringer/types';
import { type RegistreringType, SaksTypeEnum } from '@app/types/common';
import type { IStatus } from '@app/types/status';
import { parseISO } from 'date-fns';

interface Props {
  status: IStatus;
  behandlingId: string;
}

const getJournalpostTitle = (typeId: RegistreringType): string => {
  switch (typeId) {
    case SaksTypeEnum.KLAGE:
      return 'Valgt journalpost';
    case SaksTypeEnum.ANKE:
    case SaksTypeEnum.ANKE_AFTER_2027:
      return 'Journalført anke';
    case SaksTypeEnum.OMGJØRINGSKRAV:
      return 'Journalført omgjøringskrav';
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK:
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027:
      return 'Journalført begjæring om gjenopptak';
  }
};

const getMulighetTitle = (typeId: RegistreringType): string => {
  switch (typeId) {
    case SaksTypeEnum.KLAGE:
    case SaksTypeEnum.ANKE:
    case SaksTypeEnum.ANKE_AFTER_2027:
    case SaksTypeEnum.OMGJØRINGSKRAV:
      return 'Valgt vedtak';
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK:
    case SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027:
      return 'Valgt kjennelse';
  }
};

export const StatusDetails = ({ status, behandlingId }: Props) => {
  const {
    typeId,
    source,
    journalpost,
    uploadedDocuments,
    mottattKlageinstans,
    frist,
    klager,
    fullmektig,
    tildeltSaksbehandler,
    svarbrev,
    saksnummer,
    fagsystemId,
    sakenGjelder,
    vedtakDate,
    ytelseId,
    varsletFrist,
    varsletFristUnits,
    varsletFristUnitTypeId,
  } = status;
  const journalpostTitle = getJournalpostTitle(typeId);
  const klagerTitle = getKlagerTitle(typeId);
  const mulighetTitle = getMulighetTitle(typeId);

  const mottattKlageinstansDate = parseISO(mottattKlageinstans);

  return (
    <>
      {source === Source.JOURNALPOST ? (
        <Journalpost title={journalpostTitle} journalpost={journalpost} />
      ) : (
        <UploadedDocuments uploadedDocuments={uploadedDocuments} />
      )}

      <StyledCard title="Saksinfo" gridArea="case" titleSize="medium">
        {typeId === SaksTypeEnum.KLAGE ? (
          <DateInfoItem label="Mottatt vedtaksinstans" date={status.mottattVedtaksinstans} />
        ) : null}
        <DateInfoItem label="Mottatt Nav klageinstans" date={mottattKlageinstans} />
        <DateInfoItem label="Frist" date={frist}>
          {getDifference(mottattKlageinstansDate, parseISO(frist))}
        </DateInfoItem>

        {typeId === SaksTypeEnum.ANKE_AFTER_2027 ? null : (
          <DateInfoItem label="Varslet frist" date={varsletFrist}>
            {varsletFristUnits === null || varsletFristUnitTypeId === null
              ? undefined
              : getDuration(varsletFristUnits, varsletFristUnitTypeId)}
          </DateInfoItem>
        )}

        {typeId === SaksTypeEnum.ANKE_AFTER_2027 ? (
          <InfoItem label="Saksnummer hos Trygderetten">{status.trygderettenSaksnummer}</InfoItem>
        ) : null}

        <Part title={klagerTitle} part={klager} />
        <Part title="Fullmektig" part={fullmektig} />
        <NavEmployee title="Tildelt saksbehandler" employee={tildeltSaksbehandler} />
      </StyledCard>

      <Mulighet
        title={mulighetTitle}
        saksnummer={saksnummer}
        fagsystemId={fagsystemId}
        sakenGjelder={sakenGjelder}
        mulighetDate={
          typeId === SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK || typeId === SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027
            ? status.kjennelseMottatt
            : vedtakDate
        }
        ytelseId={ytelseId}
        mulighetDateLabel={
          typeId === SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK || typeId === SaksTypeEnum.BEGJÆRING_OM_GJENOPPTAK_AFTER_2027
            ? 'Kjennelsesdato'
            : 'Vedtaksdato'
        }
      />

      {svarbrev === null ? null : <Svarbrev svarbrev={svarbrev} behandlingId={behandlingId} />}
    </>
  );
};
