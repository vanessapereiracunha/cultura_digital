# Documento de Requisitos do Sistema

Este documento especifica o sistema de Cultura Digital, fornecendo aos desenvolvedores as informações necessárias para o projeto, implementação, testes e homologação do sistema.

---

## 1. Requisitos Funcionais (RF)

### 1.1 Autenticação (RF-AUTH)

| Código      | Descrição                                                      |
| ----------- | -------------------------------------------------------------- |
| <a id="RF-AUTH01"></a>RF-AUTH01   | O usuário deve realizar login usando email e senha.           |
| <a id="RF-AUTH02"></a>RF-AUTH02   | O usuário deve realizar logout.                               |
| <a id="RF-AUTH03"></a>RF-AUTH03   | O usuário deve recuperar senha por email.                     |

### 1.2 Disciplinas (RF-DISC)

| Código      | Descrição                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------- |
| <a id="RF-DISC01"></a>RF-DISC01   | O usuário professor deve poder cadastrar disciplinas apenas entre as disciplinas previamente atribuídas a ele pelo funcionário do IPAAGS. |
| <a id="RF-DISC02"></a>RF-DISC02   | O usuário professor deve realizar o cadastro de uma disciplina autorizada informando nome da disciplina, área de ensino, série e (opcionalmente) descrição. |
| <a id="RF-DISC03"></a>RF-DISC03   | O usuário professor deve poder excluir uma disciplina.                                            |
| <a id="RF-DISC04"></a>RF-DISC04   | O usuário professor deve visualizar uma lista de suas disciplinas cadastradas.                    |
| <a id="RF-DISC05"></a>RF-DISC05   | O sistema deve impedir o cadastro de disciplinas não atribuídas ao professor no momento do seu cadastro institucional. |

### 1.3 Unidades (RF-UNIT)

| Código      | Descrição                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------- |
| <a id="RF-UNIT01"></a>RF-UNIT01   | O usuário professor pode criar unidade dentro de uma disciplina manualmente informando tema e (opcionalmente) descrição. |
| <a id="RF-UNIT02"></a>RF-UNIT02   | O sistema deve sugerir unidades automaticamente via IA.                                           |
| <a id="RF-UNIT03"></a>RF-UNIT03   | O usuário professor deve visualizar uma lista de unidades de uma disciplina.                      |
| <a id="RF-UNIT04"></a>RF-UNIT04   | O usuário professor deve poder editar uma unidade.                                                |
| <a id="RF-UNIT05"></a>RF-UNIT05   | O usuário professor deve poder excluir uma unidade.                                               |

### 1.4 Plano de Aula (RF-PLAN)

| Código      | Descrição                                                                                                                                    |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="RF-PLAN01"></a>RF-PLAN01   | O sistema deve gerar automaticamente um plano de aula em PDF para uma unidade de uma disciplina por meio de IA, baseado nas normas da BNCC. |
| <a id="RF-PLAN02"></a>RF-PLAN02   | O usuário professor deve poder visualizar o plano de aula da unidade da disciplina gerado pelo sistema.                                      |
| <a id="RF-PLAN03"></a>RF-PLAN03   | O usuário professor deve poder editar o plano de aula da unidade da disciplina gerado pelo sistema.                                          |
| <a id="RF-PLAN04"></a>RF-PLAN04   | O usuário professor deve poder excluir o plano de aula da unidade da disciplina gerado pelo sistema.                                         |

### 1.5 Atividade Avaliativa (RF-AVAL)

| Código      | Descrição                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="RF-AVAL01"></a>RF-AVAL01   | O sistema deve gerar automaticamente uma atividade avaliativa em PDF para uma unidade de uma disciplina por meio de IA, baseado no banco de questões do IDEB. |
| <a id="RF-AVAL02"></a>RF-AVAL02   | O usuário professor deve poder visualizar a atividade avaliativa da unidade da disciplina gerada pelo sistema.                                    |
| <a id="RF-AVAL03"></a>RF-AVAL03   | O usuário professor deve poder editar a atividade avaliativa da unidade da disciplina gerada pelo sistema.                                        |
| <a id="RF-AVAL04"></a>RF-AVAL04   | O usuário professor deve poder excluir a atividade avaliativa da unidade da disciplina gerada pelo sistema.                                      |

### 1.6 Slides (RF-SLIDE)

