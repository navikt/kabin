import { StatusDetails } from '@app/pages/status/details';
import { StatusHeading } from '@app/pages/status/heading';
import { DataContainer, LoadingContainer, StyledLoader } from '@app/pages/status/layout';
import type { FinishedRegistrering } from '@app/redux/api/registreringer/types';
import { useGetStatusQuery } from '@app/redux/api/status';
import type { IStatus } from '@app/types/status';
import { LocalAlert } from '@navikt/ds-react';

interface Props {
  registrering: FinishedRegistrering;
  alertText: string;
  headingText: string;
}

export const Status = ({ registrering, alertText, headingText }: Props) => {
  const { id, behandlingId } = registrering;
  const { data, isLoading, isError } = useGetStatusQuery(behandlingId);
  const Container = isLoading || data === undefined ? LoadingContainer : DataContainer;

  return (
    <main className="w-full max-w-300 pt-4">
      <StatusHeading alertText={alertText} headingText={headingText} behandlingId={behandlingId} registreringId={id} />
      <Container>
        <DetailsLoader data={data} isLoading={isLoading} isError={isError} behandlingId={behandlingId} />
      </Container>
    </main>
  );
};

interface DetailsLoaderProps {
  data: IStatus | undefined;
  isLoading: boolean;
  isError: boolean;
  behandlingId: string;
}

const DetailsLoader = ({ isLoading, isError, data, behandlingId }: DetailsLoaderProps) => {
  if (isError) {
    return (
      <LocalAlert status="error" size="small">
        <LocalAlert.Header>
          <LocalAlert.Title>Kunne ikke hente status</LocalAlert.Title>
        </LocalAlert.Header>
      </LocalAlert>
    );
  }

  if (isLoading || data === undefined) {
    return <StyledLoader size="3xlarge" title="Laster behandling..." />;
  }

  return <StatusDetails status={data} behandlingId={behandlingId} />;
};
