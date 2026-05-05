# Cultura Digital - Frontend

Sistema de gestão educacional de cultura digital para o IPAAGS.

## Stack

- **React** + **TypeScript** + **Vite**
- **React Router** (navegação)
- **TanStack Query** (gerenciamento de estado e cache)
- **Supabase** (autenticação e banco de dados)
- **Clean Architecture** (estrutura de pastas e separação de responsabilidades)

## Estrutura do Projeto

```
src/
├── domain/          # Entidades e enums (regras de negócio puras)
├── application/     # Use Cases e Ports (interfaces)
├── infrastructure/  # Adapters (Supabase, HTTP)
├── presentation/    # UI (React components, pages, hooks)
├── shared/          # Utilitários compartilhados
└── di/              # Container de injeção de dependências
```

## Setup

1. Instalar dependências:
```bash
npm install
```

2. Configurar variáveis de ambiente (`.env`):
```
VITE_SUPABASE_URL=sua_url_aqui
VITE_SUPABASE_ANON_KEY=sua_chave_aqui
VITE_API_URL=https://sua-api.com/endpoint-unico
VITE_API_KEY=opcional_para_api_gateway
```

3. Rodar em desenvolvimento:
```bash
npm run dev
```

4. Build para produção:
```bash
npm run build
```

## Deploy com AWS (API de IA)

Se a geração de materiais for publicada na AWS (API Gateway + Lambda), configure o frontend com:

```
VITE_API_URL=https://SEU_API_ID.execute-api.REGION.amazonaws.com/prod/sua-rota
VITE_API_KEY=opcional_se_o_api_gateway_exigir
```

### Requisitos no API Gateway

- Habilitar CORS para a origem do frontend (domínio do app).
- Permitir método `POST` para a rota de geração.
- Permitir headers: `Content-Type`, `Authorization`, `x-api-key`.
- Se a rota exigir API Key, cadastrar e associar ao usage plan da stage (`prod`).

### Payload enviado pelo frontend

```json
{
	"materialType": "plano",
	"unitId": "uuid-da-unidade",
	"unitName": "Nome da unidade",
	"serieAno": "8º Ano Fundamental"
}
```

`materialType` pode ser `plano`, `atividade` ou `slide`.

### Payload para sugestao de unidades

```json
{
	"materialType": "unidade",
	"subjectId": "uuid-da-disciplina",
	"subjectName": "Matematica",
	"serieAno": "8o ano",
	"area": "Ciencias Exatas"
}
```

A resposta pode vir como array direto ou em `data.suggestions`/`data.units`.

### Resposta esperada

O frontend aceita resposta com conteúdo no próprio objeto raiz ou em `data`, e também em `content`/`result`/`material`.

Exemplo para plano:

```json
{
	"data": {
		"content": {
			"titulo": "Plano de Aula - Frações",
			"duracao": "50 minutos",
			"serieAno": "6º Ano Fundamental",
			"objetivos": ["..."],
			"conteudoProgramatico": ["..."],
			"estrategiasEnsino": ["..."],
			"bncc": ["EF06MA07"],
			"avaliacao": "...",
			"recursos": ["..."],
			"referencias": ["..."]
		}
	}
}
```