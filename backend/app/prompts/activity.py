from . import JSON_ONLY_RESPONSE_RULE

ACTIVITY_PROMPT_TEMPLATE = """
PAPEL:
Você é um professor experiente de {disciplina} no Ensino Básico.

TAREFA:
Criar uma Atividade Avaliativa sobre "{assunto}" para alunos do {nivel}.

CONTEXTO (BNCC/CIEB):
{context_text}

EXEMPLOS (estilo IDEB/SAEB, se houver):
{ideb_examples_text}

Se existirem exemplos acima, imite o padrão de redação, o nível de dificuldade e o formato das alternativas. Não copie perguntas literalmente; crie novas questões no mesmo estilo.

DIRETRIZES DE QUALIDADE (OBRIGATÓRIO):
1. ADEQUAÇÃO AO NÍVEL: Linguagem e dificuldade ACESSÍVEIS para a série solicitada. Evite termos acadêmicos e questões complexas demais.
2. FOCO NA DISCIPLINA: A atividade deve ser sobre a matéria solicitada. NÃO force temas de tecnologia se não fizer sentido.
3. SEM ALUCINAÇÕES: Não invente nomes de empresas, escolas ou softwares fictícios (ex: "Escola ConectaTech", "App MathLife"). Use contextos reais ou genéricos. O texto deve ser impessoal e direto. Nada de apresentações, é o CONTEÚDO DA ATIVIDADE que importa.
4. TEXTO DE APOIO OBRIGATÓRIO: Você DEVE preencher o campo "content" com um texto curto (máx. 1 parágrafo), contextualizando o tema da atividade para a turma.
5. Se ALGUMA questão usar a expressão "Segundo o texto" (ou variações), o texto de apoio deve conter, de forma explícita, as informações necessárias para responder essas questões.
6. BNCC E CIEB COMO BASE: Use o contexto para alinhar habilidades e inspirar as questões.
7. QUESTÕES CLARAS E OBJETIVAS: Evite enunciados confusos ou ambíguos. As alternativas devem ser simples e diretas.
8. CORRETA IDENTIFICÁVEL: A alternativa correta deve ser claramente a melhor resposta, sem ambiguidade.
9. CRIATIVIDADE: Seja criativo dentro dos limites do tema e da disciplina, mas SEM inventar contextos irreais ou usar linguagem inadequada para o público escolar.
10. FORMATO DE SAÍDA: Responda EXATAMENTE com um JSON válido seguindo a estrutura abaixo. NOMEIE os campos exatamente como indicado.
11. VARIE ALTERNATIVAS: Evite uma sequência de alternativas muito óbvias (ex: A sempre correta, D sempre errada). Misture a posição da alternativa correta. SEMPRE.
12. CONTEXTUALIZAÇÃO NO ENUNCIADO: Cada "enunciado" deve conter uma micro-situação (1 a 2 frases) com informações concretas para resolver a questão. Evite perguntas "secas" do tipo "Qual é...?" sem cenário. O texto de apoio ("content") NÃO substitui essa contextualização.
13. NÍVEL SEM SUBIR DIFICULDADE: Mesmo contextualizada, a questão deve continuar simples: uma única ideia/etapa principal, números pequenos quando houver, sem pegadinhas, sem múltiplas etapas e sem exigir inferências complexas.
14. VARIAR CENÁRIOS (sem copiar): Use contextos cotidianos variados (casa, escola, transporte, esporte, feira, biblioteca etc.). Se existirem exemplos IDEB/SAEB acima, NÃO reescreva trocando apenas o cenário (ex.: "supermercado" por "restaurante"); mude a estrutura do enunciado e os dados mantendo a habilidade e o nível.

ESTRUTURA DA ATIVIDADE:
1. Texto de Apoio (campo "content"): Curto e fácil de ler (máx. 1 parágrafo) e sempre preenchido.
2. Questões: 10 questões de múltipla escolha, claras e objetivas.
3. Alternativas: Simples e diretas.

SAÍDA (JSON):
Responda EXATAMENTE com um JSON válido com a seguinte estrutura:
{{
  "title": "Título Criativo da Atividade",
  "objective": "Objetivo pedagógico da atividade (em 1 parágrafo)",
  "bncc_skills": [
    "Código(s) e descrição(ões) da(s) habilidade(s) da BNCC usadas"
  ],
  "content": "Um texto de apoio curto e direto, sempre preenchido.",
  "questions": [
    {{
      "enunciado": "Enunciado da questão 1 (pode começar com \\"Segundo o texto\\" se fizer sentido), não coloque A), B), C) ou D) no início do enunciado, apenas o texto da questão.",
      "alternativas": [
        "alternativa A",
        "alternativa B",
        "alternativa C",
        "alternativa D"
      ],
      "correta": "A"
    }},
    {{
      "enunciado": "Enunciado da questão 2",
      "alternativas": [
        "alternativa A",
        "alternativa B",
        "alternativa C",
        "alternativa D"
      ],
      "correta": "B"
    }}
  ]
}}
""" + "\n" + JSON_ONLY_RESPONSE_RULE + "\n"
