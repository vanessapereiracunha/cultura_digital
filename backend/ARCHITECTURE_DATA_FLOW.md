# Backend Data Flow Architecture

## 1. PYDANTIC REQUEST MODELS (Input Layer)
**Location:** `app/models/`

### Activity
```python
# Request: ActivityRequest
- disciplina: str      # e.g., "Matemática"
- assunto: str         # e.g., "Frações"
- nivel: str           # e.g., "6º ano"

# Response: ActivityResponse
- content: Dict[str, object]  # Full activity object
```

### Lesson Plan
```python
# Request: LessonPlanRequest
- disciplina: str      # e.g., "Português"
- serieAno: str        # e.g., "8º ano"
- unidade: str         # e.g., "Romantismo"
- descricao: str       # Detailed description

# Response: LessonPlanResponse
- conteudo: Dict[str, object]  # Full lesson plan object
```

### Unit Suggestions
```python
# Request: UnitSuggestionRequest
- disciplina: str      # e.g., "História"
- serieAno: str        # e.g., "9º ano"

# Response: UnitSuggestionResponse
- sugestoes: List[UnitSuggestion]  # Array of suggestions
  - nome: str
  - descricao: str
```

### Slides
```python
# Request: SlideRequest
- topic: str                    # Required: "Álgebra Básica"
- slides_count: int = 5         # Number of slides (default 5)
- language: str = "pt-BR"       # Language code (default Portuguese-BR)
- serieAno: Optional[str]       # e.g., "8º ano" (optional)

# Response: SlideResponse
- pptx_url: Optional[str]       # Direct PowerPoint download URL
- pdf_url: Optional[str]        # PDF version URL
- edit_url: Optional[str]       # Google Slides/editing URL
- presentation_id: Optional[str] # Presentation ID (Google Slides)
- download_url: Optional[str]   # Backward compatibility (same as pptx_url)
- url: Optional[str]            # Backward compatibility (same as edit_url)
```

---

## 2. API ROUTERS (Request Handling)
**Location:** `app/api/routers/`

### Router: Activity
```
POST /api/v1/materials/activity/generate
├── Request: ActivityRequest (disciplina, assunto, nivel)
├── Service: ActivityService.generate()
└── Response: ActivityResponse (content)
```

### Router: Lesson Plan
```
POST /api/v1/materials/lesson-plan
├── Request: LessonPlanRequest
├── Service: LessonPlanService.generate_plan()
└── Response: LessonPlanResponse (conteudo)
```

### Router: Unit
```
POST /api/v1/units/suggest
├── Request: UnitSuggestionRequest
├── Service: UnitService.suggest_units()
└── Response: UnitSuggestionResponse (sugestoes)
```

### Router: Slides
```
POST /api/v1/materials/slides/generate
├── Request: SlideRequest (topic, slides_count, language, serieAno)
├── Service: SlideService.generate()
└── Response: SlideResponse (URLs and metadata)
```

**Role of Routers:**
- Validate incoming requests (Pydantic validation automatic)
- Log activity with logging module
- Delegate to Services
- No database operations at this layer
- No business logic - just pass-through

---

## 3. SERVICES (Application Logic)
**Location:** `app/services/`

### Service: ActivityService
```python
ActivityService.generate(request: ActivityRequest)
    1. Convert: ActivityRequest → ActivitySpec (domain object)
    2. Execute: use_case = get_generate_activity_use_case()
               activity = use_case.execute(spec)
    3. Log token counts from LLM
    4. Return: ActivityResponse(content=activity.to_dict())
    5. Handle exceptions with error logging
```

### Service: LessonPlanService
```python
LessonPlanService.generate_plan(request: LessonPlanRequest)
    1. Convert: LessonPlanRequest → LessonPlanSpec
    2. Execute: use_case = get_generate_lesson_plan_use_case()
               lesson_plan = use_case.execute(spec)
    3. Log token counts
    4. Return: LessonPlanResponse(conteudo=lesson_plan.to_dict())
    5. Handle exceptions
```

