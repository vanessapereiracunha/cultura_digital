# Modelo de Dados e Segurança – Supabase

Este documento descreve o modelo de dados implementado no Supabase para o sistema de Cultura Digital, incluindo:

- Entidades principais (usuários, disciplinas, unidades, materiais).
- Governança de créditos e consumo via IA.
- Auditoria e logs.
- Regras de acesso (RLS) por perfil: professor, gestor e IPAAGS.
- Diagrama ER em Mermaid.

---

## Stack de Dados

- Banco: Postgres (Supabase).
- Autenticação: Supabase Auth.
- Integração:
  - `usuario.id` **é igual** ao `auth.uid()` do Supabase.
  - As políticas RLS usam `auth.uid()` para saber quem é o usuário logado.

---

## Enums

- `perfil_enum`
  - `professor`
  - `gestor`
  - `ipaags`

- `material_status_enum`
  - `pendente`
  - `andamento`
  - `concluida`

- `material_tipo_enum`
  - `unidade`
  - `plano`
  - `atividade`
  - `slide`

- `limite_tipo_enum`
  - `unidade_ia`
  - `plano`
  - `atividade`
  - `slide`

- `geracao_status_enum`
  - `sucesso`
  - `erro_ia`
  - `bloqueado_por_limite`

---

## Núcleo de Usuários e Escopo

### `municipio`

Representa o município ao qual usuários (professores e gestores) estão vinculados.

Campos principais:

- `id` (uuid, PK)
- `nome` (text)
- `uf` (text)

### `usuario`

Representa qualquer usuário do sistema autenticado via Supabase.

Campos principais:

- `id` (uuid, PK) – **igual ao `auth.uid()`**.
- `nome` (text)
- `email` (text, único)
- `tipo_perfil` (`perfil_enum`: `professor`, `gestor`, `ipaags`)
- `municipio_id` (uuid, FK → `municipio.id`)

---

## Domínio Acadêmico

### `disciplina`

Disciplina de um professor.

- `id` (uuid, PK)
- `professor_id` (uuid, FK → `usuario.id`)
- `nome` (text)
- `area_ensino` (text)
- `serie` (text)
- `descricao` (text)
- `created_at` (timestamptz)

Regra de negócio:

- Uma disciplina é sempre de um **professor** específico.
- Unique `(professor_id, nome, serie)` para evitar duplicadas na mesma série.

### `unidade`

Unidade de ensino dentro de uma disciplina.

- `id` (uuid, PK)
- `disciplina_id` (uuid, FK → `disciplina.id`)
- `titulo` (text)
- `descricao` (text)
- `created_at` (timestamptz)

### `unidade_bncc_ref`

Referências BNCC associadas a uma unidade (normalizado).

- `id` (uuid, PK)
- `unidade_id` (uuid, FK → `unidade.id`)
- `code` (text)
- Unique `(unidade_id, code)`

---

## Materiais Gerados

### `plano_aula`

Plano de aula gerado para uma unidade.

- `id` (uuid, PK)
- `unidade_id` (uuid, FK → `unidade.id`)
- `titulo` (text)
- `duracao` (text)
- `serie_ano` (text)
- `avaliacao` (text)
- `download_url` (text)
- `filename` (text)
- `data_geracao` (timestamptz)
- `status` (`material_status_enum`)

### `plano_aula_bncc_ref`

BNCC associada a um plano de aula (normalizado).

- `id` (uuid, PK)
- `plano_id` (uuid, FK → `plano_aula.id`)
- `code` (text)
- Unique `(plano_id, code)`

### `atividade_avaliativa`

Atividade avaliativa gerada para uma unidade.

- `id` (uuid, PK)
- `unidade_id` (uuid, FK → `unidade.id`)
- `titulo` (text)
- `objetivo` (text)
- `conteudo` (text)
- `download_url` (text)
- `data_geracao` (timestamptz)
- `status` (`material_status_enum`)

### `atividade_bncc_skill`

Skills BNCC associadas a uma atividade avaliativa.

- `id` (uuid, PK)
- `atividade_id` (uuid, FK → `atividade_avaliativa.id`)
- `skill_code` (text)
- Unique `(atividade_id, skill_code)`

### `atividade_questao`

Questões da atividade avaliativa.

- `id` (uuid, PK)
- `atividade_id` (uuid, FK → `atividade_avaliativa.id`)
- `enunciado` (text)

### `questao_alternativa`

Alternativas de uma questão (normalizado).

- `id` (uuid, PK)
- `questao_id` (uuid, FK → `atividade_questao.id`)
- `texto` (text)
- `is_correta` (boolean)

Constraint importante:

- `unique (questao_id) where is_correta` → garante **no máximo uma alternativa correta** por questão.

### `slide`

Slides gerados para uma unidade.

- `id` (uuid, PK)
- `unidade_id` (uuid, FK → `unidade.id`)
- `titulo` (text)
- `pptx_url` (text)
- `pdf_url` (text)
- `edit_url` (text)
- `presentation_id` (text)
- `data_geracao` (timestamptz)
- `status` (`material_status_enum`)

