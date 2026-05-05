export const ACTION_LABELS: Record<string, string> = {
  GENERATE_LESSON_PLAN: "Plano de aula criado",
  GENERATE_LESSON_PLAN_FAILED: "Falha na criação do plano de aula",
  UPDATE_LESSON_PLAN: "Editou plano de aula",
  DELETE_LESSON_PLAN: "Excluiu plano de aula",
  GENERATE_ACTIVITY: "Atividade avaliativa criada",
  GENERATE_ACTIVITY_FAILED: "Falha na criação da atividade avaliativa",
  UPDATE_ACTIVITY: "Editou atividade avaliativa",
  DELETE_ACTIVITY: "Excluiu atividade avaliativa",
  GENERATE_SLIDES: "Slides criados",
  GENERATE_SLIDES_FAILED: "Falha na criação dos slides",
  UPDATE_SLIDES: "Editou slides",
  DELETE_SLIDES: "Excluiu slides",
  SET_GLOBAL_LIMIT: "Atualizou limite global",
};

export const ENTITY_LABELS: Record<string, string> = {
  PLANO_AULA: "Plano de aula",
  ATIVIDADE_AVALIATIVA: "Atividade avaliativa",
  SLIDE: "Slides",
  SISTEMA: "Configuração do sistema",
  DISCIPLINA: "Disciplina",
  UNIDADE: "Unidade",
};

export const QUICK_ACTIONS = [
  { value: "GENERATE_LESSON_PLAN", label: "Plano de aula criado", entity: "PLANO_AULA" },
  { value: "UPDATE_LESSON_PLAN", label: "Plano editado", entity: "PLANO_AULA" },
  { value: "DELETE_LESSON_PLAN", label: "Plano excluído", entity: "PLANO_AULA" },
  { value: "GENERATE_ACTIVITY", label: "Atividade avaliativa criada", entity: "ATIVIDADE_AVALIATIVA" },
  { value: "UPDATE_ACTIVITY", label: "Atividade avaliativa editada", entity: "ATIVIDADE_AVALIATIVA" },
  { value: "DELETE_ACTIVITY", label: "Atividade avaliativa excluída", entity: "ATIVIDADE_AVALIATIVA" },
  { value: "GENERATE_SLIDES", label: "Slides criados", entity: "SLIDE" },
  { value: "UPDATE_SLIDES", label: "Slides editados", entity: "SLIDE" },
  { value: "DELETE_SLIDES", label: "Slides excluídos", entity: "SLIDE" },
  { value: "GENERATE_LESSON_PLAN_FAILED", label: "Falha na criação do plano de aula", entity: "PLANO_AULA" },
  { value: "GENERATE_ACTIVITY_FAILED", label: "Falha na criação da atividade avaliativa", entity: "ATIVIDADE_AVALIATIVA" },
  { value: "GENERATE_SLIDES_FAILED", label: "Falha na criação dos slides", entity: "SLIDE" },
  { value: "SET_GLOBAL_LIMIT", label: "Limite atualizado", entity: "SISTEMA" },
  { value: "CREATE_USER", label: "Usuário cadastrado", entity: "SISTEMA" },
  { value: "UPDATE_USER", label: "Usuário atualizado", entity: "SISTEMA" },
  { value: "DEACTIVATE_USER", label: "Usuário desativado", entity: "SISTEMA" },
  { value: "REACTIVATE_USER", label: "Usuário reativado", entity: "SISTEMA" },
  { value: "CREATE_SUBJECT", label: "Disciplina criada", entity: "DISCIPLINA" },
  { value: "UPDATE_SUBJECT", label: "Disciplina editada", entity: "DISCIPLINA" },
  { value: "DELETE_SUBJECT", label: "Disciplina excluída", entity: "DISCIPLINA" },
  { value: "GENERATE_UNITS", label: "Unidades geradas", entity: "UNIDADE" },
  { value: "GENERATE_UNITS_FAILED", label: "Falha na geração de unidades", entity: "UNIDADE" },
  { value: "CREATE_UNIT", label: "Unidade criada", entity: "UNIDADE" },
  { value: "UPDATE_UNIT", label: "Unidade editada", entity: "UNIDADE" },
  { value: "DELETE_UNIT", label: "Unidade excluída", entity: "UNIDADE" },
];

export const QUICK_ENTITIES = [
  { value: "PLANO_AULA", label: "Plano de aula" },
  { value: "ATIVIDADE_AVALIATIVA", label: "Atividade" },
  { value: "SLIDE", label: "Slides" },
  { value: "SISTEMA", label: "Sistema" },
];

export type ActionOption = {
  value: string;
  label: string;
  entity: string;
};

export type GroupedActionOption = {
  entityKey: string;
  label: string;
  options: ActionOption[];
};