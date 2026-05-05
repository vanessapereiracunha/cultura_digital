import { useEffect, useMemo, useState } from "react";
import Modal from "../overlay/Modal";
import {
  emitFriendlyError,
  normalizeErrorMessage,
  subscribeFriendlyError,
  type FriendlyErrorPayload,
} from "../../utils/friendlyErrorBus";

export default function FriendlyErrorModalHost() {
  const [queue, setQueue] = useState<FriendlyErrorPayload[]>([]);

  useEffect(() => {
    return subscribeFriendlyError((payload) => {
      setQueue((current) => [...current, payload]);
    });
  }, []);

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      emitFriendlyError({
        title: "Não foi possível concluir a ação",
        message: normalizeErrorMessage(event.error ?? event.message),
      });
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      emitFriendlyError({
        title: "Não foi possível concluir a ação",
        message: normalizeErrorMessage(event.reason),
      });
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  const current = queue[0];
  const pending = useMemo(() => Math.max(queue.length - 1, 0), [queue.length]);

  const handleClose = () => {
    setQueue((currentQueue) => currentQueue.slice(1));
  };

  return (
    <Modal
      isOpen={Boolean(current)}
      onClose={handleClose}
      title={current?.title ?? "Atenção"}
      size="sm"
    >
      <div className="space-y-4">
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {current?.message}
        </div>

        {pending > 0 ? (
          <p className="text-xs text-slate-500">Há mais {pending} aviso(s) para revisar.</p>
        ) : null}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg bg-deep-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-blue/90"
          >
            Entendi
          </button>
        </div>
      </div>
    </Modal>
  );
}
