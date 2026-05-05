import Modal from "../../../../components/overlay/Modal";
import type { AuditLogItem } from "../hooks/useAuditLogs";
import { actionLabel, buildSimpleLogSentence, entityLabel, formatTimestamp, getStatusColorClasses, profileLabel, summarizeChange } from "../utils";

type Props = {
  selectedLog: AuditLogItem | null;
  onClose: () => void;
};

export default function AuditDetailsModal({ selectedLog, onClose }: Props) {
  const colors = selectedLog ? getStatusColorClasses(selectedLog.details, selectedLog.action) : null;

  return (
    <Modal
      isOpen={Boolean(selectedLog)}
      onClose={onClose}
      title="Detalhes do evento"
      size="lg"
    >
      {selectedLog && colors ? (
        <div className="space-y-4">
          <div className={`rounded-lg border ${colors.border} ${colors.bg} p-3 text-sm text-slate-800`}>
            <p className="leading-relaxed">{buildSimpleLogSentence(selectedLog)}</p>
            {summarizeChange(selectedLog.details) ? (
              <p className="mt-1 text-xs text-slate-600">{summarizeChange(selectedLog.details)}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 md:grid-cols-2">
            <p><span className="font-semibold">Usuário:</span> {selectedLog.user?.name || selectedLog.userId}</p>
            <p><span className="font-semibold">E-mail:</span> {selectedLog.user?.email || "-"}</p>
            <p><span className="font-semibold">Perfil:</span> {profileLabel(selectedLog.profile)}</p>
            <p><span className="font-semibold">Quando:</span> {formatTimestamp(selectedLog.timestamp)}</p>
            <p><span className="font-semibold">Ação:</span> {actionLabel(selectedLog.action)}</p>
            <p><span className="font-semibold">Área:</span> {entityLabel(selectedLog.entity)}</p>
            <p><span className="font-semibold">Código da ação:</span> {selectedLog.action}</p>
            <p><span className="font-semibold">Código da área:</span> {selectedLog.entity}</p>
            <p className="md:col-span-2"><span className="font-semibold">ID da entidade:</span> {selectedLog.entityId || "-"}</p>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-800">Detalhes técnicos completos</h3>
            <pre className="max-h-[320px] overflow-auto rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
              {JSON.stringify(selectedLog.details || {}, null, 2)}
            </pre>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
