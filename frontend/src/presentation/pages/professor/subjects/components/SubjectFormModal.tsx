import FormModal from '../../../../components/common/FormModal';
import FormField from '../../../../components/forms/FormField';
import { DISCIPLINE_CATALOG, getAreaFromDisciplineName } from '../../../../../shared/disciplineCatalog';

interface SubjectFormData {
  nome: string;
  area_ensino: string;
  serie: string;
  descricao: string;
}

interface SubjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  formData: SubjectFormData;
  onChange: (field: keyof SubjectFormData, value: string) => void;
  availableDisciplines: string[];
  isLoading?: boolean;
  error?: string;
  mode: 'create' | 'edit';
}

const opcoesSeries = [
  {
    label: 'Ensino Fundamental - Anos Iniciais',
    options: [
      { label: '1º Ano', value: '1º Ano Fundamental' },
      { label: '2º Ano', value: '2º Ano Fundamental' },
      { label: '3º Ano', value: '3º Ano Fundamental' },
      { label: '4º Ano', value: '4º Ano Fundamental' },
      { label: '5º Ano', value: '5º Ano Fundamental' },
    ],
  },
  {
    label: 'Ensino Fundamental - Anos Finais',
    options: [
      { label: '6º Ano', value: '6º Ano Fundamental' },
      { label: '7º Ano', value: '7º Ano Fundamental' },
      { label: '8º Ano', value: '8º Ano Fundamental' },
      { label: '9º Ano', value: '9º Ano Fundamental' },
    ],
  },
  {
    label: 'Ensino Médio',
    options: [
      { label: '1ª Série', value: '1ª Série Ensino Médio' },
      { label: '2ª Série', value: '2ª Série Ensino Médio' },
      { label: '3ª Série', value: '3ª Série Ensino Médio' },
    ],
  },
];

export function SubjectFormModal({
  isOpen,
  onClose,
  onSubmit,
  formData,
  onChange,
  availableDisciplines,
  isLoading = false,
  error,
  mode,
}: SubjectFormModalProps) {
  const availableDisciplineSet = new Set(availableDisciplines);
  const derivedArea = getAreaFromDisciplineName(formData.nome);
  const groupedDisciplines = DISCIPLINE_CATALOG.map((group) => ({
    ...group,
    options: group.options.filter((discipline) => availableDisciplineSet.has(discipline)),
  })).filter((group) => group.options.length > 0);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onSubmit}
      title={mode === 'create' ? 'Nova Disciplina' : 'Editar Disciplina'}
      submitLabel={mode === 'create' ? 'Criar Disciplina' : 'Salvar'}
      isLoading={isLoading}
      error={error}
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="serie" className="text-sm font-medium text-slate-700">
            Ano letivo
          </label>
          <select
            id="serie"
            value={formData.serie}
            onChange={(event) => onChange('serie', event.target.value)}
            required
            className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Selecione uma série</option>
            {opcoesSeries.map((grupo) => (
              <optgroup key={grupo.label} label={grupo.label}>
                {grupo.options.map((opcao) => (
                  <option key={opcao.value} value={opcao.value}>
                    {opcao.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="nome" className="text-sm font-medium text-slate-700">
            Disciplina
          </label>
          <select
            id="nome"
            value={formData.nome}
            onChange={(event) => onChange('nome', event.target.value)}
            required
            disabled={availableDisciplines.length === 0}
            className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">{availableDisciplines.length === 0 ? 'Nenhuma disciplina autorizada' : 'Selecione uma disciplina'}</option>
            {groupedDisciplines.map((grupo) => (
              <optgroup key={grupo.label} label={grupo.label}>
                {grupo.options.map((disciplina) => (
                  <option key={disciplina} value={disciplina}>
                    {disciplina}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {availableDisciplines.length === 0 ? (
            <p className="text-xs text-red-600">Seu cadastro ainda não possui disciplinas autorizadas.</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="area_ensino" className="text-sm font-medium text-slate-700">
            Área da disciplina
          </label>
          <input
            id="area_ensino"
            value={derivedArea || formData.area_ensino}
            readOnly
            required
            placeholder="Selecione uma disciplina para definir a área"
            className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <FormField
        id="descricao"
        label="Assunto (Opcional)"
        type="text"
        value={formData.descricao}
        onChange={(value) => onChange('descricao', value)}
        placeholder=" "
      />
    </FormModal>
  );
}