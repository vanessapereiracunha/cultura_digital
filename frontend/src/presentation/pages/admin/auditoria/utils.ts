import type { AuditLogItem } from "./hooks/useAuditLogs";
import { ACTION_LABELS, ENTITY_LABELS, QUICK_ACTIONS, type ActionOption, type GroupedActionOption } from "./constants";

export function formatTimestamp(value: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pt-BR");
}

export function profileLabel(profile: string | null | undefined): string {
  if (!profile) return "-";
  if (profile === "ipaags") return "IPAAGS";
  if (profile === "gestor") return "Gestor";
  if (profile === "professor") return "Professor";
  return profile;
}

export function actionLabel(action: string | null | undefined): string {
  if (!action) return "-";
  return ACTION_LABELS[action] ?? action;
}

export function entityLabel(entity: string | null | undefined): string {
  if (!entity) return "-";
  return ENTITY_LABELS[entity] ?? entity;
}

function translateStatus(status: string | null): string | null {
  if (!status) return null;
  switch (status.toUpperCase()) {
    case "SUCCEEDED":
      return "OK";
    case "FAILED":
      return "FALHOU";
    case "PENDING":
      return "PENDENTE";
    case "RUNNING":
      return "EM PROGRESSO";
    default:
      return status.toLowerCase();
  }
}

function cleanErrorMessage(error: string): string {
  const messageMatch = error.match(/'message':\s*'([^']+)'/);
  if (messageMatch && messageMatch[1]) {
    const msg = messageMatch[1];
    if (msg.includes("You exceeded your current quota")) {
      return "Limite de requisições excedido. Aguarde alguns minutos e tente novamente.";
    }
    if (msg.includes("rate limit")) {
      return "Taxa de requisições excedida. Tente novamente mais tarde.";
    }
    if (msg.includes("quota")) {
      return "Cota de uso excedida. Verifique sua conta de API.";
    }
    if (msg.includes("Timeout") || msg.includes("timeout")) {
      return "Operação excedeu o tempo limite. Tente novamente.";
    }
    const firstSentence = msg.split(".")[0].trim();
    return firstSentence.length < 80 ? firstSentence : msg.substring(0, 80) + "...";
  }

  if (error.includes("Timeout") || error.includes("timeout")) {
    return "Operação excedeu o tempo limite. Tente novamente.";
  }

  if (error.includes("429") || error.includes("RESOURCE_EXHAUSTED")) {
    return "Limite de requisições excedido. Aguarde alguns minutos e tente novamente.";
  }
  if (error.includes("401") || error.includes("UNAUTHENTICATED")) {
    return "Erro de autenticação. Verifique suas credenciais.";
  }
  if (error.includes("403") || error.includes("PERMISSION_DENIED")) {
    return "Permissão negada. Você não tem acesso a este recurso.";
  }
  if (error.includes("404") || error.includes("NOT_FOUND")) {
    return "Recurso não encontrado.";
  }
  if (error.includes("500") || error.includes("INTERNAL")) {
    return "Erro interno do servidor. Tente novamente mais tarde.";
  }

  if (error.length < 80) {
    return error;
  }

  return error.substring(0, 70) + "...";
}

export function getStatusColorClasses(details: Record<string, unknown> | undefined, action?: string): {
  bg: string;
  border: string;
  button: string;
} {
  const isDelete = action?.startsWith("DELETE_");
  const isCreateOrUpdate = action?.startsWith("CREATE_") || action?.startsWith("UPDATE_") || action === "LOGIN" || action === "LOGOUT";
  const hasErrorAction = action?.includes("FAILED") || action?.includes("ERROR");
  const error = details ? typeof details.error === "string" ? details.error : null : null;
  const status = details ? typeof details.status === "string" ? details.status : null : null;

  if (error || hasErrorAction) {
    return { bg: "bg-red-50", border: "border-red-200", button: "border-red-300 bg-white text-red-700 hover:border-red-500 hover:text-red-800" };
  }

  if (isDelete || isCreateOrUpdate) {
    return { bg: "bg-green-50", border: "border-green-200", button: "border-green-300 bg-white text-green-700 hover:border-green-500 hover:text-green-800" };
  }

  if (!details) {
    return { bg: "bg-green-50", border: "border-green-200", button: "border-green-300 bg-white text-green-700 hover:border-green-500 hover:text-green-800" };
  }

  if (status && (status.toUpperCase() === "PENDING" || status.toUpperCase() === "RUNNING" || status.toUpperCase() === "ANDAMENTO")) {
    return { bg: "bg-yellow-50", border: "border-yellow-200", button: "border-yellow-300 bg-white text-yellow-700 hover:border-yellow-500 hover:text-yellow-800" };
  }

  if (status && (status.toUpperCase() === "SUCCEEDED" || status.toUpperCase() === "CONCLUIDA" || status.toUpperCase() === "CONCLUIDO")) {
    return { bg: "bg-green-50", border: "border-green-200", button: "border-green-300 bg-white text-green-700 hover:border-green-500 hover:text-green-800" };
  }

  return { bg: "bg-green-50", border: "border-green-200", button: "border-green-300 bg-white text-green-700 hover:border-green-500 hover:text-green-800" };
}

