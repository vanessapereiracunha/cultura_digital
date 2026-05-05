import Modal from '../overlay/Modal';
import PrimaryButton from '../forms/PrimaryButton';
import FormError from '../forms/FormError';

interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  title: string;
  submitLabel?: string;
  isLoading?: boolean;
  error?: string;
  children: React.ReactNode;
}

export default function FormModal({
  isOpen,
  onClose,
  onSubmit,
  title,
  submitLabel = 'Salvar',
  isLoading = false,
  error,
  children,
}: FormModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        {children}
        
        <FormError message={error} />
        
        <div className="flex gap-3 justify-end pt-4">
          <PrimaryButton 
            onClick={onSubmit} 
            disabled={isLoading} 
            className="!w-auto px-4 py-2"
          >
            {isLoading ? (
              <span className="inline-flex items-center justify-center gap-2" aria-label="Carregando">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Salvando...
              </span>
            ) : (
              submitLabel
            )}
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}