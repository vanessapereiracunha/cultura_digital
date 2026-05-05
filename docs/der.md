# DER – Banco de Dados Atual

Este documento reflete o schema atual definido nas migrations do Supabase.

## Enums

- `perfil_enum`: `professor`, `gestor`, `ipaags`
- `material_status_enum`: `pendente`, `andamento`, `concluida`
- `material_tipo_enum`: `unidade`, `plano`, `atividade`, `slide`
- `limite_tipo_enum`: `unidade_ia`, `plano`, `atividade`, `slide`
- `geracao_status_enum`: `sucesso`, `erro_ia`, `bloqueado_por_limite`

## Diagrama ER (Mermaid)

```mermaid
erDiagram
  MUNICIPIO ||--o{ USUARIO : possui
  USUARIO ||--o{ DISCIPLINAS : cria
  DISCIPLINAS ||--o{ UNIDADES : possui
  UNIDADES ||--o{ UNIDADE_BNCC_REF : referencia

  UNIDADES ||--o{ PLANO_AULA : gera
  PLANO_AULA ||--o{ PLANO_AULA_BNCC_REF : referencia

  UNIDADES ||--o{ ATIVIDADE_AVALIATIVA : gera
  ATIVIDADE_AVALIATIVA ||--o{ ATIVIDADE_BNCC_SKILL : referencia
  ATIVIDADE_AVALIATIVA ||--o{ ATIVIDADE_QUESTAO : contem
  ATIVIDADE_QUESTAO ||--o{ QUESTAO_ALTERNATIVA : contem

  UNIDADES ||--o{ SLIDE : gera

  USUARIO ||--o{ LIMITE_MENSAL : define
  LIMITE_MENSAL ||--o{ LIMITE_MENSAL_TIPO : detalha
  USUARIO ||--o{ GERACAO_IA_EVENTO : registra
  UNIDADES ||--o{ GERACAO_IA_EVENTO : relacionado
  USUARIO ||--o{ AUDITORIA_ACAO : registra

  USUARIO ||--o{ PROFESSOR_DISCIPLINA_AUTORIZADA : autorizado

  MUNICIPIO {
    uuid id
    text nome
    text uf
    timestamptz criado_em
    timestamptz atualizado_em
  }

  USUARIO {
    uuid id
    text nome
    text email
    text telefone
    text endereco
    perfil_enum tipo_perfil
    uuid municipio_id
    boolean ativo
    boolean senha_provisoria
    timestamptz criado_em
    timestamptz atualizado_em
  }

  DISCIPLINAS {
    uuid id
    uuid professor_id
    text nome
    text area_ensino
    text serie
    text descricao
    timestamptz criado_em
    timestamptz atualizado_em
  }

  UNIDADES {
    uuid id
    uuid disciplina_id
    text tema
    text descricao
    boolean gerado_ia
    timestamptz criado_em
    timestamptz atualizado_em
  }

  UNIDADE_BNCC_REF {
    uuid id
    uuid unidade_id
    text codigo
    timestamptz criado_em
  }

  PLANO_AULA {
    uuid id
    uuid unidade_id
    text titulo
    text duracao
    text serie_ano
    text[] objetivos
    text[] conteudo_programatico
    text[] estrategias_ensino
    text avaliacao
    text[] recursos
    text[] referencias
    text url_download
    text nome_arquivo
    timestamptz data_geracao
    material_status_enum status
  }

  PLANO_AULA_BNCC_REF {
    uuid id
    uuid plano_id
    text codigo
    timestamptz criado_em
  }

  ATIVIDADE_AVALIATIVA {
    uuid id
    uuid unidade_id
    text titulo
    text objetivo
    text conteudo
    text url_download
    timestamptz data_geracao
    material_status_enum status
  }

  ATIVIDADE_BNCC_SKILL {
    uuid id
    uuid atividade_id
    text codigo_habilidade
    timestamptz criado_em
  }

  ATIVIDADE_QUESTAO {
    uuid id
    uuid atividade_id
    text enunciado
    integer ordem
    timestamptz criado_em
  }

  QUESTAO_ALTERNATIVA {
    uuid id
    uuid questao_id
    text texto
    boolean eh_correta
    integer ordem
    timestamptz criado_em
  }

  SLIDE {
    uuid id
    uuid unidade_id
    text titulo
    text url_pptx
    text url_pdf
    text url_edicao
    text id_apresentacao
    timestamptz data_geracao
    material_status_enum status
  }

  LIMITE_MENSAL {
    uuid id
    uuid professor_id
    date ano_mes
    integer limite_total
    timestamptz criado_em
    timestamptz atualizado_em
  }

  LIMITE_MENSAL_TIPO {
    uuid id
    uuid limite_mensal_id
    limite_tipo_enum tipo
    integer limite_qtd
    timestamptz criado_em
  }

  GERACAO_IA_EVENTO {
    uuid id
    uuid professor_id
    uuid unidade_id
    material_tipo_enum tipo_material
    geracao_status_enum status
    text mensagem_erro
    text provedor
    integer duracao_ms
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

  PROFESSOR_DISCIPLINA_AUTORIZADA {
    uuid id
    uuid professor_id
    text nome
    timestamptz criado_em
    timestamptz atualizado_em
  }
```

## Constraints importantes

- `municipio.uf` deve ter exatamente 2 caracteres.
- `disciplinas`: unique `(professor_id, nome, serie)`.
- `unidade_bncc_ref`: unique `(unidade_id, codigo)`.
- `plano_aula_bncc_ref`: unique `(plano_id, codigo)`.
- `atividade_bncc_skill`: unique `(atividade_id, codigo_habilidade)`.
- `questao_alternativa`: índice parcial garante apenas uma alternativa correta por questão (`uq_questao_alternativa_correta`).
- `limite_mensal`: unique `(professor_id, ano_mes)` e `ano_mes` com dia fixo em 1.
- `limite_mensal_tipo`: unique `(limite_mensal_id, tipo)`.
- `professor_disciplina_autorizada`: unique `(professor_id, nome)`.

## Observações de modelagem

- `unidades` usa `tema` (não `titulo`).
- Referências BNCC foram normalizadas em tabelas próprias:
  - `unidade_bncc_ref`
  - `plano_aula_bncc_ref`
  - `atividade_bncc_skill`
- Questões e alternativas da atividade também são normalizadas:
  - `atividade_questao`
  - `questao_alternativa`
- `auditoria_acao` não possui `municipio_id` direto; o contexto territorial é derivado do usuário.
- A tabela `professor_disciplina_autorizada` define o catálogo de disciplinas permitido para cada professor.
