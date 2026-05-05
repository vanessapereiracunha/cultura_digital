export interface MaterialCosts {
  unidade: number;
  plano: number;
  atividade: number;
  slide: number;
}

export interface UsageData {
  limit: number;
  used: number;
  percentage: number;
  baseLimit?: number;
  assignedDisciplinesCount?: number;
  details: {
    unidade: number;
    plano: number;
    atividade: number;
    slide: number;
  };
  typeLimits?: MaterialCosts;
}

export interface GlobalLimitConfig {
  globalQuantity: number;
  typeQuantities?: MaterialCosts;
}

export interface UsagePort {
  getUserUsage(userId: string): Promise<UsageData>;
  getGlobalLimit(): Promise<number>;
  getGlobalLimitConfig(): Promise<GlobalLimitConfig>;
  setGlobalLimit(globalQuantity: number, typeQuantities?: MaterialCosts): Promise<void>;
  getUserLimit(userId: string): Promise<number | null>;
  setUserLimit(userId: string, limit: number): Promise<void>;
  getUserMaterialLimits(userId: string): Promise<MaterialCosts | null>;
  setUserMaterialLimits(userId: string, limits: MaterialCosts): Promise<void>;
  getMaterialCosts(): Promise<MaterialCosts>;
  setMaterialCost(type: keyof MaterialCosts, cost: number): Promise<void>;
  logGeneration(userId: string, materialType: keyof MaterialCosts): Promise<void>;
}