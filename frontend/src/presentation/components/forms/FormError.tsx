import { useEffect, useRef } from "react";
import { emitFriendlyError, isServiceOutageMessage, normalizeErrorMessage } from "../../utils/friendlyErrorBus";

interface FormErrorProps {
  message?: string;
  showInline?: boolean;
  emitGlobal?: boolean;
}

export default function FormError({ message, showInline = true, emitGlobal = true }: FormErrorProps) {
  const previousMessageRef = useRef<string>("");
  const normalizedMessage = message ? normalizeErrorMessage(message) : "";
  const hideInlineForServiceOutage = isServiceOutageMessage(normalizedMessage);

  useEffect(() => {
    if (!emitGlobal) return;
    if (!normalizedMessage || normalizedMessage === previousMessageRef.current) return;

    previousMessageRef.current = normalizedMessage;
    emitFriendlyError({
      title: "Não foi possível concluir a ação",
      message: normalizedMessage,
    });
  }, [emitGlobal, normalizedMessage]);

  if (!normalizedMessage || !showInline || hideInlineForServiceOutage) return null;

  return (
    <div role="alert" aria-live="polite" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
      {normalizedMessage}
    </div>
  );
}