| Código      | Descrição                                                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="RF-SLIDE01"></a>RF-SLIDE01  | O sistema deve gerar automaticamente um slide em PDF e em PPTX para uma unidade de uma disciplina por meio de IA, baseado nas normas da BNCC. |
| <a id="RF-SLIDE02"></a>RF-SLIDE02  | O usuário professor deve poder visualizar o slide da unidade da disciplina gerado pelo sistema.                                          |
| <a id="RF-SLIDE03"></a>RF-SLIDE03  | O usuário professor deve poder editar o slide da unidade da disciplina gerado pelo sistema.                                              |
| <a id="RF-SLIDE04"></a>RF-SLIDE04  | O usuário professor deve poder excluir o slide da unidade da disciplina gerado pelo sistema.     

### 1.7 Gestão Institucional (RF-ADMIN)

| Código       | Descrição                                                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a id="RF-ADMIN01"></a>RF-ADMIN01   | O sistema deve permitir que o funcionário do IPAAGS cadastre professores a partir de uma lista fornecida pelo gestor do município.                          |
| <a id="RF-ADMIN02"></a>RF-ADMIN02   | O sistema deve associar cada professor a um município específico.                                                                                            |
| <a id="RF-ADMIN03"></a>RF-ADMIN03   | O sistema deve gerar um acesso com email real e senha provisória para o professor, que poderá ser alterada no momento do login.                             |
| <a id="RF-ADMIN03A"></a>RF-ADMIN03A | O sistema deve permitir que o funcionário do IPAAGS atribua, no cadastro do professor, quais disciplinas aquele professor está autorizado a lecionar.        |
| <a id="RF-ADMIN03B"></a>RF-ADMIN03B | O sistema deve manter vinculadas ao professor as disciplinas atribuídas no cadastro institucional para fins de autorização de uso da plataforma.             |
| <a id="RF-ADMIN04"></a>RF-ADMIN04   | O sistema deve permitir que o gestor visualize apenas os professores vinculados ao seu próprio município.                                                    |
| <a id="RF-ADMIN05"></a>RF-ADMIN05   | O sistema deve permitir que o funcionário do IPAAGS visualize professores de todos os municípios.                                                            |
| <a id="RF-ADMIN06"></a>RF-ADMIN06   | O sistema deve permitir que gestor e funcionário do IPAAGS visualizem informações cadastrais do professor (nome, endereço, telefone e email).               |
| <a id="RF-ADMIN07"></a>RF-ADMIN07   | O sistema deve permitir que o gestor visualize métricas de uso dos professores do seu município.                                                             |
| <a id="RF-ADMIN08"></a>RF-ADMIN08   | O sistema deve permitir que o funcionário do IPAAGS visualize métricas de uso de todos os municípios.                                                        |
| <a id="RF-ADMIN09"></a>RF-ADMIN09   | O sistema deve impedir que o gestor cadastre professores.                                                                                                    |
| <a id="RF-ADMIN10"></a>RF-ADMIN10   | O sistema deve permitir que o funcionário do IPAAGS cadastre gestores municipais.                                                                            |
| <a id="RF-ADMIN11"></a>RF-ADMIN11   | O sistema deve associar cada gestor a um único município.                                                                                                    |
| <a id="RF-ADMIN12"></a>RF-ADMIN12   | O sistema deve gerar acesso com email real e senha provisória para o gestor, que poderá ser alterada no primeiro login.                                     |
| <a id="RF-ADMIN13"></a>RF-ADMIN13   | O sistema deve impedir que gestores cadastrem outros gestores.                                                                                               |
| <a id="RF-ADMIN14"></a>RF-ADMIN14   | O sistema deve permitir que o funcionário do IPAAGS altere, após o cadastro inicial do professor, as disciplinas que ele está autorizado a lecionar.        |

### 1.8 Dashboard e Métricas (RF-DASH)

