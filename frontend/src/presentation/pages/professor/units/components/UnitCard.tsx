import { UnitStatusBadge } from './UnitStatusBadge';

interface UnitCardProps {
  unit: {
    id: string;
    tema: string;
    descricao?: string;
    gerado_ia?: boolean;
    atualizado_em?: string;
  };
  status?: 'pendente' | 'andamento' | 'concluida';
  isDeleting?: boolean;
  onViewMaterials: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function UnitCard({ 
  unit, 
  status = 'pendente',
  isDeleting = false,
  onViewMaterials, 
  onEdit, 
  onDelete 
}: UnitCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all flex flex-col md:flex-row overflow-hidden">
      <div className="flex-1 p-8">
        <div className="flex items-center gap-3 mb-4">
          <UnitStatusBadge status={status} />
          {unit.gerado_ia && (
            <span className="bg-deep-blue text-white text-[10px] font-bold px-2 py-1 uppercase tracking-tighter">
              IA
            </span>
          )}
        </div>
        
        <h3 className="text-xl font-bold text-slate-900 mb-3 uppercase tracking-tight">
          {unit.tema}
        </h3>
        
        {unit.descricao && (
          <p className="text-slate-600 text-sm leading-relaxed max-w-2xl mb-6">
            {unit.descricao}
          </p>
        )}
        
        <div className="flex flex-wrap items-center gap-6 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-2">
            {unit.atualizado_em
              ? new Date(unit.atualizado_em).toLocaleDateString('pt-BR')
              : 'Sem data'}
          </span>
        </div>
      </div>
      
      <div className="flex md:flex-col border-t md:border-t-0 md:border-l border-slate-100">
        <button
          onClick={onViewMaterials}
          className="flex-1 py-4 px-6 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-deep-blue hover:text-white transition-colors border-r md:border-r-0 md:border-b border-slate-100"
        >
          MATERIAIS
        </button>
        
        <button
          onClick={onEdit}
          className="flex-1 py-4 px-6 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-deep-blue hover:text-white transition-colors border-r md:border-r-0 md:border-b border-slate-100"
        >
          EDITAR
        </button>
        
        <button
          onClick={onDelete}
          disabled={isDeleting}
          className="flex-1 py-4 px-6 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-colors disabled:opacity-50"
        >
          EXCLUIR
        </button>
      </div>
    </div>
  );
}