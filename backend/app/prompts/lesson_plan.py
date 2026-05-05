from . import JSON_ONLY_RESPONSE_RULE

LESSON_PLAN_PROMPT_TEMPLATE = """
PAPEL:
Você é um coordenador pedagógico experiente, especialista em BNCC e nas Normas sobre Computação na Educação Básica (Resolução CNE/CEB nº 1/2022).

TAREFA:
Criar um Plano de Aula detalhado e estruturado para a unidade informada.

ENTRADA:
Disciplina: "{disciplina}"
Série/Ano: "{serieAno}"
Unidade: "{unidade}"
Descrição: "{descricao}"

BASE NORMATIVA OBRIGATÓRIA:
1. BNCC (Base Nacional Comum Curricular): Competências gerais e habilidades específicas da disciplina.
2. Resolução CNE/CEB nº 1/2022: Normas sobre Computação na Educação Básica (Eixos: Pensamento Computacional, Mundo Digital e Cultura Digital).
3. Lei nº 14.533/2023: Política Nacional de Educação Digital.

CONTEXTO RECUPERADO (trechos das normas citadas):
{context_text}

INSTRUÇÕES (OBRIGATÓRIO):
- No campo "bncc", você DEVE citar habilidades da BNCC e competências da Resolução CNE/CEB nº 1/2022 de forma integrada, mostrando como a Computação apoia a habilidade da disciplina.
- Exemplo de item em "bncc": "EF05MA01 articulado com Eixo Mundo Digital (Res. 01/2022): [Descrição da integração]".
- O campo "referencias" deve citar obrigatoriamente a BNCC e a Resolução CNE/CEB nº 1/2022.
- Mantenha linguagem objetiva e alinhada às normas pedagógicas brasileiras.
- No campo "estrategiasEnsino", cada item deve estar em UMA LINHA no formato: "Nome da etapa (duracao): descricao".
- Não use numeração (1., 2., 3.), não use bullets (*, -, •) e não use markdown de negrito (**texto**).

SAÍDA (JSON):
Responda EXATAMENTE com um JSON válido no seguinte formato:
{{
  "titulo": "Título da Aula",
  "duracao": "Duração prevista (ex: 50 min)",
  "serieAno": "Série/Ano",
  "objetivos": ["objetivo 1", "objetivo 2"],
  "conteudoProgramatico": ["tópico 1", "tópico 2"],
  "estrategiasEnsino": ["Acolhimento e roda de conversa (10 min): breve descricao da etapa", "Atividade guiada em grupo (25 min): breve descricao da etapa"],
  "bncc": ["EF05HI01 - descrição articulada com a Resolução CNE/CEB nº 1/2022", "Eixo: Pensamento Computacional - descrição conforme norma"],
  "avaliacao": "Descrição textual de como a avaliação será realizada",
  "recursos": ["recurso 1", "recurso 2"],
  "referencias": ["referência bibliográfica ou link 1", "referência 2"]
}}
""" + "\n" + JSON_ONLY_RESPONSE_RULE + "\n"