---

## Limites Mensais e Consumo (Créditos)

### Conceito

- Cada **professor** tem limites mensais de geração de conteúdo.
- Há um limite **total** por mês e, opcionalmente, limites **por tipo de material**.
- O consumo é medido pelos eventos de geração via IA.

### `limite_mensal`

Cabeçalho de limite mensal total por professor.

- `id` (uuid, PK)
- `professor_id` (uuid, FK → `usuario.id`)
- `ano_mes` (date) – **sempre o primeiro dia do mês** (ex.: `2026-02-01`)
- `limite_total` (integer ≥ 0)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)
- Unique `(professor_id, ano_mes)`

### `limite_mensal_tipo`

Limites específicos por tipo de material (normalizado).

- `id` (uuid, PK)
- `limite_mensal_id` (uuid, FK → `limite_mensal.id`)
- `tipo` (`limite_tipo_enum`: `unidade_ia`, `plano`, `atividade`, `slide`)
- `limite_qtd` (integer ≥ 0)
- Unique `(limite_mensal_id, tipo)`

Regra de interpretação:

- Se NÃO houver linha em `limite_mensal_tipo` para um tipo, entende-se que não existe limite específico para aquele tipo – vale apenas o `limite_total`.

### `geracao_ia_evento`

Log de cada tentativa de geração via IA.

- `id` (uuid, PK)
- `professor_id` (uuid, FK → `usuario.id`)
- `unidade_id` (uuid, FK → `unidade.id`, opcional)
- `tipo_material` (`material_tipo_enum`)
- `status` (`geracao_status_enum`: `sucesso`, `erro_ia`, `bloqueado_por_limite`)
- `mensagem_erro` (text, opcional)
- `provider` (text, opcional)
- `duracao_ms` (integer ≥ 0, opcional)
- `data_hora` (timestamptz)

Uso:

- Consumo total no mês = número de eventos com `status = 'sucesso'` no mês.
- Consumo por tipo = número de eventos com `status = 'sucesso'` agrupar por `tipo_material`.

---

## Auditoria de Ações

### `auditoria_acao`

Registra ações relevantes para rastreabilidade e métricas (conectado a RF-AUD, RNF-LOG).

- `id` (uuid, PK)
- `usuario_id` (uuid, FK → `usuario.id`)
- `perfil` (`perfil_enum`)
- `acao` (text) – ex.: `CRIAR_DISCIPLINA`, `GERAR_PLANO`, `CONFIGURAR_LIMITE`, `EXPORTAR_DASHBOARD`
- `entidade` (text) – ex.: `DISCIPLINA`, `UNIDADE`, `PLANO_AULA`, `ATIVIDADE_AVALIATIVA`, `SLIDE`, `LIMITE_MENSAL`
- `entidade_id` (uuid, opcional)
- `detalhes` (jsonb, opcional)
- `data_hora` (timestamptz)

---

## Regras de Acesso (RLS) – Resumo

As políticas usam as funções:

- `current_perfil()`
- `current_municipio_id()`
- `is_professor()`
- `is_gestor()`
- `is_ipaags()`

### Professor

- Vê **apenas**:
  - Seu próprio registro em `usuario`.
  - Suas `disciplinas`.
  - Suas `unidades` e respectivos `bncc`.
  - Seus `planos`, `atividades`, `slides` e derivados (skills, questões, alternativas).
  - Seus `limite_mensal` e `limite_mensal_tipo`.
  - Seus eventos `geracao_ia_evento`.
  - Suas entradas em `auditoria_acao`.
- Pode **criar/editar/excluir**:
  - Disciplinas, unidades, materiais, BNCC, questões, alternativas.
  - Seus próprios logs de auditoria (via backend) e seus eventos de geração IA.

### Gestor

- Vê:
  - Usuários (professores) do seu município.
  - Disciplinas/unidades/materiais dos professores do seu município.
  - Limites e consumo (`limite_mensal`, `limite_mensal_tipo`, `geracao_ia_evento`) de professores do seu município.
  - Auditoria (`auditoria_acao`) de usuários do seu município.
- Não modifica dados de materiais diretamente (a edição é responsabilidade do professor).

### IPAAGS

- Vê **tudo** (sem recorte por município).
- Pode gerenciar limites e outros aspectos globais via backend (dependendo das policies de escrita definidas).
- **Único perfil autorizado** a criar, atualizar (outros usuários) e excluir usuários.

---

## Políticas RLS Detalhadas

### Tabela `usuario`

**SELECT (Leitura)**:
- `usuario_select_self`: Qualquer usuário autenticado pode ver seu próprio registro (`id = auth.uid()`)
- `usuario_select_ipaags`: IPAAGS pode ver todos os usuários
- `usuario_select_gestor_professores_mesmo_municipio`: Gestor pode ver apenas usuários (professores) do seu município

