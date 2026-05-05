# Documento de Casos de Uso do Sistema

Este documento descreve os casos de uso do sistema de Cultura Digital, detalhando atores, requisitos relacionados, pré-condições, fluxos e pós-condições de cada funcionalidade.

---

## Visão de Requisitos Não Funcionais Relacionados

Os casos de uso a seguir estão associados a requisitos não funcionais (RNF) do sistema. A relação detalhada entre RNF e casos de uso está descrita na matriz de rastreabilidade do documento de requisitos, mas os principais vínculos são:

- RNF-UX01, RNF-UX02, RNF-UX03: aplicam-se a todos os casos de uso que envolvem interface web.
- RNF-PERF01: aplicável aos casos de uso de geração via IA (UC-UNIT02, UC-PLAN01, UC-AVAL01, UC-SLIDE01).
- RNF-PERF02: aplicável ao carregamento do dashboard (UC-DASH01).
- RNF-PERF03: aplicável aos casos de uso que envolvem download de PDFs ou relatórios (UC-PLAN01, UC-AVAL01, UC-SLIDE01, UC-DASH02).
- RNF-SEC01, RNF-SEC04: aplicáveis aos casos de uso que garantem isolamento e segregação de dados (por exemplo, UC-AUD02, UC-ADMIN02, UC-ADMIN03, UC-DASH01, UC-DASH02).
- RNF-SEC02, RNF-SEC03: aplicáveis aos processos de autenticação, cadastro e consulta com controle por perfil (UC-AUTH01–UC-AUTH03, UC-ADMIN01–UC-ADMIN06, UC-DASH01–UC-DASH02).
- RNF-LOG01, RNF-LOG02: aplicáveis a casos que registram logs e auditoria (UC-AUTH03, UC-DISC01, UC-DISC02, UC-AUD01, UC-ADMIN01, UC-ADMIN05, UC-DASH02).
- RNF-IA01, RNF-IA02, RNF-IA03: aplicáveis aos casos de uso que utilizam IA e aos casos de configuração/uso de limites (UC-UNIT02, UC-PLAN01, UC-AVAL01, UC-SLIDE01, UC-LIMIT01, UC-LIMIT02, UC-LIMIT03).
- RNF-DASH01: aplicável aos casos de uso de dashboard (UC-DASH01, UC-DASH02).

---

## 1. Autenticação