| Código       | Descrição                                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a id="RF-DASH01"></a>RF-DASH01    | O sistema deve disponibilizar um dashboard com informações consolidadas sobre disciplinas cadastradas e materiais gerados.                            |
| <a id="RF-DASH02"></a>RF-DASH02    | O dashboard deve permitir visualização geral de todos os dados (quantidade de professores, quantidade de planos de aula gerados, quantidade de atividades avaliativas e quantidade de slides) em formato de gráfico. |
| <a id="RF-DASH03"></a>RF-DASH03    | O dashboard deve permitir filtragem por data.                                                                                                          |
| <a id="RF-DASH04"></a>RF-DASH04    | O dashboard deve permitir filtragem por disciplina.                                                                                                    |
| <a id="RF-DASH05"></a>RF-DASH05    | O dashboard deve permitir filtragem por área de ensino.                                                                                                |
| <a id="RF-DASH06"></a>RF-DASH06    | O dashboard deve exibir a métrica de quantidade de disciplinas cadastradas por área.                                                                   |
| <a id="RF-DASH07"></a>RF-DASH07    | O dashboard deve exibir a métrica de quantidade de materiais gerados por disciplina.                                                                   |
| <a id="RF-DASH08"></a>RF-DASH08    | O gestor deve poder visualizar as atividades realizadas pelos professores do seu município.                                                             |
| <a id="RF-DASH09"></a>RF-DASH09    | O funcionário do IPAAGS deve poder visualizar as atividades realizadas por professores de todos os municípios.                                         |
| <a id="RF-DASH10"></a>RF-DASH10    | O gestor deve poder realizar download dos dados exibidos no dashboard.                                                                                |
| <a id="RF-DASH11"></a>RF-DASH11    | O funcionário do IPAAGS deve poder realizar download dos dados exibidos no dashboard.                                                                  |
| <a id="RF-DASH12"></a>RF-DASH12    | O sistema deve permitir exportação dos relatórios do dashboard em formato PDF.                                                                         |

### 1.9 Auditoria (RF-AUD)

| Código      | Descrição                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| <a id="RF-AUD01"></a>RF-AUD01    | O sistema deve registrar automaticamente as ações do professor (criação de disciplinas, unidades e materiais) para fins de métricas. |
| <a id="RF-AUD02"></a>RF-AUD02    | O sistema deve permitir que o professor visualize apenas seus próprios dados e materiais.                   |
| <a id="RF-AUD03"></a>RF-AUD03    | O sistema deve registrar a data e hora da geração de cada material.                                         |
| <a id="RF-AUD04"></a>RF-AUD04    | O sistema deve registrar qual usuário realizou cada ação.                                                   |

### 1.10 Configuração de Limites (RF-LIMIT)

| Código       | Descrição                                                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="RF-LIMIT01"></a>RF-LIMIT01   | O sistema deve permitir que o funcionário do IPAAGS defina um limite global mensal de geração de conteúdo para uma disciplina atribuída ao professor. |
| <a id="RF-LIMIT02"></a>RF-LIMIT02   | O sistema deve calcular automaticamente o limite mensal total do professor multiplicando o limite global pela quantidade de disciplinas atribuídas a ele. |
| <a id="RF-LIMIT03"></a>RF-LIMIT03   | O sistema deve impedir a geração de novos conteúdos para o professor quando o limite definido for atingido.                                       |
| <a id="RF-LIMIT04"></a>RF-LIMIT04   | O sistema deve informar ao professor quando o limite de geração for atingido.                                                                     |
| <a id="RF-LIMIT05"></a>RF-LIMIT05   | O sistema deve permitir que o funcionário do IPAAGS altere o limite global por disciplina a qualquer momento.                                      |

---

## 2. Requisitos Não Funcionais (RNF)

### 2.1 Usabilidade e Compatibilidade (RNF-UX)

| Código      | Descrição                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------- |
| <a id="RNF-UX01"></a>RNF-UX01    | O sistema deve permitir acesso via navegador.                                                   |
| <a id="RNF-UX02"></a>RNF-UX02    | A interface do sistema deve ser responsiva.                                                     |
| <a id="RNF-UX03"></a>RNF-UX03    | O sistema deve ser compatível com uso em dispositivo móvel, notebook e computador desktop.     |

### 2.2 Performance (RNF-PERF)

| Código       | Descrição                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------- |
| <a id="RNF-PERF01"></a>RNF-PERF01   | O conteúdo gerado por IA deve estar disponível em até 1 minuto.                                |
| <a id="RNF-PERF02"></a>RNF-PERF02   | O dashboard deve carregar em até 20 segundos em condições normais de rede.                    |
| <a id="RNF-PERF03"></a>RNF-PERF03   | Os downloads de relatórios devem ser concluídos em até 30 segundos.                           |

### 2.3 Segurança e Privacidade (RNF-SEC)

| Código       | Descrição                                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| <a id="RNF-SEC01"></a>RNF-SEC01    | Os dados devem ser isolados por usuário.                                                                   |
| <a id="RNF-SEC02"></a>RNF-SEC02    | O sistema deve seguir LGPD (dados pessoais).                                                               |
| <a id="RNF-SEC03"></a>RNF-SEC03    | O sistema deve possuir controle de acesso baseado em perfil (professor, gestor e funcionário do IPAAGS).   |
| <a id="RNF-SEC04"></a>RNF-SEC04    | O sistema deve garantir segregação lógica de dados entre municípios.                                       |

