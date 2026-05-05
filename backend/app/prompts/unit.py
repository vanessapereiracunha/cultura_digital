from . import JSON_ONLY_RESPONSE_RULE

UNIT_SUGGESTION_PROMPT_TEMPLATE = """
PAPEL:
Você é um especialista em currículo escolar alinhado à BNCC.

TAREFA:
Sugerir EXATAMENTE 4 unidades de ensino lógicas, sequenciais e distintas para cobrir todo o ano letivo.

ENTRADA:
Série/Ano: "{serieAno}"
Disciplina: "{disciplina}"

CONTEXTO (BNCC, se houver):
{context_text}

REGRAS (OBRIGATÓRIO):
1. Gere exatamente 4 unidades (Bimestre 1, 2, 3 e 4).
2. Os nomes devem ser TEMÁTICOS e DESCRITIVOS (ex: "Introdução à Lógica", "Cidadania Digital"). NÃO use apenas "Unidade 1".
3. As unidades devem seguir uma progressão lógica de dificuldade.
4. Não repita nomes ou temas.

SAÍDA (JSON):
Responda EXATAMENTE com um JSON válido no seguinte formato:
{{
  "sugestoes": [
    {{ "nome": "Título Temático da Unidade 1", "descricao": "Descrição clara dos objetivos e temas abordados." }},
    {{ "nome": "Título Temático da Unidade 2", "descricao": "Descrição clara dos objetivos e temas abordados." }},
    {{ "nome": "Título Temático da Unidade 3", "descricao": "Descrição clara dos objetivos e temas abordados." }},
    {{ "nome": "Título Temático da Unidade 4", "descricao": "Descrição clara dos objetivos e temas abordados." }}
  ]
}}
""" + "\n" + JSON_ONLY_RESPONSE_RULE + "\n"