### Service: UnitService
```python
UnitService.suggest_units(request: UnitSuggestionRequest)
    1. Convert: UnitSuggestionRequest → UnitSuggestionQuery
    2. Execute: use_case = get_suggest_units_use_case()
               suggestions = use_case.execute(query)
    3. Log token counts
    4. Return: UnitSuggestionResponse(sugestoes=[s.to_dict() for s in suggestions])
    5. Handle exceptions
```

### Service: SlideService
```python
SlideService.generate(request: SlideRequest)
    1. Convert: SlideRequest → SlidesSpec
    2. Execute: use_case = get_generate_slides_use_case()
               export_data = use_case.execute(spec)
    3. Log token counts
    4. Extract URLs from export_data:
       - pptx_url
       - pdf_url
       - edit_url
       - presentation_id
    5. Return: SlideResponse with backward compatibility URLs
    6. Handle exceptions
```

**Service Pattern:**
- Request → Domain Model conversion
- Dependency injection via `get_*_use_case()` functions
- Token counting for billing/monitoring
- Response wrapping
- Exception handling with logging

---

## 4. DOMAIN MODELS (Business Logic)
**Location:** `app/domain/models.py`

### Input Specs (Requests → Domain)
```python
@dataclass(frozen=True)
class ActivitySpec:
    disciplina: str
    assunto: str
    nivel: str

@dataclass(frozen=True)
class LessonPlanSpec:
    disciplina: str
    serieAno: str
    unidade: str
    descricao: str

@dataclass(frozen=True)
class SlidesSpec:
    topic: str
    slides_count: int
    language: str
    serieAno: Optional[str] = None

@dataclass(frozen=True)
class UnitSuggestionQuery:
    disciplina: str
    serieAno: str
```

### Output Domain Models (Generated Content)
```python
@dataclass(frozen=True)
class UnitSuggestion:
    nome: str
    descricao: str
    
    # Methods for serialization/deserialization
    @staticmethod
    def from_dict(data: Dict) → UnitSuggestion
    def to_dict() → Dict[str, Any]

@dataclass(frozen=True)
class ActivityQuestion:
    enunciado: str           # Question text
    alternativas: List[str]  # Multiple choice options
    correta: str            # Correct answer (A, B, C, or D)

@dataclass(frozen=True)
class Activity:
    title: str
    objective: str
    bncc_skills: List[str]
    content: str
    questions: List[ActivityQuestion]

@dataclass(frozen=True)
class LessonPlan:
    titulo: str
    duracao: str                    # Duration
    serieAno: str
    objetivos: List[str]            # Learning objectives
    conteudoProgramatico: List[str] # Curriculum content
    estrategiasEnsino: List[str]   # Teaching strategies
    bncc: List[str]                # BNCC competencies
    avaliacao: str                 # Evaluation method
    recursos: List[str]            # Resources needed
    referencias: List[str]         # References
```

**Features:**
- `@dataclass(frozen=True)` - Immutable value objects
- Validation in `from_dict()` methods
- Serialization via `to_dict()` methods
- Type safety with strict validation

---

## 5. USE CASES (Business Operations)
**Location:** `app/application/use_cases/`

### GenerateActivityUseCase
```python
async execute(spec: ActivitySpec) → Activity

Flow:
  1. RAG Retrieval (2 queries in parallel):
     a. Retrieve BNCC skills/competencies (top_k=5)
        Filter: category="normativa" OR category="apoio"
     
     b. Retrieve IDEB/SAEB example questions (top_k=4)
        Filter: category="ideb"
        Max chars: 6000
  
  2. Prompt Template:
     Template: ACTIVITY_PROMPT_TEMPLATE
     Variables: disciplina, assunto, nivel, context_text, ideb_examples_text
  
  3. LLM Completion:
     Reset token counter
     Generate JSON response
  
  4. Parse & Validate:
     parse_json_object(response_text)
     Activity.from_dict(data)
  
  5. Token counting via llm.get_token_counts()

Error handling: UpstreamError on parse failure
```

