# Diagrama de Classes – Casos de Uso e Portas (Application Layer, Atual)

Este documento reflete os casos de uso e portas realmente em uso no frontend/backend do projeto.

## Principais portas (interfaces)

- `AuthPort`
- `UserPort`
- `SubjectPort`
- `UnitPort`
- `MaterialsPort`
- `UsagePort`
- `AuditPort`
- `MetricsPort`

## Casos de uso implementados (visão resumida)

- Auth:
  - `SignInUseCase`, `SignOutUseCase`, `RecoverPasswordUseCase`, `ResetPasswordUseCase`, `ChangePasswordUseCase`, `GetCurrentUserUseCase`, `ObserveAuthStateUseCase`, `ClearProvisionalPasswordFlagUseCase`
- User:
  - `CreateUserUseCase`, `ListUsersUseCase`, `UpdateUserUseCase`, `DeactivateUserUseCase`, `ReactivateUserUseCase`
- Subject:
  - `CreateSubjectUseCase`, `ListSubjectsUseCase`, `UpdateSubjectUseCase`, `DeleteSubjectUseCase`
- Unit:
  - `CreateUnitUseCase`, `ListUnitsUseCase`, `UpdateUnitUseCase`, `DeleteUnitUseCase`, `SuggestUnitsUseCase`, `GetUnitStatusesUseCase`
- Materials:
  - `GetMaterialsByUnitUseCase`, `CreatePlanoUseCase`, `UpdatePlanoUseCase`, `DeletePlanoUseCase`, `SetPlanoStatusUseCase`, `CreateAtividadeUseCase`, `UpdateAtividadeUseCase`, `DeleteAtividadeUseCase`, `SetAtividadeStatusUseCase`, `CreateSlideUseCase`, `UpdateSlideUseCase`, `DeleteSlideUseCase`, `SetSlideStatusUseCase`
- Usage/Credits:
  - `GetUserUsageUseCase`, `GetGlobalMonthlyLimitUseCase`, `SetGlobalMonthlyLimitUseCase`, `SetUserMonthlyLimitUseCase`, `SetUserMaterialLimitsUseCase`, `GetUserMaterialLimitsUseCase`, `GetMaterialCostsUseCase`, `SetMaterialCostUseCase`
- Audit/Metrics:
  - `RegisterAuditUseCase`, `GetMetricsUseCase`

## Diagrama de Classes (Mermaid)

```mermaid
classDiagram
direction LR

class AuthPort {
  <<interface>>
}

class UserPort {
  <<interface>>
  +createUser(data)
  +listUsers(filters)
  +updateUser(data)
  +deactivateUser(userId, activate)
  +getUserById(userId)
  +getUserByEmail(email)
}

class SubjectPort {
  <<interface>>
}

class UnitPort {
  <<interface>>
}

class MaterialsPort {
  <<interface>>
}

class UsagePort {
  <<interface>>
}

class AuditPort {
  <<interface>>
}

class MetricsPort {
  <<interface>>
}

class CreateUserUseCase
class UpdateUserUseCase
class SuggestUnitsUseCase
class GetUnitStatusesUseCase
class CreatePlanoUseCase
class CreateAtividadeUseCase
class CreateSlideUseCase
class GetUserUsageUseCase
class SetGlobalMonthlyLimitUseCase
class RegisterAuditUseCase
class GetMetricsUseCase

CreateUserUseCase --> UserPort
UpdateUserUseCase --> UserPort

SuggestUnitsUseCase --> UnitPort
SuggestUnitsUseCase --> UsagePort

GetUnitStatusesUseCase --> UnitPort

CreatePlanoUseCase --> MaterialsPort
CreateAtividadeUseCase --> MaterialsPort
CreateSlideUseCase --> MaterialsPort

GetUserUsageUseCase --> UsagePort
SetGlobalMonthlyLimitUseCase --> UsagePort

RegisterAuditUseCase --> AuditPort
GetMetricsUseCase --> MetricsPort
```

## Observações

- O projeto usa casos de uso pequenos e específicos por ação (estilo comando).
- As regras de negócio principais de usuário/limites estão em `application/usecases`.
- Adapters de Supabase e API IA ficam em `infrastructure`.
