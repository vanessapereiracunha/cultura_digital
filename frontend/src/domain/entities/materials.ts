export type MaterialStatus = "pendente" | "andamento" | "concluida";

export type LessonPlanContent = {
  titulo: string;
  duracao: string;
  serieAno: string;
  objetivos: string[];
  conteudoProgramatico: string[];
  estrategiasEnsino: string[];
  bncc: string[];
  avaliacao: string;
  recursos: string[];
  referencias: string[];
};

export type ActivityQuestion = {
  enunciado: string;
  alternativas: string[];
  correta: string;
};

export type ActivityContent = {
  title: string;
  objective: string;
  content: string;
  bnccSkills: string[];
  questions: ActivityQuestion[];
};

export type PlanoDeAula = {
  id: string;
  unidadeId: string;
  updatedAt?: string;
  conteudo: LessonPlanContent;
  downloadUrl?: string;
  filename?: string;
  dataGeracao: string;
  status: MaterialStatus;
};

export type AtividadeAvaliativa = {
  id: string;
  unidadeId: string;
  updatedAt?: string;
  conteudo: ActivityContent;
  downloadUrl?: string;
  dataGeracao: string;
  status: MaterialStatus;
};

export type Slide = {
  id: string;
  unidadeId: string;
  updatedAt?: string;
  title?: string;
  pptxUrl?: string;
  pdfUrl?: string;
  editUrl?: string;
  presentationId?: string;
  dataGeracao: string;
  status: MaterialStatus;
};

export type MaterialsBundle = {
  plano: PlanoDeAula | null;
  atividade: AtividadeAvaliativa | null;
  slides: Slide | null;
};

export const DEFAULT_LESSON_PLAN_CONTENT: LessonPlanContent = {
  titulo: "Plano de Aula",
  duracao: "50 minutos",
  serieAno: "",
  objetivos: [],
  conteudoProgramatico: [],
  estrategiasEnsino: [],
  bncc: [],
  avaliacao: "",
  recursos: [],
  referencias: [],
};

export const DEFAULT_ACTIVITY_CONTENT: ActivityContent = {
  title: "Atividade Avaliativa",
  objective: "",
  content: "",
  bnccSkills: [],
  questions: [],
};