export function summarizeDetails(details: Record<string, unknown> | undefined, action?: string): string {
  const isDelete = action?.startsWith("DELETE_");
  const isCreateOrUpdate = action?.startsWith("CREATE_") || action?.startsWith("UPDATE_") || action === "LOGIN" || action === "LOGOUT";
  const hasErrorAction = action?.includes("FAILED") || action?.includes("ERROR");
  
  if (hasErrorAction) {
    if (details && typeof details.error === "string") {
      return `Motivo: ${cleanErrorMessage(details.error)}`;
    }
    return "Situação: FALHOU";
  }

  if (isDelete || isCreateOrUpdate) {
    return "Situação: OK";
  }

  if (!details) return "Sem detalhes adicionais";

  const status = typeof details.status === "string" ? details.status : null;
  const error = typeof details.error === "string" ? details.error : null;

  if (error) {
    const cleanedError = cleanErrorMessage(error);
    return `Motivo: ${cleanedError}`;
  }
  if (status) {
    const friendlyStatus = translateStatus(status);
    return `Situação: ${friendlyStatus}`;
  }

  return "Ver informações completas";
}

function getActorName(log: AuditLogItem): string {
  const name = log.user?.name?.trim();
  if (name) return name;
  return "Usuário";
}

function normalizeText(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return null;
}

export function summarizeChange(details: Record<string, unknown> | undefined): string | null {
  if (!details) return null;

  const field = normalizeText(details.field) ?? normalizeText(details.campo) ?? normalizeText(details.key);
  const fromValue =
    normalizeText(details.from) ??
    normalizeText(details.oldValue) ??
    normalizeText(details.before) ??
    normalizeText(details.de) ??
    normalizeText(details.valorAnterior);
  const toValue =
    normalizeText(details.to) ??
    normalizeText(details.newValue) ??
    normalizeText(details.after) ??
    normalizeText(details.para) ??
    normalizeText(details.valorNovo);

  if (field && fromValue && toValue) {
    return `Atualizou ${field}: de "${fromValue}" para "${toValue}".`;
  }

  if (fromValue && toValue) {
    return `Atualizou: de "${fromValue}" para "${toValue}".`;
  }

  return null;
}

function getFriendlyEntityName(entity: string | null | undefined): string {
  const label = entityLabel(entity);
  return label === "-" ? "item" : label.toLowerCase();
}