#### UC-AUTH01 — Realizar Login

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Gestor Municipal, Funcionário do IPAAGS                      |
| Requisitos Relacionados| [RF-AUTH01](requisitos.md#RF-AUTH01)                                    |
| Descrição              | Permite que o usuário acesse o sistema informando email e senha válidos, iniciando uma sessão autenticada. |

**Pré-condições**
- O usuário deve estar previamente cadastrado no sistema.
- O usuário não pode estar autenticado.
- O sistema deve estar disponível.

**Fluxo Principal**
1. O usuário acessa a tela de login.
2. O sistema exibe campos para email e senha.
3. O usuário informa seu email.
4. O usuário informa sua senha.
5. O usuário aciona a ação “Entrar”.
6. O sistema valida o formato do email.
7. O sistema valida as credenciais informadas.
8. O sistema identifica o perfil do usuário.
9. O sistema cria uma sessão autenticada.
10. O sistema redireciona o usuário para a página inicial do sistema.

**Pós-condições**
- O usuário está autenticado no sistema.
- Uma sessão ativa é criada.
- O usuário tem acesso apenas aos seus próprios dados e funcionalidades permitidas.

---

#### UC-AUTH02 — Realizar Logout

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Gestor Municipal, Funcionário do IPAAGS                      |
| Requisitos Relacionados| [RF-AUTH02](requisitos.md#RF-AUTH02)                                    |
| Descrição              | Permite que o usuário encerre sua sessão ativa no sistema.              |

**Pré-condições**
- O usuário deve estar autenticado.
- Deve existir uma sessão ativa.

**Fluxo Principal**
1. O usuário seleciona a opção “Sair”.
2. O sistema invalida a sessão ativa.
3. O sistema redireciona o usuário para a tela de login.

**Pós-condições**
- A sessão do usuário é encerrada.
- O usuário não possui mais acesso às funcionalidades protegidas.
- O sistema retorna ao estado não autenticado.

---

#### UC-AUTH03 — Recuperar Senha

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Gestor Municipal, Funcionário do IPAAGS                      |
| Requisitos Relacionados| [RF-AUTH03](requisitos.md#RF-AUTH03)                                    |
| Descrição              | Permite que o usuário solicite redefinição de senha através do email cadastrado. |

**Pré-condições**
- O usuário deve possuir email previamente cadastrado.
- O usuário não precisa estar autenticado.

**Fluxo Principal**
1. O usuário acessa a tela de login.
2. O usuário seleciona a opção “Esqueci minha senha”.
3. O sistema solicita o email do usuário.
4. O usuário informa seu email.
5. O sistema valida a existência do email.
6. O sistema envia um email contendo link de recuperação.
7. O usuário acessa o link recebido.
8. O sistema solicita nova senha.
9. O usuário informa a nova senha.
10. O sistema valida a nova senha.
11. O sistema atualiza a senha do usuário.
12. O sistema confirma a redefinição.
13. O sistema registra um log para auditar a recuperação da senha.

**Pós-condições**
- A senha do usuário é atualizada.
- O link enviado no email do usuário para recuperação é invalidado.
- O usuário pode realizar login com a nova senha.

---

## 2. Disciplinas

#### UC-DISC01 — Cadastrar Disciplina

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-DISC01](requisitos.md#RF-DISC01), [RF-DISC02](requisitos.md#RF-DISC02), [RF-DISC05](requisitos.md#RF-DISC05) |
| Descrição              | Permite que o professor cadastre uma nova disciplina entre as disciplinas previamente autorizadas em seu cadastro institucional, informando nome da disciplina, área de ensino, série e descrição opcional. |

**Pré-condições**
- O professor deve estar autenticado.
- O professor deve possuir sessão ativa.
- O professor deve possuir ao menos uma disciplina previamente atribuída pelo funcionário do IPAAGS.

**Fluxo Principal**
1. O professor acessa a área de disciplinas.
2. O professor seleciona a opção “Cadastrar disciplina”.
3. O sistema exibe apenas as disciplinas autorizadas para aquele professor.
4. O professor seleciona uma das disciplinas autorizadas.
5. O professor informa a área de ensino, a série e a descrição (opcional).
6. O professor confirma o cadastro.
7. O sistema valida os dados informados.
8. O sistema verifica se a disciplina selecionada está entre as disciplinas atribuídas ao professor.
9. O sistema registra a disciplina associada ao professor.
10. O sistema atualiza a lista de disciplinas do professor.
11. O sistema apresenta confirmação visual do cadastro.
12. O sistema registra um log para auditar a criação da disciplina.

**Pós-condições**
- A disciplina é persistida no sistema.
- A disciplina fica vinculada exclusivamente ao professor.
- O professor pode criar materiais associados à nova disciplina.
- O sistema mantém a restrição de cadastro apenas às disciplinas autorizadas para o professor.

---

#### UC-DISC02 — Excluir Disciplina

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-DISC03](requisitos.md#RF-DISC03)                                    |
| Descrição              | Permite que o professor remova uma disciplina previamente cadastrada.   |

**Pré-condições**
- O professor deve estar autenticado.
- A disciplina deve existir.
- A disciplina deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa a lista de disciplinas.
2. O professor seleciona uma disciplina.
3. O professor aciona a opção “Excluir”.
4. O sistema solicita confirmação da exclusão.
5. O professor confirma a exclusão.
6. O sistema remove a disciplina.
7. O sistema atualiza a lista apresentada.
8. O sistema registra um log para auditar a exclusão da disciplina.

**Pós-condições**
- A disciplina é removida permanentemente.
- Materiais associados deixam de estar disponíveis.
- A lista de disciplinas é atualizada.

---

#### UC-DISC03 — Visualizar Lista de Disciplinas

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-DISC04](requisitos.md#RF-DISC04)                                    |
| Descrição              | Permite que o professor visualize todas as disciplinas previamente cadastradas em sua conta. |

**Pré-condições**
- O professor deve estar autenticado.

**Fluxo Principal**
1. O professor acessa o painel principal.
2. O professor seleciona a opção “Minhas disciplinas”.
3. O sistema recupera todas as disciplinas vinculadas ao professor.
4. O sistema exibe a lista de disciplinas cadastradas.

**Pós-condições**
- O professor visualiza apenas suas próprias disciplinas.
- Nenhum dado é alterado.

---

#### UC-DISC04 — Restringir Cadastro às Disciplinas Atribuídas

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-DISC01](requisitos.md#RF-DISC01), [RF-DISC05](requisitos.md#RF-DISC05) |
| Descrição              | Garante que o professor só consiga cadastrar disciplinas que tenham sido previamente atribuídas a ele pelo funcionário do IPAAGS. |

**Pré-condições**
- O professor deve estar autenticado.
- O professor deve possuir disciplinas atribuídas em seu cadastro institucional.

**Fluxo Principal**
1. O professor acessa a área de disciplinas.
2. O professor seleciona a opção “Cadastrar disciplina”.
3. O sistema consulta a lista de disciplinas atribuídas ao professor.
4. O sistema exibe somente essas disciplinas como opções válidas de cadastro.
5. Caso o professor tente informar disciplina diferente das autorizadas, o sistema bloqueia a operação.

**Pós-condições**
- O professor não consegue cadastrar disciplinas fora da sua autorização institucional.

---

## 3. Unidades

#### UC-UNIT01 — Criar Unidade Manualmente

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-UNIT01](requisitos.md#RF-UNIT01)                                    |
| Descrição              | Permite que o professor crie manualmente uma unidade vinculada a uma disciplina, informando tema obrigatório e descrição opcional. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir ao menos uma disciplina cadastrada.
- Deve existir uma disciplina selecionada.
- A disciplina deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa uma disciplina.
2. O professor seleciona a opção “Criar unidade”.
3. O sistema apresenta campos para tema e descrição.
4. O professor informa o tema da unidade.
5. O professor informa a descrição (opcional).
6. O professor confirma a criação.
7. O sistema valida os dados informados.
8. O sistema registra a unidade vinculada à disciplina.
9. O sistema atualiza a lista de unidades.

**Pós-condições**
- A unidade é criada e associada à disciplina.
- A unidade passa a estar disponível para geração de materiais.

---

#### UC-UNIT02 — Gerar Sugestão Automática de Unidade via IA

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-UNIT02](requisitos.md#RF-UNIT02)                                    |
| Descrição              | Permite que o sistema gere automaticamente sugestões de unidades utilizando IA, de forma acessível ao professor. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir ao menos uma disciplina cadastrada.
- Deve existir uma disciplina selecionada.
- A disciplina deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa uma disciplina.
2. O professor seleciona a opção “Sugerir unidades”.
3. O sistema coleta dados da disciplina (área, série e, se houver, descrição).
4. O sistema envia os dados para o mecanismo de IA.
5. O sistema recebe as sugestões de unidades.
6. O sistema apresenta as sugestões ao professor.
7. O professor seleciona uma ou mais sugestões.
8. O sistema registra as unidades selecionadas.

**Pós-condições**
- Uma ou mais unidades sugeridas são adicionadas à disciplina.
- As unidades ficam disponíveis para edição ou exclusão.

---

#### UC-UNIT03 — Visualizar Lista de Unidades

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-UNIT03](requisitos.md#RF-UNIT03)                                    |
| Descrição              | Permite que o professor visualize todas as unidades cadastradas ou geradas para uma disciplina específica. |

**Pré-condições**
- O professor deve estar autenticado.
- A disciplina deve existir.

**Fluxo Principal**
1. O professor seleciona uma disciplina.
2. O sistema recupera as unidades associadas.
3. O sistema apresenta a lista de unidades.

**Pós-condições**
- O professor visualiza todas as unidades da disciplina.
- Nenhum dado é alterado.

---

#### UC-UNIT04 — Editar Unidade

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-UNIT04](requisitos.md#RF-UNIT04)                                    |
| Descrição              | Permite que o professor altere o tema e/ou descrição de uma unidade existente. |

**Pré-condições**
- O professor deve estar autenticado.
- A unidade deve existir.
- A unidade deve pertencer ao professor.

**Fluxo Principal**
1. O professor seleciona uma unidade.
2. O professor aciona a opção “Editar”.
3. O sistema exibe os dados atuais da unidade.
4. O professor altera o tema e/ou descrição.
5. O professor confirma a edição.
6. O sistema valida os dados.
7. O sistema atualiza a unidade.

**Pós-condições**
- A unidade é atualizada com os novos dados.

---

#### UC-UNIT05 — Excluir Unidade

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-UNIT05](requisitos.md#RF-UNIT05)                                    |
| Descrição              | Permite que o professor remova uma unidade previamente cadastrada.      |

**Pré-condições**
- O professor deve estar autenticado.
- A unidade deve existir.
- A unidade deve pertencer ao professor.

**Fluxo Principal**
1. O professor seleciona uma unidade.
2. O professor aciona a opção “Excluir”.
3. O sistema solicita confirmação.
4. O professor confirma a exclusão.
5. O sistema remove a unidade.
6. O sistema atualiza a lista apresentada.

**Pós-condições**
- A unidade é removida permanentemente.
- Materiais associados deixam de estar disponíveis.

---

## 4. Plano de Aula

#### UC-PLAN01 — Gerar Plano de Aula via IA

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-PLAN01](requisitos.md#RF-PLAN01)                                    |
| Descrição              | Permite que o sistema gere automaticamente um plano de aula em PDF para uma unidade selecionada, utilizando IA e considerando as normas educacionais aplicáveis. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir ao menos uma disciplina cadastrada.
- Deve existir ao menos uma unidade cadastrada.
- A unidade deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa uma unidade.
2. O professor seleciona a opção “Gerar plano de aula”.
3. O sistema coleta os dados da disciplina e da unidade.
4. O sistema envia os dados para o mecanismo de IA.
5. O sistema aguarda o processamento do conteúdo.
6. O sistema recebe o plano de aula gerado.
7. O sistema exibe o conteúdo na página.
8. O sistema converte o conteúdo em PDF e disponibiliza o download.
9. O sistema associa o plano de aula à unidade.
10. O sistema apresenta confirmação da geração ao professor.

**Pós-condições**
- Um plano de aula em PDF é criado.
- O plano de aula fica vinculado à unidade.
- O plano de aula passa a estar disponível para visualização, edição ou exclusão.

---

#### UC-PLAN02 — Visualizar Plano de Aula

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-PLAN02](requisitos.md#RF-PLAN02)                                    |
| Descrição              | Permite que o professor visualize o plano de aula previamente gerado para uma unidade. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir um plano de aula associado à unidade.

**Fluxo Principal**
1. O professor acessa uma unidade.
2. O sistema apresenta o plano de aula ao professor na página de material.

**Pós-condições**
- O professor visualiza o plano de aula.
- Nenhum dado é alterado.

---

#### UC-PLAN03 — Editar Plano de Aula

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-PLAN03](requisitos.md#RF-PLAN03)                                    |
| Descrição              | Permite que o professor edite o conteúdo do plano de aula gerado pelo sistema. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir um plano de aula associado à unidade.
- O plano de aula deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa o plano de aula.
2. O professor seleciona a opção “Editar”.
3. O sistema apresenta o conteúdo do plano de aula em modo editável.
4. O professor realiza as alterações desejadas.
5. O professor confirma a edição.
6. O sistema valida o conteúdo atualizado.
7. O sistema salva as alterações.

**Pós-condições**
- O plano de aula é atualizado.
- A nova versão passa a ser a versão vigente para visualização, edição, exclusão e download.

---

#### UC-PLAN04 — Excluir Plano de Aula

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-PLAN04](requisitos.md#RF-PLAN04)                                    |
| Descrição              | Permite que o professor remova permanentemente um plano de aula associado a uma unidade. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir um plano de aula associado à unidade.
- O plano de aula deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa o plano de aula.
2. O professor seleciona a opção “Excluir”.
3. O sistema solicita confirmação.
4. O professor confirma a exclusão.
5. O sistema remove o plano de aula.
6. O sistema atualiza o estado da unidade.

**Pós-condições**
- O plano de aula é removido permanentemente.
- A unidade deixa de possuir plano de aula associado.

---

## 5. Atividade Avaliativa

#### UC-AVAL01 — Gerar Atividade Avaliativa via IA

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-AVAL01](requisitos.md#RF-AVAL01)                                    |
| Descrição              | Permite que o sistema gere automaticamente uma atividade avaliativa em PDF para uma unidade selecionada, utilizando IA e um banco de questões educacionais. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir ao menos uma disciplina cadastrada.
- Deve existir ao menos uma unidade cadastrada.
- A unidade deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa uma unidade.
2. O professor seleciona a opção “Gerar atividade avaliativa”.
3. O sistema coleta os dados da disciplina e da unidade.
4. O sistema envia os dados para o mecanismo de IA.
5. O sistema consulta o banco de questões aplicável.
6. O sistema recebe a atividade avaliativa gerada.
7. O sistema exibe as questões na página.
8. O sistema converte o conteúdo em PDF e disponibiliza para download.
9. O sistema associa a atividade avaliativa à unidade.
10. O sistema apresenta confirmação da geração ao professor.

**Pós-condições**
- Uma atividade avaliativa em PDF é criada.
- A atividade avaliativa fica vinculada à unidade.
- A atividade passa a estar disponível para visualização, edição ou exclusão.

---

#### UC-AVAL02 — Visualizar Atividade Avaliativa

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-AVAL02](requisitos.md#RF-AVAL02)                                    |
| Descrição              | Permite que o professor visualize a atividade avaliativa previamente gerada para uma unidade. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir uma atividade avaliativa associada à unidade.

**Fluxo Principal**
1. O professor acessa uma unidade.
2. O sistema apresenta a atividade avaliativa ao professor na página de material.

**Pós-condições**
- O professor visualiza a atividade avaliativa.
- Nenhum dado é alterado.

---

#### UC-AVAL03 — Editar Atividade Avaliativa

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-AVAL03](requisitos.md#RF-AVAL03)                                    |
| Descrição              | Permite que o professor edite o conteúdo da atividade avaliativa gerada pelo sistema. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir uma atividade avaliativa associada à unidade.
- A atividade avaliativa deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa a atividade avaliativa.
2. O professor seleciona a opção “Editar”.
3. O sistema apresenta o conteúdo em modo editável.
4. O professor realiza as alterações desejadas.
5. O professor confirma a edição.
6. O sistema valida o conteúdo atualizado.
7. O sistema salva as alterações.

**Pós-condições**
- A atividade avaliativa é atualizada.
- A nova versão passa a ser a versão vigente para visualização, edição, exclusão e download.

---

#### UC-AVAL04 — Excluir Atividade Avaliativa

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-AVAL04](requisitos.md#RF-AVAL04)                                    |
| Descrição              | Permite que o professor remova permanentemente uma atividade avaliativa associada a uma unidade. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir uma atividade avaliativa associada à unidade.
- A atividade avaliativa deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa a atividade avaliativa.
2. O professor seleciona a opção “Excluir”.
3. O sistema solicita confirmação.
4. O professor confirma a exclusão.
5. O sistema remove a atividade avaliativa.
6. O sistema atualiza o estado da unidade.

**Pós-condições**
- A atividade avaliativa é removida permanentemente.
- A unidade deixa de possuir atividade avaliativa associada.

---

## 6. Slides

#### UC-SLIDE01 — Gerar Slides via IA

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-SLIDE01](requisitos.md#RF-SLIDE01)                                  |
| Descrição              | Permite que o sistema gere automaticamente slides educacionais em formatos PDF e PPTX para uma unidade selecionada, utilizando IA e considerando as normas da BNCC. |

**Pré-condições**
- O professor deve estar autenticado.
- Deve existir ao menos uma disciplina cadastrada.
- Deve existir ao menos uma unidade cadastrada.
- A unidade deve pertencer ao professor.

**Fluxo Principal**
1. O professor acessa uma unidade.
2. O professor seleciona a opção “Gerar slides”.
3. O sistema coleta os dados da disciplina e da unidade.
4. O sistema envia os dados para o mecanismo de IA.
5. O sistema aguarda o processamento do conteúdo.
6. O sistema recebe os slides gerados.
7. O sistema converte os slides para PDF e PPTX.
8. O sistema associa os arquivos à unidade.
9. O sistema apresenta confirmação da geração ao professor.

**Pós-condições**
- Slides em PDF e PPTX são criados.
- Os slides ficam vinculados à unidade.
- Os slides passam a estar disponíveis para visualização, edição e exclusão.

---

#### UC-SLIDE02 — Visualizar Slides

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-SLIDE02](requisitos.md#RF-SLIDE02)                                  |
| Descrição              | Permite que o professor visualize os slides previamente gerados para uma unidade. |

**Pré-condições**
- O professor deve estar autenticado.
- Devem existir slides associados à unidade.

**Fluxo Principal**
1. O professor acessa uma unidade.
2. O sistema apresenta o slide ao professor na página de material.

**Pós-condições**
- O professor visualiza os slides.
- Nenhum dado é alterado.

---

#### UC-SLIDE03 — Editar Slides

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-SLIDE03](requisitos.md#RF-SLIDE03)                                  |
| Descrição              | Permite que o professor edite o conteúdo dos slides gerados pelo sistema. |

**Pré-condições**
- O professor deve estar autenticado.
- Devem existir slides associados à unidade.
- Os slides devem pertencer ao professor.

**Fluxo Principal**
1. O professor acessa os slides.
2. O professor seleciona a opção “Editar”.
3. O sistema disponibiliza o conteúdo em modo editável.
4. O professor realiza as alterações desejadas.
5. O professor confirma a edição.
6. O sistema valida as alterações.
7. O sistema salva a nova versão dos slides.

**Pós-condições**
- Os slides são atualizados.
- A versão editada passa a ser a versão vigente.

---

#### UC-SLIDE04 — Excluir Slides

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor                                                               |
| Requisitos Relacionados| [RF-SLIDE04](requisitos.md#RF-SLIDE04)                                  |
| Descrição              | Permite que o professor remova permanentemente os slides associados a uma unidade. |

**Pré-condições**
- O professor deve estar autenticado.
- Devem existir slides associados à unidade.
- Os slides devem pertencer ao professor.

**Fluxo Principal**
1. O professor acessa os slides de uma unidade.
2. O professor seleciona a opção “Excluir”.
3. O sistema solicita confirmação da exclusão.
4. O professor confirma a exclusão.
5. O sistema remove os arquivos de slides vinculados à unidade.
6. O sistema atualiza o estado da unidade.

**Pós-condições**
- Os slides são removidos permanentemente.
- A unidade deixa de possuir slides associados.

---

## 7. Gestão Institucional

#### UC-ADMIN01 — Cadastrar Professores por Lista Institucional

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Funcionário do IPAAGS                                                   |
| Requisitos Relacionados| [RF-ADMIN01](requisitos.md#RF-ADMIN01), [RF-ADMIN02](requisitos.md#RF-ADMIN02), [RF-ADMIN03](requisitos.md#RF-ADMIN03), [RF-ADMIN03A](requisitos.md#RF-ADMIN03A), [RF-ADMIN03B](requisitos.md#RF-ADMIN03B), [RF-ADMIN14](requisitos.md#RF-ADMIN14) |
| Descrição              | Permite que o funcionário do IPAAGS cadastre professores a partir de uma lista fornecida pelo gestor do município, associando cada professor ao respectivo município, gerando automaticamente credenciais iniciais de acesso e definindo as disciplinas que esse professor está autorizado a lecionar na plataforma, com possibilidade de ajuste posterior dessas autorizações. |

**Pré-condições**
- O funcionário do IPAAGS deve estar autenticado.
- Deve existir uma lista de professores fornecida pelo gestor do município.

**Fluxo Principal**
1. O funcionário do IPAAGS acessa o painel administrativo.
2. O funcionário seleciona a opção “Cadastrar professores”.
3. O sistema solicita o upload ou inserção da lista de professores.
4. O funcionário fornece a lista contendo nome, email, telefone, município e disciplinas autorizadas.
5. O sistema valida os dados recebidos.
6. Para cada professor da lista, o sistema:
   - Cria um registro de professor.
   - Associa o professor ao município correspondente.
   - Vincula as disciplinas autorizadas ao professor.
   - Gera uma senha provisória.
   - Cria credenciais com email real.
7. O sistema registra todos os professores importados.
8. O sistema exibe confirmação do cadastro em lote.

**Pós-condições**
- Professores são cadastrados no sistema.
- Cada professor está vinculado a um município específico.
- Cada professor possui uma lista institucional de disciplinas autorizadas.
- Cada professor possui email válido e senha provisória.
- Professores podem acessar o sistema e alterar a senha no primeiro login.

---

#### UC-ADMIN02 — Consultar Professores e Dados Cadastrais

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor do Município, Funcionário do IPAAGS                              |
| Requisitos Relacionados| [RF-ADMIN04](requisitos.md#RF-ADMIN04), [RF-ADMIN05](requisitos.md#RF-ADMIN05), [RF-ADMIN06](requisitos.md#RF-ADMIN06), [RF-ADMIN03B](requisitos.md#RF-ADMIN03B), [RF-ADMIN14](requisitos.md#RF-ADMIN14) |
| Descrição              | Permite que gestores visualizem apenas professores do seu município e que o funcionário do IPAAGS visualize professores de todos os municípios, incluindo seus dados cadastrais e as disciplinas institucionais atribuídas; também permite ao funcionário do IPAAGS alterar, após o cadastro inicial, as disciplinas autorizadas de cada professor. |

**Pré-condições**
- O usuário deve estar autenticado.

**Fluxo Principal**
1. O ator acessa o painel institucional.
2. O ator seleciona a opção “Professores”.
3. O sistema identifica o perfil do usuário:
   - Se gestor: filtra professores apenas do seu município.
   - Se IPAAGS: recupera professores de todos os municípios.
4. O sistema apresenta a lista de professores.
5. O ator seleciona um professor.
6. O sistema exibe os dados cadastrais (nome, endereço, telefone e email).
7. O sistema exibe as disciplinas atribuídas institucionalmente ao professor.

**Fluxo Alternativo A — Alterar Disciplinas Autorizadas (IPAAGS)**
- Condição: o ator possui perfil de funcionário do IPAAGS e aciona a ação de edição.
1. O funcionário do IPAAGS seleciona a opção “Editar disciplinas autorizadas” do professor.
2. O sistema exibe a lista atual de disciplinas autorizadas.
3. O funcionário do IPAAGS adiciona e/ou remove disciplinas autorizadas.
4. O sistema valida as alterações informadas.
5. O sistema atualiza as disciplinas autorizadas do professor.

**Pós-condições**
- Se houver apenas consulta, os dados são apenas visualizados.
- Se houver edição pelo funcionário do IPAAGS, as disciplinas autorizadas do professor são atualizadas.

---

#### UC-ADMIN03 — Visualizar Métricas Institucionais

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor do Município, Funcionário do IPAAGS                              |
| Requisitos Relacionados| [RF-ADMIN07](requisitos.md#RF-ADMIN07), [RF-ADMIN08](requisitos.md#RF-ADMIN08) |
| Descrição              | Permite que gestores visualizem métricas apenas do seu município e que o funcionário do IPAAGS visualize métricas consolidadas de todos os municípios. |

**Pré-condições**
- O usuário deve estar autenticado.

**Fluxo Principal**
1. O ator acessa o dashboard institucional.
2. O sistema identifica o perfil do usuário.
3. O sistema carrega as métricas:
   - Gestor: somente professores do seu município.
   - IPAAGS: todos os municípios.
4. O sistema apresenta indicadores de uso dos professores.

**Pós-condições**
- As métricas são exibidas conforme o perfil do ator.

---

#### UC-ADMIN04 — Bloquear Permissão para o Gestor Cadastrar Professores

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor do Município                                                     |
| Requisitos Relacionados| [RF-ADMIN09](requisitos.md#RF-ADMIN09)                                  |
| Descrição              | Garante que o gestor do município não possua permissão para cadastrar professores. |

**Pré-condições**
- O gestor deve estar autenticado.

**Fluxo Principal**
1. O gestor acessa o painel institucional.
2. O gestor tenta acessar funcionalidade de cadastro de professor.
3. O sistema verifica o perfil do usuário.
4. O sistema bloqueia o acesso à funcionalidade.

**Pós-condições**
- Nenhum professor é cadastrado pelo gestor.

---

#### UC-ADMIN05 — Cadastrar Gestores Municipais

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Funcionário do IPAAGS                                                   |
| Requisitos Relacionados| [RF-ADMIN10](requisitos.md#RF-ADMIN10), [RF-ADMIN11](requisitos.md#RF-ADMIN11), [RF-ADMIN12](requisitos.md#RF-ADMIN12) |
| Descrição              | Permite que o funcionário do IPAAGS cadastre gestores municipais, associando cada gestor a um município e gerando credenciais iniciais de acesso. |

**Pré-condições**
- O funcionário do IPAAGS deve estar autenticado.
- Deve existir uma lista ou formulário com dados dos gestores (nome, email, município).

**Fluxo Principal**
1. O funcionário do IPAAGS acessa o painel administrativo.
2. O funcionário seleciona a opção “Cadastrar gestores”.
3. O sistema solicita o preenchimento de dados ou upload de lista de gestores.
4. O funcionário fornece os dados de cada gestor (nome, email, município).
5. O sistema valida os dados recebidos.
6. Para cada gestor informado, o sistema:
   - Cria um registro de gestor.
   - Associa o gestor a um único município.
   - Gera uma senha provisória.
   - Cria credenciais com email real.
7. O sistema registra todos os gestores cadastrados.
8. O sistema exibe confirmação do cadastro.

**Pós-condições**
- Gestores são cadastrados no sistema.
- Cada gestor está vinculado a um único município.
- Cada gestor possui email válido e senha provisória.
- Gestores podem acessar o sistema e alterar a senha no primeiro login.

---

#### UC-ADMIN06 — Bloquear Permissão para o Gestor Cadastrar Gestores

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor do Município                                                     |
| Requisitos Relacionados| [RF-ADMIN13](requisitos.md#RF-ADMIN13)                                  |
| Descrição              | Garante que o gestor municipal não possua permissão para cadastrar novos gestores. |

**Pré-condições**
- O gestor deve estar autenticado.

**Fluxo Principal**
1. O gestor acessa o painel institucional.
2. O gestor tenta acessar funcionalidade de cadastro de gestor.
3. O sistema verifica o perfil do usuário.
4. O sistema bloqueia o acesso à funcionalidade.

**Pós-condições**
- Nenhum gestor é cadastrado por outro gestor.

---

## 8. Dashboard e Métricas

#### UC-DASH01 — Visualizar Dashboard

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor do Município, Funcionário do IPAAGS                              |
| Requisitos Relacionados| [RF-DASH01](requisitos.md#RF-DASH01), [RF-DASH02](requisitos.md#RF-DASH02), [RF-DASH03](requisitos.md#RF-DASH03), [RF-DASH04](requisitos.md#RF-DASH04), [RF-DASH05](requisitos.md#RF-DASH05), [RF-DASH06](requisitos.md#RF-DASH06), [RF-DASH07](requisitos.md#RF-DASH07), [RF-DASH08](requisitos.md#RF-DASH08), [RF-DASH09](requisitos.md#RF-DASH09) |
| Descrição              | Permite que o gestor do município ou o funcionário do IPAAGS visualizem um dashboard consolidado contendo métricas sobre disciplinas cadastradas e materiais gerados, com possibilidade de filtragem e escopo variável conforme o perfil do usuário. |

**Pré-condições**
- O usuário deve estar autenticado.
- O usuário deve possuir perfil de gestor ou funcionário do IPAAGS.
- Devem existir dados registrados no sistema.

**Fluxo Principal**
1. O usuário acessa o painel administrativo.
2. O usuário seleciona a opção “Dashboard”.
3. O sistema identifica o perfil do usuário autenticado.
4. O sistema carrega os dados consolidados.
5. O sistema apresenta visão holística das métricas disponíveis.
6. O sistema exibe indicadores como:
   - quantidade de disciplinas cadastradas por área;
   - quantidade de materiais gerados por disciplina.
7. O usuário pode aplicar filtros por:
   - data;
   - disciplina;
   - área de ensino.
8. O sistema atualiza o dashboard conforme os filtros selecionados.

**Fluxo Alternativo A — Gestor do Município**
- Condição: o usuário possui perfil de gestor.
1. O sistema restringe os dados apenas aos professores vinculados ao município do gestor.
2. O sistema apresenta somente as atividades realizadas pelos professores daquele município.

**Fluxo Alternativo B — Funcionário do IPAAGS**
- Condição: o usuário possui perfil de funcionário do IPAAGS.
1. O sistema carrega dados de todos os municípios.
2. O sistema apresenta atividades realizadas por professores de todos os municípios.

**Pós-condições**
- O usuário visualiza métricas conforme seu nível de acesso.
- O dashboard permanece disponível para exportação.

---

#### UC-DASH02 — Exportar Relatórios do Dashboard

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Gestor do Município, Funcionário do IPAAGS                              |
| Requisitos Relacionados| [RF-DASH10](requisitos.md#RF-DASH10), [RF-DASH11](requisitos.md#RF-DASH11), [RF-DASH12](requisitos.md#RF-DASH12) |
| Descrição              | Permite que o gestor do município ou funcionário do IPAAGS realizem o download dos dados exibidos no dashboard em formato de relatório PDF. |

**Pré-condições**
- O usuário deve estar autenticado.
- O usuário deve possuir perfil de gestor ou funcionário do IPAAGS.
- O dashboard deve estar carregado com dados.

**Fluxo Principal**
1. O usuário visualiza o dashboard.
2. O usuário seleciona a opção “Exportar relatório”.
3. O sistema coleta os dados atualmente exibidos (incluindo filtros ativos).
4. O sistema gera o relatório em formato PDF.
5. O sistema disponibiliza o arquivo para download.
6. O usuário realiza o download.

**Fluxo Alternativo A — Gestor do Município**
- Condição: o usuário possui perfil de gestor.
1. O sistema inclui apenas dados referentes ao município do gestor.

**Fluxo Alternativo B — Funcionário do IPAAGS**
- Condição: o usuário possui perfil de funcionário do IPAAGS.
1. O sistema inclui dados consolidados de todos os municípios.

**Pós-condições**
- O relatório é baixado pelo usuário.
- Nenhum dado do sistema é alterado.

---

## 9. Auditoria

#### UC-AUD01 — Registrar Ações do Professor

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor (indiretamente), Sistema                                      |
| Requisitos Relacionados| [RF-AUD01](requisitos.md#RF-AUD01), [RF-AUD03](requisitos.md#RF-AUD03), [RF-AUD04](requisitos.md#RF-AUD04) |
| Descrição              | Caso de uso automático responsável por registrar todas as ações relevantes realizadas pelo professor, incluindo criação de disciplinas, unidades e materiais, armazenando também data, hora e identificação do usuário responsável. |

**Pré-condições**
- O professor deve estar autenticado.
- Uma ação relevante deve ter sido executada (criação, edição ou geração de conteúdo).

**Fluxo Principal**
1. O professor executa uma ação no sistema (por exemplo, criar disciplina, unidade ou material).
2. O sistema identifica o tipo da ação realizada.
3. O sistema captura o identificador do professor.
4. O sistema registra a data e hora da ação.
5. O sistema registra o tipo de entidade afetada (disciplina, unidade ou material).
6. O sistema persiste as informações no repositório de auditoria.

**Pós-condições**
- A ação fica registrada para fins de métricas e rastreabilidade.
- O registro contém: usuário, data, hora e tipo de ação.

---

#### UC-AUD02 — Restringir Visualização aos Próprios Dados

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Sistema                                                       |
| Requisitos Relacionados| [RF-AUD02](requisitos.md#RF-AUD02)                                      |
| Descrição              | Garante que o professor visualize apenas seus próprios dados, disciplinas, unidades e materiais. |

**Pré-condições**
- O professor deve estar autenticado.

**Fluxo Principal**
1. O professor solicita acesso a qualquer informação do sistema.
2. O sistema identifica o usuário autenticado.
3. O sistema filtra os dados pelo identificador do professor.
4. O sistema retorna somente registros pertencentes ao professor.

**Pós-condições**
- Nenhum dado de outros professores é exibido.
- A segregação lógica é mantida.

---

## 10. Configuração de Limites

#### UC-LIMIT01 — Configurar Limites de Geração de Conteúdo

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Funcionário do IPAAGS                                                   |
| Requisitos Relacionados| [RF-LIMIT01](requisitos.md#RF-LIMIT01), [RF-LIMIT02](requisitos.md#RF-LIMIT02), [RF-LIMIT05](requisitos.md#RF-LIMIT05) |
| Descrição              | Permite que o funcionário do IPAAGS defina e altere o limite global mensal de geração de conteúdo por disciplina atribuída, a partir do qual o sistema calcula automaticamente o limite total de cada professor. |

**Pré-condições**
- O funcionário do IPAAGS deve estar autenticado.

**Fluxo Principal**
1. O funcionário acessa o painel administrativo.
2. O funcionário seleciona a opção “Configurar limites de geração”.
3. O sistema exibe o valor global configurável para uma disciplina atribuída.
4. O funcionário informa ou ajusta o limite global desejado.
5. O sistema valida o valor informado.
6. O sistema recalcula o limite total de cada professor multiplicando o valor global pela quantidade de disciplinas atribuídas a ele.
7. O sistema salva os limites definidos.
8. O sistema aplica os novos limites a futuras operações de geração de conteúdo.

**Pós-condições**
- O limite global por disciplina fica registrado no sistema.
- O limite total dos professores é recalculado conforme a quantidade de disciplinas atribuídas.
- Os limites podem ser ajustados a qualquer momento pelo funcionário do IPAAGS.

---

#### UC-LIMIT02 — Bloquear Geração ao Atingir Limite

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor (indiretamente), Sistema                                      |
| Requisitos Relacionados| [RF-LIMIT03](requisitos.md#RF-LIMIT03)                                  |
| Descrição              | Impede que o professor gere novos conteúdos quando o limite total de geração calculado a partir das disciplinas atribuídas for atingido. |

**Pré-condições**
- O professor deve estar autenticado.
- Devem existir limites configurados para o professor.

**Fluxo Principal**
1. O professor tenta gerar um novo conteúdo (unidade, plano de aula, atividade avaliativa ou slides).
2. O sistema identifica o professor que está solicitando a geração.
3. O sistema verifica o consumo atual de geração de conteúdo do professor.
4. O sistema compara o consumo com os limites definidos.
5. Se o limite já tiver sido atingido, o sistema bloqueia a operação de geração.
6. O sistema apresenta mensagem informando que o limite foi atingido.

**Pós-condições**
- Nenhum novo conteúdo é gerado quando o limite é excedido.
- O consumo permanece dentro dos limites configurados.

---

#### UC-LIMIT03 — Notificar Professor sobre Limite Atingido

| Campo                  | Detalhe                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| Atores                 | Professor, Sistema                                                       |
| Requisitos Relacionados| [RF-LIMIT04](requisitos.md#RF-LIMIT04)                                  |
| Descrição              | Informa ao professor quando o limite de geração de conteúdo calculado a partir das disciplinas atribuídas for atingido. |

**Pré-condições**
- O professor deve estar autenticado.
- Devem existir limites configurados para o professor.

**Fluxo Principal**
1. O professor tenta gerar um novo conteúdo ou acessa a área de geração.
2. O sistema verifica o consumo atual de geração de conteúdo do professor.
3. O sistema identifica que o limite de geração foi atingido.
4. O sistema exibe mensagem clara informando que o limite foi atingido e que novas gerações não são permitidas.
5. Opcionalmente, o sistema pode exibir o valor global por disciplina, o limite total calculado e o consumo atual.

**Pós-condições**
- O professor é informado do limite atingido.
- O professor compreende que não poderá gerar novos conteúdos até ajuste administrativo dos limites.
