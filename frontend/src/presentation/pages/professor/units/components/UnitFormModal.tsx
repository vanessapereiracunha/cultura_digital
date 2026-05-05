import FormModal from '../../../../components/common/FormModal';
import FormField from '../../../../components/forms/FormField';

interface UnitFormData {
  tema: string;
  descricao: string;
}

interface UnitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  formData: UnitFormData;
  onChange: (field: keyof UnitFormData, value: string) => void;
  isLoading?: boolean;
  error?: string;
  mode: 'create' | 'edit';
}

export function UnitFormModal({
  isOpen,
  onClose,
  onSubmit,
  formData,
  onChange,
  isLoading = false,
  error,
  mode,
}: UnitFormModalProps) {
  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onSubmit}
      title={mode === 'create' ? 'Nova Unidade' : 'Editar Unidade'}
      submitLabel={mode === 'create' ? 'Criar Unidade' : 'Salvar'}
      isLoading={isLoading}
      error={error}
    >
      <FormField
        id="tema"
        label="Tema"
        type="text"
        value={formData.tema}
        onChange={(value) => onChange('tema', value)}
        placeholder="Ex: Frações e Números Decimais"
        required
      />

      <FormField
        id="descricao"
        label="Descrição (opcional)"
        type="text"
        value={formData.descricao}
        onChange={(value) => onChange('descricao', value)}
        placeholder="Detalhes sobre o que será abordado nesta unidade"
      />
    </FormModal>
  );
}