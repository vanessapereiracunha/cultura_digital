import type { GlobalLimitConfig, MaterialCosts, UsageData, UsagePort } from "../../application/ports/usagePort";
import { backendRequest } from "../http/backendApiClient";

export class BackendUsageRepository implements UsagePort {
  getUserUsage(userId: string): Promise<UsageData> {
    return backendRequest<UsageData>(`/usage/user/${userId}`);
  }

  async getGlobalLimit(): Promise<number> {
    const config = await this.getGlobalLimitConfig();
    return config.globalQuantity;
  }

  getGlobalLimitConfig(): Promise<GlobalLimitConfig> {
    return backendRequest<GlobalLimitConfig>("/usage/global-limit");
  }

  async setGlobalLimit(globalQuantity: number, typeQuantities?: MaterialCosts): Promise<void> {
    await backendRequest("/usage/global-limit", {
      method: "POST",
      body: JSON.stringify({ globalQuantity, typeQuantities }),
    });
  }

  async getUserLimit(userId: string): Promise<number | null> {
    const usage = await this.getUserUsage(userId);
    return usage.limit;
  }

  async setUserLimit(userId: string, limit: number): Promise<void> {
    await backendRequest(`/usage/user/${userId}/limit`, {
      method: "POST",
      body: JSON.stringify({ limit }),
    });
  }

  getUserMaterialLimits(userId: string): Promise<MaterialCosts | null> {
    return backendRequest<MaterialCosts | null>(`/usage/user/${userId}/material-limits`);
  }

  async setUserMaterialLimits(userId: string, limits: MaterialCosts): Promise<void> {
    await backendRequest(`/usage/user/${userId}/material-limits`, {
      method: "POST",
      body: JSON.stringify({ limits }),
    });
  }

  getMaterialCosts(): Promise<MaterialCosts> {
    return backendRequest<MaterialCosts>("/usage/material-costs");
  }

  async setMaterialCost(_type: keyof MaterialCosts, _cost: number): Promise<void> {
    void _type;
    void _cost;
    throw new Error("setMaterialCost is not supported. Costs are fixed constants.");
  }

  async logGeneration(userId: string, materialType: keyof MaterialCosts): Promise<void> {
    const search = new URLSearchParams();
    search.set("materialType", materialType);

    await backendRequest(`/usage/user/${userId}/log?${search.toString()}`, {
      method: "POST",
    });
  }
}
