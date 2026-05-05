# Diagrama de Classes – Domínio (Atual)

Documento alinhado ao estado atual do banco e da modelagem usada no sistema.

## Visão Geral

- Núcleo acadêmico:
  - `municipio`, `usuario`, `disciplinas`, `unidades`
- Materiais:
  - `plano_aula`, `plano_aula_bncc_ref`
  - `atividade_avaliativa`, `atividade_bncc_skill`, `atividade_questao`, `questao_alternativa`
  - `slide`
- Governança:
  - `limite_mensal`, `limite_mensal_tipo`
  - `geracao_ia_evento`
  - `auditoria_acao`
  - `professor_disciplina_autorizada`
  - `unidade_bncc_ref`

## Diagrama de Classes (Mermaid)

```mermaid
classDiagram
direction LR

class Municipio {
  +uuid id
  +text nome
  +text uf
}

class Usuario {
  +uuid id
  +text nome
  +text email
  +text telefone
  +text endereco
  +perfil tipo_perfil
  +uuid municipio_id
  +bool ativo
  +bool senha_provisoria
}

class Disciplina {
  +uuid id
  +uuid professor_id
  +text nome
  +text area_ensino
  +text serie
  +text descricao
}

class ProfessorDisciplinaAutorizada {
  +uuid id
  +uuid professor_id
  +text nome
}

class Unidade {
  +uuid id
  +uuid disciplina_id
  +text tema
  +text descricao
  +bool gerado_ia
}

class UnidadeBnccRef {
  +uuid id
  +uuid unidade_id
  +text codigo
}

class PlanoAula {
  +uuid id
  +uuid unidade_id
  +text titulo
  +text duracao
  +text serie_ano
  +text[] objetivos
  +text[] conteudo_programatico
  +text[] estrategias_ensino
  +text avaliacao
  +text[] recursos
  +text[] referencias
  +text url_download
  +text nome_arquivo
  +material_status_enum status
}

class PlanoAulaBnccRef {
  +uuid id
  +uuid plano_id
  +text codigo
}

class AtividadeAvaliativa {
  +uuid id
  +uuid unidade_id
  +text titulo
  +text objetivo
  +text conteudo
  +text url_download
  +material_status_enum status
}

class AtividadeBnccSkill {
  +uuid id
  +uuid atividade_id
  +text codigo_habilidade
}

class AtividadeQuestao {
  +uuid id
  +uuid atividade_id
  +text enunciado
  +int ordem
}

class QuestaoAlternativa {
  +uuid id
  +uuid questao_id
  +text texto
  +bool eh_correta
  +int ordem
}

class Slide {
  +uuid id
  +uuid unidade_id
  +text titulo
  +text url_pptx
  +text url_pdf
  +text url_edicao
  +text id_apresentacao
  +material_status_enum status
}

class LimiteMensal {
  +uuid id
  +uuid professor_id
  +date ano_mes
  +int limite_total
}

class LimiteMensalTipo {
  +uuid id
  +uuid limite_mensal_id
  +limit_tipo tipo
  +int limite_qtd
}

class GeracaoIAEvento {
  +uuid id
  +uuid professor_id
  +uuid unidade_id
  +material_tipo tipo_material
  +geracao_status status
  +text mensagem_erro
  +text provedor
  +int duracao_ms
}

class AuditoriaAcao {
  +uuid id
  +uuid usuario_id
  +perfil perfil
  +text acao
  +text entidade
  +uuid entidade_id
  +jsonb detalhes
}

Municipio "1" <-- "0..*" Usuario : usuario_municipio_id_fkey
Usuario "1" <-- "0..*" Disciplina : disciplinas_professor_id_fkey
Usuario "1" <-- "0..*" ProfessorDisciplinaAutorizada : professor_disciplina_autorizada_professor_id_fkey

Disciplina "1" <-- "0..*" Unidade : unidades_disciplina_id_fkey
Unidade "1" <-- "0..*" UnidadeBnccRef : unidade_bncc_ref_unidade_id_fkey

Unidade "1" <-- "0..*" PlanoAula : plano_aula_unidade_id_fkey
PlanoAula "1" <-- "0..*" PlanoAulaBnccRef : plano_aula_bncc_ref_plano_id_fkey

Unidade "1" <-- "0..*" AtividadeAvaliativa : atividade_avaliativa_unidade_id_fkey
AtividadeAvaliativa "1" <-- "0..*" AtividadeBnccSkill : atividade_bncc_skill_atividade_id_fkey
AtividadeAvaliativa "1" <-- "0..*" AtividadeQuestao : atividade_questao_atividade_id_fkey
AtividadeQuestao "1" <-- "0..*" QuestaoAlternativa : questao_alternativa_questao_id_fkey

Unidade "1" <-- "0..*" Slide : slide_unidade_id_fkey

Usuario "1" <-- "0..*" LimiteMensal : limite_mensal_professor_id_fkey
LimiteMensal "1" <-- "0..*" LimiteMensalTipo : limite_mensal_tipo_limite_mensal_id_fkey

Usuario "1" <-- "0..*" GeracaoIAEvento : geracao_ia_evento_professor_id_fkey
Unidade "1" <-- "0..*" GeracaoIAEvento : geracao_ia_evento_unidade_id_fkey

Usuario "1" <-- "0..*" AuditoriaAcao : auditoria_acao_usuario_id_fkey
```

## Observações importantes

- `unidades` usa `tema` (não `titulo`).
- `atividade_questao` e `questao_alternativa` modelam questões/alternativas em tabelas normalizadas.
- Referências BNCC de unidade e plano estão em tabelas auxiliares (`unidade_bncc_ref`, `plano_aula_bncc_ref`).
- `auditoria_acao` não possui FK de `municipio_id` no schema atual.