### 2.4 Disponibilidade (RNF-AVAIL)

| Código         | Descrição                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| <a id="RNF-AVAIL01"></a>RNF-AVAIL01    | O sistema deve estar disponível 99,72% (718 horas de 720 possíveis).                                    |

### 2.5 Escalabilidade e Concorrência (RNF-SCALE)

| Código        | Descrição                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| <a id="RNF-SCALE01"></a>RNF-SCALE01   | O sistema deve suportar múltiplos professores simultaneamente.                                            |
| <a id="RNF-SCALE02"></a>RNF-SCALE02   | O sistema deve permitir escalabilidade horizontal para suportar crescimento de usuários.                  |

### 2.6 Logs e Auditoria (RNF-LOG)

| Código       | Descrição                                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| <a id="RNF-LOG01"></a>RNF-LOG01    | O sistema deve manter logs de acesso e operações administrativas.                                         |
| <a id="RNF-LOG02"></a>RNF-LOG02    | O sistema deve registrar auditoria das ações do gestor e do funcionário do IPAAGS.                        |

### 2.7 Inteligência Artificial (RNF-IA)

| Código       | Descrição                                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| <a id="RNF-IA01"></a>RNF-IA01     | O sistema deve registrar erros de geração IA.                                                              |
| <a id="RNF-IA02"></a>RNF-IA02     | O sistema deve possuir tolerância a falhas na geração de conteúdos por IA, informando o usuário em caso de erro. |
| <a id="RNF-IA03"></a>RNF-IA03     | O sistema deve controlar o consumo de geração de conteúdo por professor com base nos limites definidos administrativamente pelo funcionário do IPAAGS. |

### 2.8 Dashboard (RNF-DASH)

| Código        | Descrição                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| <a id="RNF-DASH01"></a>RNF-DASH01    | O sistema deve garantir que métricas apresentadas no dashboard reflitam dados atualizados.                |

---

## 3. Matriz de Rastreabilidade

### 3.1 Requisitos Funcionais x Casos de Uso

| Requisito    | Casos de Uso Relacionados                                    |
| ------------ | ------------------------------------------------------------ |
| RF-AUTH01    | UC-AUTH01                                                   |
| RF-AUTH02    | UC-AUTH02                                                   |
| RF-AUTH03    | UC-AUTH03                                                   |
| RF-DISC01    | UC-DISC01, UC-DISC04                                        |
| RF-DISC02    | UC-DISC01                                                   |
| RF-DISC03    | UC-DISC02                                                   |
| RF-DISC04    | UC-DISC03                                                   |
| RF-DISC05    | UC-DISC01, UC-DISC04                                        |
| RF-UNIT01    | UC-UNIT01                                                   |
| RF-UNIT02    | UC-UNIT02                                                   |
| RF-UNIT03    | UC-UNIT03                                                   |
| RF-UNIT04    | UC-UNIT04                                                   |
| RF-UNIT05    | UC-UNIT05                                                   |
| RF-PLAN01    | UC-PLAN01                                                   |
| RF-PLAN02    | UC-PLAN02                                                   |
| RF-PLAN03    | UC-PLAN03                                                   |
| RF-PLAN04    | UC-PLAN04                                                   |
| RF-AVAL01    | UC-AVAL01                                                   |
| RF-AVAL02    | UC-AVAL02                                                   |
| RF-AVAL03    | UC-AVAL03                                                   |
| RF-AVAL04    | UC-AVAL04                                                   |
| RF-SLIDE01   | UC-SLIDE01                                                  |
| RF-SLIDE02   | UC-SLIDE02                                                  |
| RF-SLIDE03   | UC-SLIDE03                                                  |
| RF-SLIDE04   | UC-SLIDE04                                                  |
| RF-ADMIN01   | UC-ADMIN01                                                  |
| RF-ADMIN02   | UC-ADMIN01                                                  |
| RF-ADMIN03   | UC-ADMIN01                                                  |
| RF-ADMIN03A  | UC-ADMIN01                                                  |
| RF-ADMIN03B  | UC-ADMIN01, UC-ADMIN02                                      |
| RF-ADMIN04   | UC-ADMIN02                                                  |
| RF-ADMIN05   | UC-ADMIN02                                                  |
| RF-ADMIN06   | UC-ADMIN02                                                  |
| RF-ADMIN07   | UC-ADMIN03                                                  |
| RF-ADMIN08   | UC-ADMIN03                                                  |
| RF-ADMIN09   | UC-ADMIN04                                                  |
| RF-ADMIN10   | UC-ADMIN05                                                  |
| RF-ADMIN11   | UC-ADMIN05                                                  |
| RF-ADMIN12   | UC-ADMIN05                                                  |
| RF-ADMIN13   | UC-ADMIN06                                                  |
| RF-ADMIN14   | UC-ADMIN01, UC-ADMIN02                                      |
| RF-DASH01    | UC-DASH01                                                   |
| RF-DASH02    | UC-DASH01                                                   |
| RF-DASH03    | UC-DASH01                                                   |
| RF-DASH04    | UC-DASH01                                                   |
| RF-DASH05    | UC-DASH01                                                   |
| RF-DASH06    | UC-DASH01                                                   |
| RF-DASH07    | UC-DASH01                                                   |
| RF-DASH08    | UC-DASH01                                                   |
| RF-DASH09    | UC-DASH01                                                   |
| RF-DASH10    | UC-DASH02                                                   |
| RF-DASH11    | UC-DASH02                                                   |
| RF-DASH12    | UC-DASH02                                                   |
| RF-AUD01     | UC-AUD01                                                    |
| RF-AUD02     | UC-AUD02                                                    |
| RF-AUD03     | UC-AUD01                                                    |
| RF-AUD04     | UC-AUD01                                                    |
| RF-LIMIT01   | UC-LIMIT01                                                  |
| RF-LIMIT02   | UC-LIMIT01                                                  |
| RF-LIMIT03   | UC-LIMIT02                                                  |
| RF-LIMIT04   | UC-LIMIT03                                                  |
| RF-LIMIT05   | UC-LIMIT01                                                  |

