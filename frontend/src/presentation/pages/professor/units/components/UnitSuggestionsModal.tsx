import Modal from '../../../../components/overlay/Modal';
import PrimaryButton from '../../../../components/forms/PrimaryButton';
import FormError from '../../../../components/forms/FormError';

interface UnitSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: () => void;
  suggestions: Array<{ id: string; tema: string; descricao?: string }>;
  selectedSuggestions: Set<string>;
  onToggleSuggestion: (id: string) => void;
  isImporting?: boolean;
  error?: string;
}

export function UnitSuggestionsModal({
  isOpen,
  onClose,
  onImport,
  suggestions,
  selectedSuggestions,
  onToggleSuggestion,
  isImporting = false,
  error,
}: UnitSuggestionsModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Sugestões de Unidades (IA)" size="lg">
      <div className="space-y-4">
        {!suggestions || suggestions.length === 0 ? (
          <p className="text-slate-600 text-center py-8">
            Nenhuma sugestão disponível no momento.
          </p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {suggestions.map((suggestion) => (
              <div
                key={suggestion.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedSuggestions.has(suggestion.id)
                    ? 'border-primary bg-primary/5'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                onClick={() => onToggleSuggestion(suggestion.id)}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedSuggestions.has(suggestion.id)}
                    onClick={(event) => event.stopPropagation()}
                    onChange={() => onToggleSuggestion(suggestion.id)}
                    className="h-4 w-4"
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900">{suggestion.tema}</h4>
                    {suggestion.descricao && (
                      <p className="text-sm text-slate-600 mt-1">{suggestion.descricao}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <FormError message={error} />

        <div className="flex gap-3 justify-end pt-4 border-t">
          <PrimaryButton
            onClick={onImport}
            disabled={isImporting || selectedSuggestions.size === 0}
            className="!w-auto px-4 py-2"
          >
            {isImporting
              ? 'Importando...'
              : `Importar ${selectedSuggestions.size} ${
                  selectedSuggestions.size === 1 ? 'unidade' : 'unidades'
                }`}
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}