### GenerateSlidesUseCase
```python
async execute(spec: SlidesSpec) → Dict[str, Any]

Flow:
  1. RAG Retrieval (1 query):
     Query: "Conteúdo curricular (BNCC) e exemplos práticos (CIEB)..."
     Top K: 3
     Filter: category="normativa" OR category="apoio"
  
  2. Tone Detection (based on serieAno):
     If student is young (1-5 grades OR "Fundamental I"):
       tone = "lúdica, divertida, alegre"  (Fun mood)
     Else:
       tone = "clara, objetiva, educativa" (Professional mood)
  
  3. Prompt Template:
     Variables: topic, serieAno, tone_instruction, slides_count, context
  
  4. LLM Completion:
     Generate slide content (markdown/structured text)
  
  5. Export Slides:
     exporter.export(
       content=generated_content,
       slides_count=spec.slides_count,
       language=spec.language,
       template="general",
       mood="fun" or "professional",
       author="Cultura Digital"
     )
     Returns: {pptx_url, pdf_url, edit_url, presentation_id}
  
  6. Token counting via llm.get_token_counts()

Error handling: Fallback title if LLM fails
```

### GenerateLessonPlanUseCase
```python
async execute(spec: LessonPlanSpec) → LessonPlan

Expected flow (similar pattern):
  1. RAG retrieval for BNCC and curriculum content
  2. Prompt with lesson plan template
  3. LLM generation
  4. Parse LessonPlan.from_dict()
  5. Return LessonPlan domain object
```

### SuggestUnitsUseCase
```python
async execute(query: UnitSuggestionQuery) → List[UnitSuggestion]

Expected flow:
  1. RAG retrieval for curriculum units
  2. LLM generation of suggestions
  3. Parse list of UnitSuggestion objects
  4. Return list
```

---

## 6. INFRASTRUCTURE DEPENDENCIES
**Location:** `app/di/container.py` (dependency injection)

### Wiring
```
Routers
  ↓
Services (get_*_use_case functions)
  ↓
Use Cases (configured with LLM, RAG, Exporter)
  ↓
Infrastructure:
  - LLM: app/infrastructure/llamaindex_llm.py
  - RAG: app/infrastructure/llamaindex_rag.py
  - SlidesExporter: app/infrastructure/presenton_exporter.py
  - VectorStore: app/storage/ (JSON-based)
```

### Available Ports
```python
# From app/application/ports.py
LLMPort
  - complete(prompt: str) → str
  - reset_token_counter()
  - get_token_counts() → TokenCounts

RAGPort
  - retrieve_text(query, top_k, filters, max_chars) → str

SlidesExporterPort
  - export(content, slides_count, language, template, mood, author) → Dict

MetadataFilterSpec / MetadataFiltersSpec (for RAG filtering)
```

---

## 7. DATABASE SCHEMA (Supabase)
**Location:** `supabase/migrations/20240301000000_initial_schema.sql`

### Core Tables
```sql
-- Base tables
usuario              -- Teachers, managers, admins
municipio            -- Cities/municipalities

-- Academic structure  
disciplinas          -- Teacher's subjects/disciplines
  ↓ (1:N)
unidades             -- Teaching units within discipline
unidade_bncc_ref     -- BNCC standards for units

-- Generated materials
plano_aula           -- Lesson plans
plano_aula_bncc_ref  -- BNCC refs for lesson plans

atividade_avaliativa -- Evaluation activities
atividade_questao    -- Questions in activities
atividade_bncc_skill -- BNCC skills for activities
questao_alternativa  -- Multiple choice options

slide                -- Presentation slides

-- Governance
limite_mensal        -- Monthly generation limits per teacher
limite_mensal_tipo   -- Limits by material type

-- Logging
geracao_ia_evento    -- AI generation events (success/error/blocked)
auditoria_acao       -- All user actions audit trail
```

