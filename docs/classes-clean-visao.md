# Visão Clean Architecture – Classes e Adapters (Atual)

Visão macro da arquitetura atualmente implementada no projeto.

## Camadas

- **Domain**: entidades e enums
  - `usuario`, `disciplina`, `unidade`, `materiais`, limites, auditoria
- **Application**: casos de uso + portas
  - contratos em `application/ports`
  - regras em `application/usecases`
- **Infrastructure**: adapters concretos
  - Supabase (`auth`, `repositories`, `http`)
  - integração IA
- **Presentation**: páginas, hooks e componentes React

## Diagrama (Mermaid)

```mermaid
classDiagram
direction TB

class DomainLayer {
  <<layer>>
}

class ApplicationLayer {
  <<layer>>
}

class PortsLayer {
  <<layer>>
}

class InfrastructureLayer {
  <<layer>>
}

class PresentationLayer {
  <<layer>>
}

class User
class Subject
class Unit
class LessonPlan
class Activity
class Slide
class Usage

class CreateUserUseCase
class UpdateUserUseCase
class SuggestUnitsUseCase
class GetMaterialsByUnitUseCase
class GetUserUsageUseCase
class RegisterAuditUseCase

class UserPort
class SubjectPort
class UnitPort
class MaterialsPort
class UsagePort
class AuditPort
class MetricsPort
class AuthPort

class SupabaseUserRepository
class SupabaseSubjectRepository
class SupabaseUnitRepository
class SupabaseMaterialsRepository
class SupabaseUsageRepository
class SupabaseAuditRepository
class SupabaseAuthAdapter
class AiApiClient

class ReactPages
class ReactHooks

DomainLayer <|-- User
DomainLayer <|-- Subject
DomainLayer <|-- Unit
DomainLayer <|-- LessonPlan
DomainLayer <|-- Activity
DomainLayer <|-- Slide
DomainLayer <|-- Usage

ApplicationLayer <|-- CreateUserUseCase
ApplicationLayer <|-- UpdateUserUseCase
ApplicationLayer <|-- SuggestUnitsUseCase
ApplicationLayer <|-- GetMaterialsByUnitUseCase
ApplicationLayer <|-- GetUserUsageUseCase
ApplicationLayer <|-- RegisterAuditUseCase

PortsLayer <|-- UserPort
PortsLayer <|-- SubjectPort
PortsLayer <|-- UnitPort
PortsLayer <|-- MaterialsPort
PortsLayer <|-- UsagePort
PortsLayer <|-- AuditPort
PortsLayer <|-- MetricsPort
PortsLayer <|-- AuthPort

InfrastructureLayer <|-- SupabaseUserRepository
InfrastructureLayer <|-- SupabaseSubjectRepository
InfrastructureLayer <|-- SupabaseUnitRepository
InfrastructureLayer <|-- SupabaseMaterialsRepository
InfrastructureLayer <|-- SupabaseUsageRepository
InfrastructureLayer <|-- SupabaseAuditRepository
InfrastructureLayer <|-- SupabaseAuthAdapter
InfrastructureLayer <|-- AiApiClient

PresentationLayer <|-- ReactPages
PresentationLayer <|-- ReactHooks

CreateUserUseCase --> UserPort
UpdateUserUseCase --> UserPort
SuggestUnitsUseCase --> UnitPort
SuggestUnitsUseCase --> UsagePort
GetMaterialsByUnitUseCase --> MaterialsPort
GetUserUsageUseCase --> UsagePort
RegisterAuditUseCase --> AuditPort

SupabaseUserRepository ..|> UserPort
SupabaseSubjectRepository ..|> SubjectPort
SupabaseUnitRepository ..|> UnitPort
SupabaseMaterialsRepository ..|> MaterialsPort
SupabaseUsageRepository ..|> UsagePort
SupabaseAuditRepository ..|> AuditPort
SupabaseAuthAdapter ..|> AuthPort

ReactHooks --> CreateUserUseCase
ReactHooks --> UpdateUserUseCase
ReactHooks --> SuggestUnitsUseCase
ReactHooks --> GetMaterialsByUnitUseCase
ReactHooks --> GetUserUsageUseCase
ReactPages --> ReactHooks
```

## Notas

- O container de DI centraliza as instâncias concretas em `src/di/container.ts`.
- Hooks da apresentação orquestram chamadas dos casos de uso e cache via React Query.
- Erros técnicos são normalizados na camada de apresentação para mensagens amigáveis ao usuário.