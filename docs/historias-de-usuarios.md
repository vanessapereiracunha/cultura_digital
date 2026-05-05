# Documento de Histórias de Usuário do Sistema

Este documento descreve histórias de usuário para o sistema de Cultura Digital, vinculadas aos requisitos funcionais existentes e aos casos de uso detalhados em `requisitos.md` e `uc.md`.

---

## 1. Autenticação

#### US-AUTH01 — Autenticar no Sistema

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Gestor Municipal, Funcionário do IPAAGS                      |
| Requisitos Relacionados| [RF-AUTH01](requisitos.md#RF-AUTH01)                                    |
| Casos de Uso Relacionados | UC-AUTH01                                                           |

**História**

Como professor, gestor ou funcionário do IPAAGS,  
quero acessar o sistema com email e senha válidos,  
para utilizar as funcionalidades conforme meu perfil de acesso.

**Critérios de Aceitação**
- Dado que estou cadastrado, quando informo email e senha válidos, então sou autenticado e direcionado à página inicial.
- Dado que informo credenciais inválidas, então devo receber mensagem de erro sem revelar detalhes de segurança.
- Dado que não estou autenticado, então não devo conseguir acessar áreas protegidas diretamente por URL.

---

#### US-AUTH02 — Encerrar Sessão

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Gestor Municipal, Funcionário do IPAAGS                      |
| Requisitos Relacionados| [RF-AUTH02](requisitos.md#RF-AUTH02)                                    |
| Casos de Uso Relacionados | UC-AUTH02                                                           |

**História**

Como usuário autenticado,  
quero encerrar minha sessão no sistema,  
para impedir que outros utilizem minhas credenciais no dispositivo atual.

**Critérios de Aceitação**
- Dado que estou autenticado, quando aciono a opção de sair, então minha sessão deve ser invalidada.
- Após o logout, qualquer tentativa de acessar áreas protegidas deve redirecionar para a tela de login.

---

#### US-AUTH03 — Recuperar Senha

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Gestor Municipal, Funcionário do IPAAGS                      |
| Requisitos Relacionados| [RF-AUTH03](requisitos.md#RF-AUTH03)                                    |
| Casos de Uso Relacionados | UC-AUTH03                                                           |

**História**

Como usuário que esqueceu a senha,  
quero redefinir minha senha por email,  
para recuperar o acesso de forma segura sem intervenção manual.

**Critérios de Aceitação**
- Dado que possuo email cadastrado, quando solicito recuperação e informo meu email, então recebo um link de redefinição.
- Dado que uso o link enviado dentro do prazo, quando defino uma nova senha válida, então devo conseguir autenticar com a nova senha.
- Após a redefinição, o link de recuperação deve deixar de ser utilizável.

---

## 2. Disciplinas

#### US-DISC01 — Gerenciar Minhas Disciplinas

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-DISC01](requisitos.md#RF-DISC01), [RF-DISC02](requisitos.md#RF-DISC02), [RF-DISC03](requisitos.md#RF-DISC03), [RF-DISC04](requisitos.md#RF-DISC04), [RF-DISC05](requisitos.md#RF-DISC05) |
| Casos de Uso Relacionados | UC-DISC01, UC-DISC02, UC-DISC03, UC-DISC04                         |

**História**

Como professor,  
quero cadastrar, visualizar e excluir minhas disciplinas autorizadas,  
para organizar os conteúdos que utilizarei na geração de unidades e materiais.

**Critérios de Aceitação**
- Devo conseguir cadastrar disciplina apenas entre as disciplinas que foram atribuídas a mim pelo funcionário do IPAAGS.
- Ao cadastrar uma disciplina autorizada, devo informar área de ensino, série e descrição opcional.
- Devo visualizar uma lista contendo apenas as disciplinas vinculadas à minha conta.
- Devo poder excluir uma disciplina minha, desde que as regras de negócio sejam respeitadas.
- O sistema deve bloquear o cadastro de qualquer disciplina que não esteja na minha autorização institucional.

---

## 3. Unidades

#### US-UNIT01 — Gerenciar Unidades de uma Disciplina

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-UNIT01](requisitos.md#RF-UNIT01), [RF-UNIT02](requisitos.md#RF-UNIT02), [RF-UNIT03](requisitos.md#RF-UNIT03), [RF-UNIT04](requisitos.md#RF-UNIT04), [RF-UNIT05](requisitos.md#RF-UNIT05) |
| Casos de Uso Relacionados | UC-UNIT01, UC-UNIT02, UC-UNIT03, UC-UNIT04, UC-UNIT05               |

**História**

Como professor,  
quero criar, visualizar, editar, excluir e receber sugestões automáticas de unidades em cada disciplina,  
para estruturar melhor os conteúdos que irei trabalhar em sala de aula.

**Critérios de Aceitação**
- Devo conseguir criar unidades manualmente, informando tema obrigatório e descrição opcional.
- Devo poder solicitar sugestões de unidades via IA com base na disciplina selecionada.
- Devo visualizar todas as unidades associadas a uma disciplina específica.
- Devo poder editar tema e descrição de unidades existentes.
- Devo poder excluir unidades que não forem mais necessárias.

---

## 4. Plano de Aula

#### US-PLAN01 — Gerar e Manter Planos de Aula

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-PLAN01](requisitos.md#RF-PLAN01), [RF-PLAN02](requisitos.md#RF-PLAN02), [RF-PLAN03](requisitos.md#RF-PLAN03), [RF-PLAN04](requisitos.md#RF-PLAN04) |
| Casos de Uso Relacionados | UC-PLAN01, UC-PLAN02, UC-PLAN03, UC-PLAN04                         |

**História**

Como professor,  
quero gerar, visualizar, editar e excluir planos de aula em PDF para minhas unidades,  
para planejar e registrar as atividades de aula alinhadas às normas educacionais.

**Critérios de Aceitação**
- Devo conseguir gerar um plano de aula em PDF para uma unidade utilizando IA.
- Após gerado, devo visualizar o plano diretamente na interface do sistema.
- Devo conseguir editar o conteúdo do plano e salvar uma nova versão.
- Devo poder excluir planos de aula que não forem mais relevantes.

---

## 5. Atividade Avaliativa

#### US-AVAL01 — Gerar e Manter Atividades Avaliativas

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-AVAL01](requisitos.md#RF-AVAL01), [RF-AVAL02](requisitos.md#RF-AVAL02), [RF-AVAL03](requisitos.md#RF-AVAL03), [RF-AVAL04](requisitos.md#RF-AVAL04) |
| Casos de Uso Relacionados | UC-AVAL01, UC-AVAL02, UC-AVAL03, UC-AVAL04                         |

**História**

Como professor,  
quero gerar, visualizar, editar e excluir atividades avaliativas em PDF para minhas unidades,  
para avaliar a aprendizagem dos alunos com base em um banco de questões adequado.

**Critérios de Aceitação**
- Devo conseguir gerar atividades avaliativas em PDF para uma unidade, utilizando IA e banco de questões.
- Devo visualizar a atividade avaliativa gerada na interface.
- Devo conseguir editar o conteúdo da atividade e salvar as alterações.
- Devo poder excluir atividades avaliativas que não serão mais utilizadas.

---

## 6. Slides

#### US-SLIDE01 — Gerar e Manter Slides Didáticos

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-SLIDE01](requisitos.md#RF-SLIDE01), [RF-SLIDE02](requisitos.md#RF-SLIDE02), [RF-SLIDE03](requisitos.md#RF-SLIDE03), [RF-SLIDE04](requisitos.md#RF-SLIDE04) |
| Casos de Uso Relacionados | UC-SLIDE01, UC-SLIDE02, UC-SLIDE03, UC-SLIDE04                     |

**História**

Como professor,  
quero gerar, visualizar, editar e excluir slides educacionais em PDF e PPTX para minhas unidades,  
para apoiar minhas aulas com material visual estruturado.

**Critérios de Aceitação**
- Devo conseguir gerar slides em PDF e PPTX para uma unidade via IA.
- Devo visualizar os slides gerados na interface do sistema.
- Devo conseguir editar o conteúdo dos slides conforme minhas necessidades pedagógicas.
- Devo poder excluir slides de uma unidade quando eles não forem mais necessários.

---

## 7. Gestão Institucional

#### US-ADMIN01 — Cadastrar e Gerenciar Professores

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Funcionário do IPAAGS                                                   |
| Requisitos Relacionados| [RF-ADMIN01](requisitos.md#RF-ADMIN01), [RF-ADMIN02](requisitos.md#RF-ADMIN02), [RF-ADMIN03](requisitos.md#RF-ADMIN03), [RF-ADMIN03A](requisitos.md#RF-ADMIN03A), [RF-ADMIN03B](requisitos.md#RF-ADMIN03B), [RF-ADMIN05](requisitos.md#RF-ADMIN05), [RF-ADMIN06](requisitos.md#RF-ADMIN06), [RF-ADMIN14](requisitos.md#RF-ADMIN14) |
| Casos de Uso Relacionados | UC-ADMIN01, UC-ADMIN02                                             |

**História**

Como funcionário do IPAAGS,  
quero cadastrar professores em lote ou individualmente, definir as disciplinas que cada um poderá lecionar, alterar essas disciplinas após o cadastro e visualizar seus dados cadastrais,  
para garantir que todos tenham acesso ao sistema com vínculo correto ao município.

**Critérios de Aceitação**
- Devo conseguir importar ou cadastrar professores com nome, email, telefone, município e disciplinas autorizadas.
- Cada professor deve ser associado a um município específico.
- Cada professor deve possuir uma lista de disciplinas autorizadas definida no cadastro institucional.
- Devo conseguir alterar, após o cadastro inicial, as disciplinas autorizadas de um professor.
- Devo visualizar a lista de professores de todos os municípios, com dados cadastrais completos.
- Devo conseguir consultar as disciplinas institucionais atribuídas a cada professor.
- Profissionais cadastrados devem receber acesso com email real e senha provisória.

---

#### US-ADMIN02 — Gestor Visualizar Professores do Seu Município

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor Municipal                                                         |
| Requisitos Relacionados| [RF-ADMIN04](requisitos.md#RF-ADMIN04), [RF-ADMIN06](requisitos.md#RF-ADMIN06), [RF-ADMIN09](requisitos.md#RF-ADMIN09) |
| Casos de Uso Relacionados | UC-ADMIN02, UC-ADMIN04                                             |

**História**

Como gestor municipal,  
quero visualizar apenas os professores do meu município e não ter permissão para cadastrá-los,  
para acompanhar minha rede sem alterar a base institucional.

**Critérios de Aceitação**
- Ao acessar a listagem de professores, devo ver apenas docentes vinculados ao meu município.
- Devo poder consultar dados cadastrais dos professores (nome, endereço, telefone, email).
- Não devo conseguir acessar a funcionalidade de cadastro de professores.

---

#### US-ADMIN03 — Gerenciar Gestores Municipais

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Funcionário do IPAAGS                                                   |
| Requisitos Relacionados| [RF-ADMIN10](requisitos.md#RF-ADMIN10), [RF-ADMIN11](requisitos.md#RF-ADMIN11), [RF-ADMIN12](requisitos.md#RF-ADMIN12), [RF-ADMIN13](requisitos.md#RF-ADMIN13) |
| Casos de Uso Relacionados | UC-ADMIN05, UC-ADMIN06                                             |

**História**

Como funcionário do IPAAGS,  
quero cadastrar gestores municipais e garantir que apenas eu possa fazê-lo,  
para manter o controle institucional de acessos de gestão.

**Critérios de Aceitação**
- Devo conseguir cadastrar gestores com nome, email e município associado.
- Cada gestor deve estar vinculado a um único município.
- Gestores devem receber credenciais com email real e senha provisória, com troca no primeiro login.
- Gestores não devem possuir permissão para cadastrar outros gestores.

---

## 8. Dashboard e Métricas

#### US-DASH01 — Visualizar Métricas em Dashboard

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor Municipal, Funcionário do IPAAGS                                  |
| Requisitos Relacionados| [RF-DASH01](requisitos.md#RF-DASH01), [RF-DASH02](requisitos.md#RF-DASH02), [RF-DASH03](requisitos.md#RF-DASH03), [RF-DASH04](requisitos.md#RF-DASH04), [RF-DASH05](requisitos.md#RF-DASH05), [RF-DASH06](requisitos.md#RF-DASH06), [RF-DASH07](requisitos.md#RF-DASH07), [RF-DASH08](requisitos.md#RF-DASH08), [RF-DASH09](requisitos.md#RF-DASH09) |
| Casos de Uso Relacionados | UC-DASH01                                                           |

**História**

Como gestor municipal ou funcionário do IPAAGS,  
quero visualizar um dashboard com métricas consolidadas e filtros,  
para acompanhar o uso da plataforma por disciplinas, áreas e materiais gerados.

**Critérios de Aceitação**
- Devo ver indicadores de quantidade de disciplinas por área e materiais gerados por disciplina.
- Devo poder filtrar por data, disciplina e área de ensino.
- Como gestor, devo visualizar apenas dados do meu município.
- Como funcionário do IPAAGS, devo visualizar dados de todos os municípios.

---

#### US-DASH02 — Exportar Relatórios do Dashboard

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor Municipal, Funcionário do IPAAGS                                  |
| Requisitos Relacionados| [RF-DASH10](requisitos.md#RF-DASH10), [RF-DASH11](requisitos.md#RF-DASH11), [RF-DASH12](requisitos.md#RF-DASH12) |
| Casos de Uso Relacionados | UC-DASH02                                                           |

**História**

Como gestor municipal ou funcionário do IPAAGS,  
quero exportar os dados do dashboard em PDF,  
para compartilhar relatórios e registrar o acompanhamento da rede.

**Critérios de Aceitação**
- Devo conseguir exportar em PDF os dados atualmente filtrados no dashboard.
- Como gestor, o relatório deve conter apenas dados do meu município.
- Como funcionário do IPAAGS, o relatório deve conter dados consolidados de todos os municípios.

---

## 9. Auditoria

#### US-AUD01 — Registrar Ações para Rastreamento

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor (indiretamente), Sistema                                      |
| Requisitos Relacionados| [RF-AUD01](requisitos.md#RF-AUD01), [RF-AUD03](requisitos.md#RF-AUD03), [RF-AUD04](requisitos.md#RF-AUD04) |
| Casos de Uso Relacionados | UC-AUD01                                                           |

**História**

Como instituição responsável pelo sistema,  
quero registrar automaticamente as ações dos professores com data, hora e usuário,  
para permitir rastreabilidade e geração de métricas confiáveis.

**Critérios de Aceitação**
- Ações relevantes de professores (criação/edição de disciplinas, unidades e materiais) devem ser registradas.
- Cada registro deve conter usuário, data, hora e tipo de entidade afetada.
- Registros de auditoria devem ser persistidos para consultas posteriores.

---

#### US-AUD02 — Restringir Visualização aos Próprios Dados

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-AUD02](requisitos.md#RF-AUD02)                                      |
| Casos de Uso Relacionados | UC-AUD02                                                           |

**História**

Como professor,  
quero visualizar apenas minhas próprias disciplinas, unidades e materiais,  
para garantir a privacidade e a segregação lógica dos dados.

**Critérios de Aceitação**
- Ao acessar listas de disciplinas, unidades e materiais, devo ver apenas registros pertencentes à minha conta.
- Não devo conseguir acessar dados de outros professores, mesmo por URL direta.

---

## 10. Configuração de Limites

#### US-LIMIT01 — Configurar Limites de Geração por Professor

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Funcionário do IPAAGS                                                   |
| Requisitos Relacionados| [RF-LIMIT01](requisitos.md#RF-LIMIT01), [RF-LIMIT02](requisitos.md#RF-LIMIT02), [RF-LIMIT05](requisitos.md#RF-LIMIT05) |
| Casos de Uso Relacionados | UC-LIMIT01                                                         |

**História**

Como funcionário do IPAAGS,  
quero definir e ajustar o limite global mensal de geração por disciplina atribuída,  
para controlar o uso dos recursos de IA de forma sustentável.

**Critérios de Aceitação**
- Devo conseguir definir um limite global mensal de geração para uma disciplina atribuída.
- O sistema deve calcular automaticamente o limite mensal total do professor multiplicando o limite global pela quantidade de disciplinas atribuídas a ele.
- Devo conseguir alterar esse limite global a qualquer momento, e novas gerações devem respeitar os valores atualizados.

---

#### US-LIMIT02 — Respeitar Limites e Notificar Professor

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Sistema                                                       |
| Requisitos Relacionados| [RF-LIMIT03](requisitos.md#RF-LIMIT03), [RF-LIMIT04](requisitos.md#RF-LIMIT04) |
| Casos de Uso Relacionados | UC-LIMIT02, UC-LIMIT03                                             |

**História**

Como professor,  
quero ser informado quando atingir o limite de geração de conteúdo e ter novas gerações bloqueadas,  
para entender meu consumo e evitar tentativas frustradas de uso da IA.

**Critérios de Aceitação**
- Quando o limite total calculado a partir das minhas disciplinas atribuídas for atingido, novas tentativas de geração devem ser bloqueadas.
- Ao tentar gerar conteúdo com limite atingido, devo receber mensagem clara indicando o motivo do bloqueio.
- Opcionalmente, devo poder visualizar o limite configurado por disciplina, meu limite total calculado e meu consumo atual.

---

## 11. Matriz de Rastreabilidade de Histórias de Usuário

### 11.1 Histórias de Usuário x Requisitos Funcionais

| História     | Requisitos Funcionais Relacionados                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------- |
| US-AUTH01    | RF-AUTH01                                                                                          |
| US-AUTH02    | RF-AUTH02                                                                                          |
| US-AUTH03    | RF-AUTH03                                                                                          |
| US-DISC01    | RF-DISC01, RF-DISC02, RF-DISC03, RF-DISC04, RF-DISC05                                              |
| US-UNIT01    | RF-UNIT01, RF-UNIT02, RF-UNIT03, RF-UNIT04, RF-UNIT05                                              |
| US-PLAN01    | RF-PLAN01, RF-PLAN02, RF-PLAN03, RF-PLAN04                                                         |
| US-AVAL01    | RF-AVAL01, RF-AVAL02, RF-AVAL03, RF-AVAL04                                                         |
| US-SLIDE01   | RF-SLIDE01, RF-SLIDE02, RF-SLIDE03, RF-SLIDE04                                                     |
| US-ADMIN01   | RF-ADMIN01, RF-ADMIN02, RF-ADMIN03, RF-ADMIN03A, RF-ADMIN03B, RF-ADMIN05, RF-ADMIN06, RF-ADMIN14  |
| US-ADMIN02   | RF-ADMIN04, RF-ADMIN06, RF-ADMIN09                                                                 |
| US-ADMIN03   | RF-ADMIN10, RF-ADMIN11, RF-ADMIN12, RF-ADMIN13                                                     |
| US-DASH01    | RF-DASH01, RF-DASH02, RF-DASH03, RF-DASH04, RF-DASH05, RF-DASH06, RF-DASH07, RF-DASH08, RF-DASH09  |
| US-DASH02    | RF-DASH10, RF-DASH11, RF-DASH12                                                                    |
| US-AUD01     | RF-AUD01, RF-AUD03, RF-AUD04                                                                       |
| US-AUD02     | RF-AUD02                                                                                           |
| US-LIMIT01   | RF-LIMIT01, RF-LIMIT02, RF-LIMIT05                                                                 |
| US-LIMIT02   | RF-LIMIT03, RF-LIMIT04                                                                             |

### 11.2 Histórias de Usuário x Casos de Uso

| História     | Casos de Uso Relacionados                                                   |
| ------------ | --------------------------------------------------------------------------- |
| US-AUTH01    | UC-AUTH01                                                                  |
| US-AUTH02    | UC-AUTH02                                                                  |
| US-AUTH03    | UC-AUTH03                                                                  |
| US-DISC01    | UC-DISC01, UC-DISC02, UC-DISC03, UC-DISC04                                 |
| US-UNIT01    | UC-UNIT01, UC-UNIT02, UC-UNIT03, UC-UNIT04, UC-UNIT05                      |
| US-PLAN01    | UC-PLAN01, UC-PLAN02, UC-PLAN03, UC-PLAN04                                 |
| US-AVAL01    | UC-AVAL01, UC-AVAL02, UC-AVAL03, UC-AVAL04                                 |
| US-SLIDE01   | UC-SLIDE01, UC-SLIDE02, UC-SLIDE03, UC-SLIDE04                             |
| US-ADMIN01   | UC-ADMIN01, UC-ADMIN02                                                     |
| US-ADMIN02   | UC-ADMIN02, UC-ADMIN04                                                     |
| US-ADMIN03   | UC-ADMIN05, UC-ADMIN06                                                     |
| US-DASH01    | UC-DASH01                                                                  |
| US-DASH02    | UC-DASH02                                                                  |
| US-AUD01     | UC-AUD01                                                                   |
| US-AUD02     | UC-AUD02                                                                   |
| US-LIMIT01   | UC-LIMIT01                                                                 |
| US-LIMIT02   | UC-LIMIT02, UC-LIMIT03                                                     |

