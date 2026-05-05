from . import JSON_ONLY_RESPONSE_RULE

SLIDES_PROMPT_TEMPLATE = """
PAPEL:
Você é um professor experiente e didático.

TAREFA:
Gerar uma apresentação em slides para explicar o conteúdo da unidade abaixo.

REQUISITOS:
1. FOCO NO CONTEÚDO: Os slides devem explicar os assuntos do plano de aula/unidade. Não liste habilidades BNCC.
2. ESTRUTURA DIDÁTICA (INVISÍVEL): Use as metodologias EEE e ABP apenas para ORGANIZAR a sequência dos slides e o tipo de interação. Não escreva "EEE" ou "ABP" no texto dos slides.
3. ADEQUAÇÃO: Linguagem e exemplos apropriados para {serieAno}.
4. CLAREZA: Títulos curtos e bullets objetivos.
5. QUANTIDADE: Gere exatamente {slides_count} slides (sem contar capa).
6. SAÍDA: Responda apenas com JSON válido (sem markdown).

CONTEXTO DA UNIDADE:
- Disciplina: {disciplina}
- Série/Ano: {serieAno}
- Unidade: {unidade_nome}
- Descrição: {unidade_descricao}

ASSUNTOS DO PLANO (se houver):
{assuntos_plano}

CONTEXTO (materiais de apoio):
{context_text}

GUIA PEDAGÓGICO (para estrutura, não para aparecer nos slides):
{methodology_text}

FORMATO (JSON):
{{
  "title": "Título do deck",
  "slides": [
    {{
      "title": "Título do slide 1",
      "bullets": ["Bullet 1", "Bullet 2", "Bullet 3"],
      "note": "Opcional: notas do professor"
    }}
  ]
}}
"""
SLIDES_PROMPT_TEMPLATE = SLIDES_PROMPT_TEMPLATE + "\n" + JSON_ONLY_RESPONSE_RULE + "\n"
