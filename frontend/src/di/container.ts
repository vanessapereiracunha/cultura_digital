import { supabaseClient } from "../infrastructure/http/supabaseClient";
import { SupabaseAuthAdapter } from "../infrastructure/auth/supabaseAuthAdapter";
import { BackendUserRepository } from "../infrastructure/repositories/backendUserRepository";
import { BackendAuditRepository } from "../infrastructure/repositories/backendAuditRepository";
import { BackendSubjectRepository } from "../infrastructure/repositories/backendSubjectRepository";
import { BackendUnitRepository } from "../infrastructure/repositories/backendUnitRepository";
import { BackendUsageRepository } from "../infrastructure/repositories/backendUsageRepository";
import { MaterialsRepository } from "../infrastructure/repositories/apiMaterialsRepository";
import { BackendMetricsRepository } from "../infrastructure/repositories/backendMetricsRepository";
import {
  SignInUseCase,
  SignOutUseCase,
  RecoverPasswordUseCase,
  GetCurrentUserUseCase,
  ObserveAuthStateUseCase,
  ChangePasswordUseCase,
  ResetPasswordUseCase,
  ClearProvisionalPasswordFlagUseCase,
} from "../application/usecases/auth";
import { CreateUserUseCase, ListUsersUseCase, UpdateUserUseCase, DeactivateUserUseCase, ReactivateUserUseCase } from "../application/usecases/user";
import { GetMetricsUseCase } from "../application/usecases/metrics/getMetricsUseCase";
import { RegisterAuditUseCase } from "../application/usecases/audit";
import {
  GetUserUsageUseCase,
  GetGlobalMonthlyLimitUseCase,
  SetGlobalMonthlyLimitUseCase,
  SetUserMonthlyLimitUseCase,
  SetUserMaterialLimitsUseCase,
  GetUserMaterialLimitsUseCase,
  GetMaterialCostsUseCase,
  SetMaterialCostUseCase
} from "../application/usecases/usage";

const authPort = new SupabaseAuthAdapter(supabaseClient);
const userPort = new BackendUserRepository();
const auditPort = new BackendAuditRepository();
export const subjectPort = new BackendSubjectRepository();
export const unitPort = new BackendUnitRepository();
export const usagePort = new BackendUsageRepository();
export const materialsPort = new MaterialsRepository(supabaseClient);
export const metricsPort = new BackendMetricsRepository();

export const signInUseCase = new SignInUseCase(authPort);
export const signOutUseCase = new SignOutUseCase(authPort);
export const recoverPasswordUseCase = new RecoverPasswordUseCase(authPort);
export const getCurrentUserUseCase = new GetCurrentUserUseCase(authPort);
export const observeAuthStateUseCase = new ObserveAuthStateUseCase(authPort);
export const changePasswordUseCase = new ChangePasswordUseCase(authPort);
export const resetPasswordUseCase = new ResetPasswordUseCase(authPort);
export const clearProvisionalPasswordFlagUseCase = new ClearProvisionalPasswordFlagUseCase(authPort);
export const createUserUseCase = new CreateUserUseCase(userPort);
export const listUsersUseCase = new ListUsersUseCase(userPort);
export const updateUserUseCase = new UpdateUserUseCase(userPort);
export const deactivateUserUseCase = new DeactivateUserUseCase(userPort);
export const reactivateUserUseCase = new ReactivateUserUseCase(userPort);
export const registerAuditUseCase = new RegisterAuditUseCase(auditPort);
export const getUserUsageUseCase = new GetUserUsageUseCase(usagePort);
export const getGlobalMonthlyLimitUseCase = new GetGlobalMonthlyLimitUseCase(usagePort);
export const setGlobalMonthlyLimitUseCase = new SetGlobalMonthlyLimitUseCase(usagePort);
export const setUserMonthlyLimitUseCase = new SetUserMonthlyLimitUseCase(usagePort);
export const setUserMaterialLimitsUseCase = new SetUserMaterialLimitsUseCase(usagePort);
export const getUserMaterialLimitsUseCase = new GetUserMaterialLimitsUseCase(usagePort);
export const getMaterialCostsUseCase = new GetMaterialCostsUseCase(usagePort);
export const setMaterialCostUseCase = new SetMaterialCostUseCase(usagePort);
export const getMetricsUseCase = new GetMetricsUseCase(metricsPort);