# Cultura Digital

Sistema de gestão educacional de cultura digital para o IPAAGS (Instituto Piauiense de Assistência, Auditoria e Gestão em Saúde).

## Sobre o Projeto

Plataforma web para gestão de materiais didáticos digitais, permitindo que professores criem e gerenciem disciplinas, unidades curriculares e materiais educacionais com suporte de IA para sugestões de conteúdo.

### Perfis de Usuário

- **IPAAGS (Funcionário)**: Administração completa do sistema, gestão de professores e gestores municipais
- **Gestor Municipal**: Visualiza professores e métricas do próprio município
- **Professor**: Cria e gerencia disciplinas, unidades e materiais didáticos

## Arquitetura

O projeto segue **Clean Architecture** com separação clara de responsabilidades:

```
frontend/src/
├── domain/           # Entidades de negócio (User, Subject, Unit)
├── application/      # Use Cases e Ports (interfaces)
│   ├── ports/        # Contratos de repositórios
│   └── usecases/     # Regras de negócio
│       ├── auth/
│       ├── user/
│       ├── subject/
│       ├── unit/
│       ├── usage/
│       ├── audit/
│       └── metrics/
├── infrastructure/   # Implementações (Supabase)
│   ├── auth/
│   └── repositories/
├── presentation/     # Interface do usuário (React)
│   ├── pages/
│   ├── components/
│   ├── hooks/
│   └── routes/
└── di/              # Injeção de dependências
```

## Stack

### Frontend
- **React 18** + **TypeScript**
- **Vite** (build tool)
- **React Router** (navegação)
- **TanStack Query** (gerenciamento de estado)
- **Vitest** + **Testing Library** (testes)

### Backend
- **Supabase** (PostgreSQL + Auth + RLS)
- Row-Level Security (RLS) para isolamento de dados

## Estrutura do Repositório

```
cultura_digital/
├── frontend/           # Aplicação React
│   ├── src/
│   ├── tests/
│   │   ├── unit/      # 20 arquivos, 120 testes
│   │   └── integration/ # 14 arquivos, 80 testes
│   └── package.json
├── docs/              # Documentação técnica
└── README.md
```

## Setup e Desenvolvimento

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Conta Supabase (para variáveis de ambiente)
- Supabase CLI (opcional, para desenvolvimento local)

### Scripts Disponíveis

```bash
npm run dev          # Servidor de desenvolvimento
npm run build        # Build de produção
npm run preview      # Preview do build
npm run test         # Executar testes
npm run test:ui      # Interface visual de testes
```

## Testes

A aplicação possui cobertura completa com testes unitários e de integração:

```bash
# Executar todos os testes
npm run test -- --run

# Executar testes em modo watch
npm run test

# Executar com interface visual
npm run test:ui
```

### Estrutura de Testes

- **Unit Tests**: Use cases, repositórios, adapters
- **Integration Tests**: Páginas, hooks, componentes complexos
- **Cobertura**: 34 arquivos, 200 testes

### Diagrama Entidade-Relacionamento

Ver documentação completa em: [docs/der.md](docs/der.md)

## Documentação

Documentação completa disponível na pasta `/docs`:

- **[requisitos.md](docs/requisitos.md)**: Requisitos funcionais e não-funcionais
- **[historias-de-usuarios.md](docs/historias-de-usuarios.md)**: User Stories mapeadas
- **[planejamento-epicos-trello.md](docs/planejamento-epicos-trello.md)**: Organização dos épicos
- **[api-versionamento.md](docs/api-versionamento.md)**: Especificação de APIs e versionamento
- **[seguranca_supabase.md](docs/seguranca_supabase.md)**: Políticas de segurança e RLS
- **[der.md](docs/der.md)**: Diagrama entidade-relacionamento


## Licença

Este projeto é propriedade do IPAAGS.

## Equipe

Desenvolvido para o IPAAGS - Instituto Piauiense de Assistência, Auditoria e Gestão em Saúde.