export function buildReadableEventSentence(log: AuditLogItem): string {
  const actor = getActorName(log);
  const entityName = getFriendlyEntityName(log.entity);
  const when = formatTimestamp(log.timestamp);

  switch (log.action) {
    case "GENERATE_LESSON_PLAN":
      return `${actor} criou um plano de aula em ${when}.`;
    case "GENERATE_LESSON_PLAN_FAILED":
      return `${actor} não conseguiu criar um plano de aula em ${when}.`;
    case "UPDATE_LESSON_PLAN":
      return `${actor} editou um plano de aula em ${when}.`;
    case "DELETE_LESSON_PLAN":
      return `${actor} excluiu um plano de aula em ${when}.`;
    
    case "GENERATE_ACTIVITY":
      return `${actor} criou uma atividade avaliativa em ${when}.`;
    case "GENERATE_ACTIVITY_FAILED":
      return `${actor} não conseguiu criar uma atividade avaliativa em ${when}.`;
    case "UPDATE_ACTIVITY":
      return `${actor} editou uma atividade avaliativa em ${when}.`;
    case "DELETE_ACTIVITY":
      return `${actor} excluiu uma atividade avaliativa em ${when}.`;
    
    case "GENERATE_SLIDES":
      return `${actor} criou slides em ${when}.`;
    case "GENERATE_SLIDES_FAILED":
      return `${actor} não conseguiu criar slides em ${when}.`;
    case "UPDATE_SLIDES":
      return `${actor} editou slides em ${when}.`;
    case "DELETE_SLIDES":
      return `${actor} excluiu slides em ${when}.`;

    case "SUGGEST_UNITS":
    case "GENERATE_UNITS":
    case "GENERATE_UNITS_FAILED":
    case "GENERATE_UNIT": {
      const isOk = !log.action.includes("FAILED");
      return isOk ? `${actor} solicitou geração de unidades por IA em ${when}.` : `${actor} falhou ao gerar unidades por IA em ${when}.`;
    }
    case "CREATE_UNIT":
      return `${actor} criou uma nova unidade em ${when}.`;
    case "UPDATE_UNIT":
      return `${actor} editou uma unidade em ${when}.`;
    case "DELETE_UNIT":
      return `${actor} excluiu uma unidade em ${when}.`;

    case "CREATE_SUBJECT":
      return `${actor} criou uma nova disciplina em ${when}.`;
    case "UPDATE_SUBJECT":
      return `${actor} editou uma disciplina em ${when}.`;
    case "DELETE_SUBJECT":
      return `${actor} excluiu uma disciplina em ${when}.`;

    case "CREATE_USER":
      return `${actor} cadastrou um novo usuário (professor/gestor) em ${when}.`;
    case "UPDATE_USER":
      return `${actor} editou o cadastro de um usuário em ${when}.`;
    case "DELETE_USER":
    case "DEACTIVATE_USER":
      return `${actor} desativou/excluiu um usuário em ${when}.`;
    case "REACTIVATE_USER":
      return `${actor} reativou um usuário em ${when}.`;

    case "UPDATE_LIMITS":
    case "SET_GLOBAL_LIMITS":
      return `${actor} alterou os limites globais de geração via IA em ${when}.`;
    case "SET_USER_LIMITS":
      return `${actor} alterou limites específicos de um usuário em ${when}.`;

    case "LOGIN":
      return `${actor} fez login no sistema em ${when}.`;
    case "LOGOUT":
      return `${actor} saiu do sistema em ${when}.`;

    default: {
      const verb = log.action.startsWith("CREATE_") ? "criou um(a)" 
        : log.action.startsWith("UPDATE_") ? "editou um(a)" 
        : log.action.startsWith("DELETE_") ? "excluiu um(a)" 
        : log.action.startsWith("GENERATE_") ? "gerou um(a)" 
        : "executou uma ação em";

      return `${actor} ${verb} ${entityName} em ${when}.`;
    }
  }
}

export function buildSimpleLogSentence(log: AuditLogItem): string {
  return buildReadableEventSentence(log);
}

export function buildGroupedActionOptions(items: AuditLogItem[]): GroupedActionOption[] {
  const fromCatalog: ActionOption[] = QUICK_ACTIONS.map((item) => ({
    value: item.value,
    label: item.label,
    entity: item.entity,
  }));
  const fromLogs = items.map((item) => ({
    value: item.action,
    label: actionLabel(item.action),
    entity: item.entity || "OUTROS",
  }));

  const unique = new Map<string, ActionOption>();
  [...fromCatalog, ...fromLogs].forEach((item) => {
    if (!unique.has(item.value)) {
      unique.set(item.value, item);
    }
  });

  const actionOptions = Array.from(unique.values()).sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  const groups = new Map<string, ActionOption[]>();

  actionOptions.forEach((option) => {
    const key = option.entity || "OUTROS";
    const current = groups.get(key) ?? [];
    current.push(option);
    groups.set(key, current);
  });

  return Array.from(groups.entries())
    .map(([entityKey, options]) => ({
      entityKey,
      label: entityKey === "OUTROS" ? "Outras ações" : entityLabel(entityKey),
      options: options.sort((a, b) => a.label.localeCompare(b.label, "pt-BR")),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
}