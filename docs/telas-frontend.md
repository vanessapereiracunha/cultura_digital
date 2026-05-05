# Mapeamento de Telas do Frontend

Este documento descreve as telas planejadas para o sistema de Cultura Digital, com foco no **Módulo 01 – Base e Governança**.

---

## 1. Área Pública (Acesso)

- **Login**: Tela principal com campos de e-mail e senha, e link para recuperação.
- **Esqueci minha Senha**: Formulário para solicitar o link de redefinição por e-mail.
- **Redefinir Senha**: Tela onde o usuário define a nova senha após clicar no link do e-mail.

## 2. Layout Base (Estrutura Autenticada)

- **Dashboard Principal**: A “Home” após o login. Mostrará um resumo rápido:
    - **Professores**: Consumo de créditos atual e atalhos para as últimas disciplinas.
    - **Gestores/IPAAGS**: Métricas rápidas de uso do município ou rede.
- **Navegação (Sidebar/Navbar)**: Menu lateral com links para Disciplinas, Usuários (se admin) e Perfil.

## 3. Gestão Acadêmica (Foco do Professor)

- **Lista de Disciplinas**: Tabela ou grid com as disciplinas cadastradas pelo professor.
- **Formulário de Disciplina**: Tela para criar ou editar uma disciplina (Nome, Área, Série).
- **Lista de Unidades**: Ao clicar em uma disciplina, mostra as unidades vinculadas.
- **Formulário de Unidade**: Tela para criar unidade (entrada manual ou botão para sugerir via IA).

## 4. Gestão Institucional (Gestor e IPAAGS)

- **Lista de Usuários**: Tabela com filtros por município (para IPAAGS) e busca por nome/email.
- **Cadastro de Usuário**: Formulário para cadastrar novos professores ou gestores.
- **Configuração de Limites**: Tela exclusiva para o funcionário IPAAGS definir os créditos mensais de cada professor.

---

## Próximos Passos (Módulo 02)

- Telas de visualização e edição de Materiais (Plano de Aula, Atividades, Slides).
- Fluxo de geração via IA.
