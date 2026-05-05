# Backend - Cultura Digital

Backend da aplicação Cultura Digital, construído com FastAPI e LlamaIndex, focado na geração de conteúdo educacional alinhado à BNCC e normas de Computação.

## Estrutura do Projeto

O projeto segue um estilo **Clean Architecture** (incremental), com separação clara entre:
- Entrada HTTP (FastAPI)
- Orquestração (services)
- Regras de negócio (use cases)
- Contratos (ports)
- Integrações externas (adapters)
- Modelos do domínio (DTOs/entidades)

### Organização de Pastas

```
backend/
├── app/
│   ├── api/
│   │   └── routers/       # Pontos de entrada da API (Rotas)
│   │       ├── activity.py
│   │       ├── lesson_plan.py
│   │       └── unit.py
│   │
│   ├── application/        # Casos de uso e contratos (ports)
│   │   ├── ports.py
│   │   ├── json_utils.py
│   │   └── use_cases/
│   │       ├── generate_activity.py
│   │       ├── generate_lesson_plan.py
│   │       └── suggest_units.py
│   │
│   ├── di/                 # Injeção de dependências (composition root)
│   │   └── container.py
│   │
│   ├── domain/             # Modelos e erros do domínio (sem FastAPI/LlamaIndex)
│   │   ├── errors.py
│   │   └── models.py
│   │
│   ├── infrastructure/     # Adapters (LLM/RAG)
│   │   ├── llamaindex_llm.py
│   │   └── llamaindex_rag.py
│   │
│   ├── models/            # Modelos de dados Pydantic (Request/Response)
│   │   ├── activity.py
│   │   ├── lesson_plan.py
│   │   └── unit.py
│   │
│   ├── services/          # Orquestração (mapeia Pydantic <-> Domínio e chama use cases)
│   │   ├── activity.py
│   │   ├── lesson_plan.py
│   │   └── unit.py
│   │
│   ├── prompts/           # Templates de prompts para LLM (isolados da lógica)
│   │   ├── activity.py
│   │   ├── lesson_plan.py
│   │   └── unit.py
│   │
│   └── engine/            # Configuração do LlamaIndex e RAG
│       ├── index.py       # Carregamento e consulta ao índice vetorial
│       └── generate.py    # Scripts de geração de embeddings
│
├── data/                  # Documentos PDF (BNCC, Normas) para RAG
├── storage/               # Índice vetorial persistido (Chroma/FAISS)
└── main.py                # Entrypoint da aplicação
```

### Fluxo de Dados

Cada funcionalidade segue o padrão **Router -> Service -> UseCase -> Ports -> Infrastructure**:

1. **Router (`app/api/routers/`)**: Entrada HTTP (Pydantic request/response).
2. **Service (`app/services/`)**: Mapeia request Pydantic → DTO do domínio e chama o caso de uso.
3. **Use cases (`app/application/use_cases/`)**: Regra principal (monta prompt, chama ports, valida DTOs de saída).
4. **Ports (`app/application/ports.py`)**: Interfaces de LLM/RAG/exporter.
5. **Infrastructure (`app/infrastructure/`)**: Implementações dos ports (LlamaIndex/Presenton).

## Funcionalidades

* **Atividades Avaliativas (`/api/v1/materials/activity/generate`)**: Retorna JSON com 10 questões.
* **Planos de Aula (`/api/v1/materials/lesson-plan`)**: Retorna JSON estruturado do plano.
* **Sugestão de Unidades (`/api/v1/units/suggest`)**: Retorna 4 unidades (bimestres) em JSON.
* **Slides (a implementar)**: Novo gerador sem dependência externa. Ver [`SLIDES_IMPLEMENTATION_GUIDE.md`](./SLIDES_IMPLEMENTATION_GUIDE.md) para instruções de implementação.

Este backend retorna apenas JSON/URLs. A geração de PDF/DOCX do conteúdo pedagógico fica no frontend.

## Como Rodar

### Pré-requisitos
*   Python 3.11+
*   Poetry

### Instalação

```bash
poetry install
```

Ou, se `poetry` não estiver no PATH:

```bash
py -3.11 -m poetry install
```

Para geração de PDF dos slides (worker), instale também o browser do Playwright:

```bash
py -3.11 -m poetry run playwright install chromium
```

Dependências de exportação de slides usadas em runtime:
- `playwright` (instalado via Poetry)
- browser `chromium` do Playwright (comando acima)
- `python-pptx` (instalado via Poetry)

No Docker (produção), isso já é instalado no build da imagem (`Dockerfile`) com `python -m playwright install --with-deps chromium`.

### Configuração

Crie um arquivo `.env` na raiz do backend com suas chaves de API.

Variáveis comuns:
- `ENVIRONMENT=dev`
- `LLM_PROVIDER` (ex: `gemini`, `openai`, `groq`, `anthropic`)
- `GOOGLE_API_KEY` (se usando Gemini)
- `MODEL` (ex: `gemini-2.5-flash`)
- `EMBEDDINGS_PROVIDER` (ex: `fastembed`, `openai`)
- `SUPABASE_URL` e `SUPABASE_KEY` (para persistência de materiais)
- `CHUNK_SIZE` e `CHUNK_OVERLAP` (para embeddings)

### Gerar Embeddings (RAG)
Se você adicionou novos PDFs na pasta `data/`:

```bash
poetry run generate
```

Isso cria/atualiza o índice em `storage/`. Sem `storage/`, o backend roda, mas as respostas podem vir sem contexto de RAG.

### Iniciar Servidor

```bash
poetry run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Acesse a documentação interativa em: http://localhost:8000/docs

## Fila Assíncrona de Materiais

Para alta escala de geração, use o fluxo assíncrono por jobs:

- `POST /api/v1/jobs/materials` (enfileira)
- `GET /api/v1/jobs/{job_id}` (consulta status)
- `POST /api/v1/jobs/process-next` (teste local)

Worker local:

```bash
poetry run process-jobs
```

Detalhes de arquitetura AWS, migration e exemplos em `ASYNC_QUEUE_AWS.md`.

## Implementação de Slides

O gerador de slides foi **removido da integração com Presenton** (serviço externo) e preparado para uma implementação interna usando `python-pptx`.

O fluxo será:
1. **Frontend** solicita slides para o backend
2. **Backend** pede conteúdo estruturado ao LLM (Gemini)
3. **Backend** monta os slides em PPTX usando `python-pptx`
4. **Backend** retorna slides prontos ao usuário

**Infraestrutura mantida:**
- ✅ `app/db/materials/slide_repository.py` — Persistência em Supabase
- ✅ `app/domain/models.py::SlidesSpec` — Modelo de especificação
- ✅ `app/application/ports.py::SlidesExporterPort` — Interface
- ✅ `app/api/modules/metrics/` — Métricas de slides gerados

**Para implementar:**
Ver [`SLIDES_IMPLEMENTATION_GUIDE.md`](./SLIDES_IMPLEMENTATION_GUIDE.md) com instruções passo-a-passo incluindo:
- Criar nova use case `GenerateSlidesUseCase`
- Implementar builder com `python-pptx`
- Registrar rotas
- Integrar com job queue (opcional)

## Rodar com Docker

### Pré-requisitos
* Docker Desktop

### Subir API + Worker

```bash
docker compose up --build
```

### Subir em background

```bash
docker compose up --build -d
```

### Parar containers

```bash
docker compose down
```

Com isso, a API ficará em `http://localhost:8000` e o worker ficará processando a fila em paralelo.
