export interface DisciplineCatalogGroup {
  label: string;
  options: string[];
}

export const DISCIPLINE_CATALOG: DisciplineCatalogGroup[] = [
  {
    label: "Linguagens",
    options: ["Língua Portuguesa", "Inglês", "Artes", "Educação Física"],
  },
  {
    label: "Ciências Humanas",
    options: ["História", "Geografia", "Filosofia", "Sociologia", "Projeto de Vida"],
  },
  {
    label: "Exatas e Natureza",
    options: ["Matemática", "Ciências", "Biologia", "Física", "Química"],
  },
  {
    label: "Tecnologia",
    options: ["Cultura Digital", "Tecnologia e Inovação"],
  },
];

export const DISCIPLINE_OPTIONS = DISCIPLINE_CATALOG.flatMap((group) => group.options);

const DISCIPLINE_AREA_BY_NAME: Record<string, string> = {
  "Língua Portuguesa": "Linguagens",
  "Inglês": "Linguagens",
  "Artes": "Linguagens",
  "Educação Física": "Linguagens",
  "História": "Ciências Humanas",
  "Geografia": "Ciências Humanas",
  "Filosofia": "Ciências Humanas",
  "Sociologia": "Ciências Humanas",
  "Projeto de Vida": "Ciências Humanas",
  "Matemática": "Matemática",
  "Ciências": "Ciências da Natureza",
  "Biologia": "Ciências da Natureza",
  "Física": "Ciências da Natureza",
  "Química": "Ciências da Natureza",
  "Cultura Digital": "Tecnologia",
  "Tecnologia e Inovação": "Tecnologia",
};

export function getAreaFromDisciplineName(disciplineName: string): string {
  return DISCIPLINE_AREA_BY_NAME[disciplineName] ?? "";
}