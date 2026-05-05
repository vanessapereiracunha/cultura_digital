import { Breadcrumb } from '../../components/Breadcrumb';
import PrimaryButton from '../../../../components/forms/PrimaryButton';
import FormError from '../../../../components/forms/FormError';

type Props = {
  subjectName: string;
  globalError: string;
  isSuggesting: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  isCreateModalOpen: boolean;
  isEditModalOpen: boolean;
  isImportingSuggestions: boolean;
  isManualCreationBlocked: boolean;
  costFeedback: number | null;
  onSuggest: () => void;
  onCreate: () => void;
};

export default function ProfessorUnitsHeader({
  subjectName,
  globalError,
  isSuggesting,
  isCreating,
  isUpdating,
  isDeleting,
  isCreateModalOpen,
  isEditModalOpen,
  isImportingSuggestions,
  isManualCreationBlocked,
  costFeedback,
  onSuggest,
  onCreate,
}: Props) {
  return (
    <div className="mb-8 md:mb-10">
      <div className="mb-3">
        <Breadcrumb
          items={[
            { label: 'Disciplinas', path: '/subjects' },
            { label: subjectName },
            { label: 'Unidades', isActive: true },
          ]}
        />
      </div>

      <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-deep-blue md:text-4xl">Unidades da Disciplina</h1>
          <p className="mt-1 max-w-2xl text-slate-600">Gerencie as unidades e organize os materiais de cada tema.</p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:flex xl:flex-wrap xl:justify-end">
          <div className="relative w-full xl:w-auto">
            <PrimaryButton
              onClick={onSuggest}
              disabled={isSuggesting || isCreating || isUpdating || isDeleting || isCreateModalOpen || isEditModalOpen || isImportingSuggestions}
              className="!w-full px-4 py-2.5 text-sm xl:!w-auto"
            >
              {isSuggesting ? 'Gerando...' : 'Sugerir com IA'}
            </PrimaryButton>
            {costFeedback !== null && (
              <span className="absolute -right-2 -top-3 animate-bounce rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white shadow-sm">
                {costFeedback}
              </span>
            )}
          </div>

          <PrimaryButton
            onClick={onCreate}
            disabled={isManualCreationBlocked}
            className="!w-full px-4 py-2.5 text-sm xl:!w-auto"
          >
            Nova Unidade
          </PrimaryButton>
        </div>
      </div>

      <div className="mt-2">
        <FormError message={globalError} />
      </div>
    </div>
  );
}
