import { useCanEdit } from '@app/hooks/use-can-edit';
import { useRegistrering } from '@app/hooks/use-registrering';
import { useSetMulighetIsBasedOnJournalpostMutation } from '@app/redux/api/registreringer/mutations';
import { Checkbox } from '@navikt/ds-react';
import type { ChangeEventHandler } from 'react';

interface Props {
  className?: string;
}

export const FraJournalpostToggle = ({ className }: Props) => {
  const { mulighetIsBasedOnJournalpost, id } = useRegistrering();
  const [setMulighetBasedOnJournalpost, { isLoading }] = useSetMulighetIsBasedOnJournalpostMutation();
  const canEdit = useCanEdit();

  const onChange: ChangeEventHandler<HTMLInputElement> = ({ target }) => {
    if (mulighetIsBasedOnJournalpost === target.checked) {
      return;
    }

    setMulighetBasedOnJournalpost({ mulighetIsBasedOnJournalpost: target.checked, id });
  };

  return (
    <Checkbox
      className={className}
      size="small"
      checked={mulighetIsBasedOnJournalpost}
      onChange={onChange}
      disabled={!canEdit || isLoading}
    >
      Fra journalpost
    </Checkbox>
  );
};