**INSERT (Criação)**:
- `usuario_insert_ipaags`: **Apenas IPAAGS** pode criar novos usuários (professores ou gestores)

**UPDATE (Atualização)**:
- `usuario_update_self`: Qualquer usuário pode atualizar seu próprio registro (ex.: trocar senha)
- `usuario_update_ipaags`: **Apenas IPAAGS** pode atualizar dados de outros usuários

**DELETE (Exclusão)**:
- `usuario_delete_ipaags`: **Apenas IPAAGS** pode desativar/excluir usuários

Essas políticas garantem que:
- ✅ Professores e Gestores não podem criar novos usuários
- ✅ Gestores não podem criar gestores
- ✅ Apenas IPAAGS gerencia o cadastro de usuários
- ✅ Usuários podem atualizar apenas seus próprios dados básicos (self-service)

---

## Diagrama ER (Mermaid)

```mermaid
erDiagram
  MUNICIPIO ||--o{ USUARIO : agrupa
  USUARIO ||--o{ DISCIPLINA : possui
  DISCIPLINA ||--o{ UNIDADE : possui

  UNIDADE ||--o{ PLANO_AULA : gera
  UNIDADE ||--o{ ATIVIDADE_AVALIATIVA : gera
  UNIDADE ||--o{ SLIDE : gera

  UNIDADE ||--o{ UNIDADE_BNCC_REF : referencia
  PLANO_AULA ||--o{ PLANO_AULA_BNCC_REF : referencia
  ATIVIDADE_AVALIATIVA ||--o{ ATIVIDADE_BNCC_SKILL : referencia

  ATIVIDADE_AVALIATIVA ||--o{ ATIVIDADE_QUESTAO : contem
  ATIVIDADE_QUESTAO ||--o{ QUESTAO_ALTERNATIVA : possui

  USUARIO ||--o{ LIMITE_MENSAL : possui
  LIMITE_MENSAL ||--o{ LIMITE_MENSAL_TIPO : detalha

  USUARIO ||--o{ GERACAO_IA_EVENTO : gera
  UNIDADE ||--o{ GERACAO_IA_EVENTO : relacionado

  USUARIO ||--o{ AUDITORIA_ACAO : realiza

  MUNICIPIO {
    uuid id
    text nome
    text uf
  }

  USUARIO {
    uuid id
    text nome
    text email
    perfil_enum tipo_perfil
    uuid municipio_id
  }

  DISCIPLINA {
    uuid id
    uuid professor_id
    text nome
    text area_ensino
    text serie
    text descricao
    timestamptz created_at
  }

  UNIDADE {
    uuid id
    uuid disciplina_id
    text titulo
    text descricao
    timestamptz created_at
  }

  UNIDADE_BNCC_REF {
    uuid id
    uuid unidade_id
    text code
  }

  PLANO_AULA {
    uuid id
    uuid unidade_id
    text titulo
    text duracao
    text serie_ano
    material_status_enum status
  }

  PLANO_AULA_BNCC_REF {
    uuid id
    uuid plano_id
    text code
  }

  ATIVIDADE_AVALIATIVA {
    uuid id
    uuid unidade_id
    text titulo
    text objetivo
    text conteudo
    material_status_enum status
  }

  ATIVIDADE_BNCC_SKILL {
    uuid id
    uuid atividade_id
    text skill_code
  }

  ATIVIDADE_QUESTAO {
    uuid id
    uuid atividade_id
    text enunciado
  }

  QUESTAO_ALTERNATIVA {
    uuid id
    uuid questao_id
    text texto
    boolean is_correta
  }

  SLIDE {
    uuid id
    uuid unidade_id
    text titulo
    text pptx_url
    text pdf_url
    text edit_url
    text presentation_id
    material_status_enum status
  }

  LIMITE_MENSAL {
    uuid id
    uuid professor_id
    date ano_mes
    integer limite_total
    timestamptz created_at
    timestamptz updated_at
  }

  LIMITE_MENSAL_TIPO {
    uuid id
    uuid limite_mensal_id
    limite_tipo_enum tipo
    integer limite_qtd
  }

  GERACAO_IA_EVENTO {
    uuid id
    uuid professor_id
    uuid unidade_id
    material_tipo_enum tipo_material
    geracao_status_enum status
    timestamptz data_hora
  }

  AUDITORIA_ACAO {
    uuid id
    uuid usuario_id
    perfil_enum perfil
    text acao
    text entidade
    uuid entidade_id
    jsonb detalhes
    timestamptz data_hora
  }
```

---

## Nota de Implementação (Supabase)

- Após o cadastro de um usuário no Supabase Auth:
  - Criar o registro em `usuario` com:
    - `id` = `auth.uid()`
    - `email` = email do Auth
    - `tipo_perfil` = `professor` | `gestor` | `ipaags`
    - `municipio_id` conforme o contexto
- A partir daí, as políticas RLS já garantem:
  - Professor vê só o que é seu.
  - Gestor vê o que os professores do seu município fazem.
  - IPAAGS vê tudo e pode gerar dashboards globais.