### 3.2 Requisitos Não Funcionais x Elementos do Sistema

| Requisito    | Principais Elementos Relacionados                                                   |
| ------------ | ------------------------------------------------------------------------------------ |
| RNF-UX01     | Todos os casos de uso com interface web                                             |
| RNF-UX02     | Todos os casos de uso com interface web                                             |
| RNF-UX03     | Todos os casos de uso com interface web                                             |
| RNF-PERF01   | UC-UNIT02, UC-PLAN01, UC-AVAL01, UC-SLIDE01                                         |
| RNF-PERF02   | UC-DASH01                                                                           |
| RNF-PERF03   | UC-PLAN01, UC-AVAL01, UC-SLIDE01, UC-DASH02                                         |
| RNF-SEC01    | UC-AUD02, UC-ADMIN02, UC-ADMIN03, UC-DASH01, UC-DASH02                              |
| RNF-SEC02    | Processos de autenticação e gestão de usuários (UC-AUTH01–UC-AUTH03, UC-ADMIN01–UC-ADMIN06) |
| RNF-SEC03    | UC-AUTH01–UC-AUTH03, UC-ADMIN01–UC-ADMIN06, UC-DASH01–UC-DASH02, UC-LIMIT01–UC-LIMIT03 |
| RNF-SEC04    | UC-ADMIN01–UC-ADMIN03, UC-ADMIN05–UC-ADMIN06, UC-DASH01–UC-DASH02                   |
| RNF-AVAIL01  | Todos os casos de uso (disponibilidade geral do sistema)                            |
| RNF-SCALE01  | Todos os casos de uso, especialmente geração de conteúdos e dashboard               |
| RNF-SCALE02  | Todos os casos de uso, especialmente geração de conteúdos e dashboard               |
| RNF-LOG01    | UC-AUTH03, UC-DISC01, UC-DISC02, UC-AUD01, UC-ADMIN01, UC-ADMIN05, UC-DASH02        |
| RNF-LOG02    | UC-AUD01, UC-ADMIN01–UC-ADMIN06, UC-DASH01–UC-DASH02                                |
| RNF-IA01     | UC-UNIT02, UC-PLAN01, UC-AVAL01, UC-SLIDE01, UC-LIMIT01–UC-LIMIT03                  |
| RNF-IA02     | UC-UNIT02, UC-PLAN01, UC-AVAL01, UC-SLIDE01, UC-LIMIT01–UC-LIMIT03                  |
| RNF-IA03     | UC-UNIT02, UC-PLAN01, UC-AVAL01, UC-SLIDE01, UC-LIMIT01–UC-LIMIT03                  |
| RNF-DASH01   | UC-DASH01, UC-DASH02                                                                |
