import { describe, it, expect } from "vitest";
import * as audit from "@/application/usecases/audit";
import * as auth from "@/application/usecases/auth";
import * as unit from "@/application/usecases/unit";
import * as usage from "@/application/usecases/usage";
import * as user from "@/application/usecases/user";
import ConfirmModal from "@/presentation/components/common/ConfirmModal";
import FormModal from "@/presentation/components/common/FormModal";
import { Sidebar } from "@/presentation/components/layout/Sidebar";

describe("component and usecase exports", () => {
  it("deve exportar simbolos esperados dos usecases", () => {
    expect(audit.RegisterAuditUseCase).toBeDefined();
    expect(auth.SignInUseCase).toBeDefined();
    expect(unit.createUnitUseCase).toBeDefined();
    expect(usage.GetUserUsageUseCase).toBeDefined();
    expect(user.ListUsersUseCase).toBeDefined();
  });

  it("deve exportar simbolos esperados dos componentes", () => {
    expect(ConfirmModal).toBeDefined();
    expect(FormModal).toBeDefined();
    expect(Sidebar).toBeDefined();
  });
});