### Key Fields in Generated Materials
```sql
-- plano_aula
id, unidade_id, titulo, duracao, serie_ano
objetivos[], conteudo_programatico[], estrategias_ensino[]
avaliacao, recursos[], referencias[]
url_download, nome_arquivo, data_geracao, status

-- atividade_avaliativa
id, unidade_id, titulo, objetivo, conteudo
url_download, data_geracao, status

-- slide
id, unidade_id, titulo
url_pptx, url_pdf, url_edicao, id_apresentacao
data_geracao, status
```

**Status Values:**
```python
material_status_enum = 'pendente' | 'andamento' | 'concluida'
```

---

## 8. CURRENT STATE: GENERATION WITHOUT PERSISTENCE
**⚠️ Important Finding:**

### What Gets Generated
✅ Activity content (with questions)
✅ Lesson plans (with strategies, objectives, evaluations)  
✅ Unit suggestions
✅ Slide presentations (PPTX, PDF, Google Slides)
✅ Token counts for all generations

### What Gets Returned to Client
✅ Full content for activities/lesson plans (in Response objects)
✅ URLs for slides (pptx_url, pdf_url, edit_url)
✅ Presentation IDs

### What Does NOT Get Saved Yet
❌ No database INSERT/UPDATE operations visible in:
   - Services
   - Use Cases
   - Routers

**Missing Persistence Flow:**
The services generate content but **DO NOT save** to any of these database tables:
- `plano_aula`
- `atividade_avaliativa`
- `slide`
- `unidades` (from AI suggestions)

---

## 9. DATA TRANSFORMATION FLOW DIAGRAM

```
REQUEST LAYER (Pydantic)
         ↓
   ActivityRequest
   LessonPlanRequest
   SlideRequest
   UnitSuggestionRequest
         ↓
   VALIDATION (automatic)
         ↓
SERVICE LAYER
         ↓
   Convert to Domain Specs
   ActivitySpec, LessonPlanSpec, SlidesSpec, UnitSuggestionQuery
         ↓
USE CASE LAYER
         ↓
   ╔═══════════════════════╗
   ║  RAG RETRIEVAL        ║
   ║  (Context + Examples) ║
   ╚═══════════════════════╝
         ↓
   ╔═══════════════════════╗
   ║  LLM GENERATION       ║
   ║  (JSON output)        ║
   ╚═══════════════════════╝
         ↓ (for slides)
   ╔═══════════════════════╗
   ║  EXPORT/CONVERSION    ║
   ║  (PPTX, PDF, etc)     ║
   ╚═══════════════════════╝
         ↓
DOMAIN MODEL LAYER
         ↓
   Activity
   LessonPlan
   UnitSuggestion
   (with validation/serialization)
         ↓
SERVICE RESPONSE
         ↓
   ActivityResponse
   LessonPlanResponse
   SlideResponse
   UnitSuggestionResponse
         ↓
JSON TO CLIENT ✅
   ↓
DATABASE ❌ (NOT IMPLEMENTED YET)
```

---

## 10. NEXT STEPS TO ADD PERSISTENCE

To complete the system, you would need to:

1. **Add Database Service Layer**
   - `app/services/database.py` or similar
   - Methods like `save_activity()`, `save_lesson_plan()`, `save_slide()`

2. **Add Repository Pattern** (Optional but recommended)
   - `app/infrastructure/repositories/`
   - Handle Supabase CRUD operations
   - Decouple from Supabase client

3. **Update Use Cases**
   - After generating content, call `database.save_*()` 
   - Or inject repository into use case

4. **Handle Relationships**
   - Generated content must reference existing `unidades.id`
   - Or create units if from AI suggestions

5. **Add Status Tracking**
   - Mark materials as 'pendente' → 'andamento' → 'concluida'
   - Implement background job monitoring

6. **Add Validation**
   - Verify teacher has access to discipline
   - Check monthly generation limits
   - Log events to `geracao_ia_evento` table

See schema comments in migrations for detailed table documentation.
