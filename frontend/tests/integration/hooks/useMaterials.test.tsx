import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { useMateriais } from "@/presentation/pages/professor/materials/hooks/useMaterials";
import { Profile } from "@/domain/enums/profile";
import { useAuth } from "@/presentation/hooks/useAuth";
import {
  readPendingMaterialJobs,
  waitForMaterialJobResult,
  clearPendingMaterialJob,
} from "@/infrastructure/http/materialJobsClient";

const getMaterialsByUnitUseCaseMock = vi.fn();
const createPlanoUseCaseMock = vi.fn();
const createAtividadeUseCaseMock = vi.fn();
const createSlideUseCaseMock = vi.fn();
const updatePlanoUseCaseMock = vi.fn();
const updateAtividadeUseCaseMock = vi.fn();
const updateSlideUseCaseMock = vi.fn();
const deletePlanoUseCaseMock = vi.fn();
const deleteAtividadeUseCaseMock = vi.fn();
const deleteSlideUseCaseMock = vi.fn();
const setPlanoStatusUseCaseMock = vi.fn();
const setAtividadeStatusUseCaseMock = vi.fn();
const setSlideStatusUseCaseMock = vi.fn();

const subjectGetByIdMock = vi.fn();
const unitGetByIdMock = vi.fn();
const logGenerationMock = vi.fn();
const getUserUsageMock = vi.fn();

vi.mock("@/application/usecases/materials", () => ({
  getMaterialsByUnitUseCase: (...args: unknown[]) => getMaterialsByUnitUseCaseMock(...args),
  createPlanoUseCase: (...args: unknown[]) => createPlanoUseCaseMock(...args),
  createAtividadeUseCase: (...args: unknown[]) => createAtividadeUseCaseMock(...args),
  createSlideUseCase: (...args: unknown[]) => createSlideUseCaseMock(...args),
  updatePlanoUseCase: (...args: unknown[]) => updatePlanoUseCaseMock(...args),
  updateAtividadeUseCase: (...args: unknown[]) => updateAtividadeUseCaseMock(...args),
  updateSlideUseCase: (...args: unknown[]) => updateSlideUseCaseMock(...args),
  deletePlanoUseCase: (...args: unknown[]) => deletePlanoUseCaseMock(...args),
  deleteAtividadeUseCase: (...args: unknown[]) => deleteAtividadeUseCaseMock(...args),
  deleteSlideUseCase: (...args: unknown[]) => deleteSlideUseCaseMock(...args),
  setPlanoStatusUseCase: (...args: unknown[]) => setPlanoStatusUseCaseMock(...args),
  setAtividadeStatusUseCase: (...args: unknown[]) => setAtividadeStatusUseCaseMock(...args),
  setSlideStatusUseCase: (...args: unknown[]) => setSlideStatusUseCaseMock(...args),
}));

vi.mock("@/di/container", () => ({
  materialsPort: { _tag: "materials-port" },
  subjectPort: { getById: (...args: unknown[]) => subjectGetByIdMock(...args) },
  unitPort: { getById: (...args: unknown[]) => unitGetByIdMock(...args) },
  usagePort: { logGeneration: (...args: unknown[]) => logGenerationMock(...args) },
  getUserUsageUseCase: { getUserUsage: (...args: unknown[]) => getUserUsageMock(...args) },
}));

vi.mock("@/presentation/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/infrastructure/http/materialJobsClient", () => ({
  readPendingMaterialJobs: vi.fn(),
  waitForMaterialJobResult: vi.fn(),
  clearPendingMaterialJob: vi.fn(),
}));

let queryClient: QueryClient;

function createWrapper() {
  queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("useMateriais", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    subjectGetByIdMock.mockResolvedValue({ id: "subject-1", nome: "Matemática", serie: "6º ano" });
    unitGetByIdMock.mockResolvedValue({ id: "unit-1", disciplina_id: "subject-1", tema: "Frações" });
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: null, slides: null });

    getUserUsageMock.mockResolvedValue({
      limit: 10,
      used: 0,
      details: { unidade: 0, plano: 0, atividade: 0, slide: 0 },
      typeLimits: { unidade: 10, plano: 10, atividade: 10, slide: 10 },
    });

    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: "prof-1",
        name: "Professor",
        email: "prof@test.com",
        profile: Profile.PROFESSOR,
        municipalityId: "mun-1",
        active: true,
        mustChangePassword: false,
        authorizedDisciplines: [],
      },
      isLoading: false,
    } as any);

    vi.mocked(readPendingMaterialJobs).mockReturnValue({});
    vi.mocked(waitForMaterialJobResult).mockResolvedValue(undefined);
  });
  
  afterEach(() => {
    queryClient?.clear();
  });

  it("nao deve falhar a geracao do plano quando log de uso falha", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: null, slides: null });
    createPlanoUseCaseMock.mockResolvedValue({ id: "plan-1" });
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    logGenerationMock.mockRejectedValue(new Error("falha no log"));

    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await expect(result.current.createPlano()).resolves.toBeDefined();
    });

    expect(createPlanoUseCaseMock).toHaveBeenCalled();
    expect(logGenerationMock).toHaveBeenCalledWith("prof-1", "plano");
    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(result.current.error).toBeNull();

    consoleErrorSpy.mockRestore();
  });

  it("deve retornar erro se a disciplina nao for encontrada", async () => {
    subjectGetByIdMock.mockResolvedValue(null);
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect((result.current.error as Error)?.message).toBe("Disciplina não encontrada."));
  });

  it("deve retornar erro se a unidade nao for encontrada", async () => {
    unitGetByIdMock.mockResolvedValue(null);
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect((result.current.error as Error)?.message).toBe("Unidade não encontrada."));
  });

  it("deve retornar erro se a unidade nao pertencer aa disciplina selecionada", async () => {
    unitGetByIdMock.mockResolvedValue({ id: "unit-1", disciplina_id: "other-subject", tema: "Geometria" });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect((result.current.error as Error)?.message).toBe("Unidade não pertence à disciplina selecionada."));
  });

  it("deve definir isAnyJobProcessing como true se houver alguma geração pendente", async () => {
    vi.mocked(useAuth).mockReturnValue({ user: { id: "prof-1" }, isLoading: false } as any);
    vi.mocked(readPendingMaterialJobs).mockReturnValue({ activity: "job-123" } as any);
    
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    
    expect(result.current.isAnyJobProcessing).toBe(true);
  });

  it("deve definir isAnyJobProcessing como false se não houver geração pendente", async () => {
    vi.mocked(readPendingMaterialJobs).mockReturnValue({});
    
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    
    expect(result.current.isAnyJobProcessing).toBe(false);
  });
  it("nao deve executar job handler se usuario nao autenticado ou carregando ou sem unidade", async () => {
    vi.mocked(useAuth).mockReturnValue({ user: null, isLoading: true } as any);
    renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    expect(readPendingMaterialJobs).toHaveBeenCalled();
    expect(waitForMaterialJobResult).not.toHaveBeenCalled();

    const { unmount } = renderHook(() => useMateriais("subject-1", ""), { wrapper: createWrapper() });
    unmount();
  });

  it("deve aguardar o job e limpar sucesso", async () => {
    vi.mocked(readPendingMaterialJobs).mockReturnValue({ lesson_plan: "job-1", activity: null } as any);
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    
    await waitFor(() => {
      expect(waitForMaterialJobResult).toHaveBeenCalledWith("job-1");
      expect(clearPendingMaterialJob).toHaveBeenCalledWith("unit-1", "lesson_plan");
      expect(result.current.isCreatingPlano).toBe(false);
    });
  });

  it("deve tratar erro na espera do job", async () => {
    vi.mocked(readPendingMaterialJobs).mockReturnValue({ activity: "job-2" });
    vi.mocked(waitForMaterialJobResult).mockRejectedValue(new Error("Timeout job error"));
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    
    await waitFor(() => {
      expect(waitForMaterialJobResult).toHaveBeenCalledWith("job-2");
      expect(clearPendingMaterialJob).toHaveBeenCalledWith("unit-1", "activity");
      expect((result.current as any).error).toContain("A geração de atividade avaliativa foi interrompida: Timeout job error");
    });
  });

  it("deve lidar com job com erro sem mensagem de erro especifica", async () => {
    vi.mocked(readPendingMaterialJobs).mockReturnValue({ slides: "job-3" });
    vi.mocked(waitForMaterialJobResult).mockRejectedValue("Generic string error");
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    
    await waitFor(() => {
      expect(clearPendingMaterialJob).toHaveBeenCalledWith("unit-1", "slides");
      expect((result.current as any).error).toContain("A geração de slides foi interrompida: Falha ao retomar geração de material.");
    });
  });

  it("deve cancelar a espera do job ao desmontar o componente", async () => {
    vi.mocked(readPendingMaterialJobs).mockReturnValue({ lesson_plan: "job-cancel" });
    let resolveJob: (value?: unknown) => void;
    vi.mocked(waitForMaterialJobResult).mockReturnValue(new Promise((resolve) => { resolveJob = resolve; }));
    
    const { unmount } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    unmount();
    resolveJob!();
    
    await new Promise(r => setTimeout(r, 10));
    expect(clearPendingMaterialJob).not.toHaveBeenCalled();
  });

  it("deve cancelar a espera do job com erro ao desmontar o componente", async () => {
    vi.mocked(readPendingMaterialJobs).mockReturnValue({ activity: "job-cancel-err" });
    let rejectJob: (reason: any) => void;
    vi.mocked(waitForMaterialJobResult).mockReturnValue(new Promise((_, reject) => { rejectJob = reject; }));
    
    const { unmount } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    unmount();
    rejectJob!(new Error("failed"));
    
    await new Promise(r => setTimeout(r, 10));
    expect(clearPendingMaterialJob).not.toHaveBeenCalled(); 
  });

  it("deve falhar se nao houver contextQuery.data para criar plano", async () => {
    subjectGetByIdMock.mockResolvedValue(null);
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.createPlano()).rejects.toThrow("Contexto da unidade indisponível para gerar plano de aula.");
  });
  it("deve falhar se nao houver contextQuery.data para criar atividade", async () => {
    subjectGetByIdMock.mockResolvedValue(null);
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.createAtividade()).rejects.toThrow("Contexto da unidade indisponível para gerar atividade.");
  });
  it("deve falhar se nao houver contextQuery.data para criar slide", async () => {
    subjectGetByIdMock.mockResolvedValue(null);
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.createSlides()).rejects.toThrow("Contexto da unidade indisponível para gerar slides.");
  });

  it("deve abortar logSafely se userId for null", async () => {
      vi.mocked(useAuth).mockReturnValue({ user: null, isLoading: false } as any);
      getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: null, slides: null });
      const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.isLoading).toBe(false));
  });

  it("deve falhar ao gerar sem usuario autenticado", async () => {
    vi.mocked(useAuth).mockReturnValue({ user: null, isLoading: false } as any);
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await expect(result.current.createPlano()).rejects.toThrow("Usuário não autenticado para gerar materiais.");
  });

  it("deve falhar se limite mensal for atingido (remaining <= 0)", async () => {
    getUserUsageMock.mockResolvedValue({ limit: 10, used: 10, details: {}, typeLimits: {} });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await expect(result.current.createPlano()).rejects.toThrow("Seu limite mensal de gerações foi atingido.");
  });

  it("deve falhar se limite por tipo for atingido", async () => {
    getUserUsageMock.mockResolvedValue({ limit: 10, used: 5, details: { plano: 3 }, typeLimits: { plano: 3 } });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await expect(result.current.createPlano()).rejects.toThrow("Seu limite mensal para plano de aula foi atingido (3/3).");
  });

  it("deve criar plano com sucesso", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    createPlanoUseCaseMock.mockResolvedValue({ id: "plan-1" });
    
    let res;
    await act(async () => {
      res = await result.current.createPlano();
    });
    
    expect(res).toEqual({ id: "plan-1" });
    expect(createPlanoUseCaseMock).toHaveBeenCalled();
    expect(logGenerationMock).toHaveBeenCalledWith("prof-1", "plano");
  });

  it("deve falhar a falha de invalidacao nao interromper logSafely", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const invalidateBackup = queryClient.invalidateQueries;
    vi.spyOn(QueryClient.prototype, "invalidateQueries").mockImplementation(function (this: QueryClient, filters) {
        if ((filters?.queryKey as any)?.[0] === "user-usage") return Promise.reject(new Error("fail invalidate"));
        return invalidateBackup.call(this, filters);
    });

    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await act(async () => {
      await expect(result.current.createPlano()).resolves.toBeDefined();
    });
    expect(consoleErrorSpy).toHaveBeenCalledWith("Falha ao atualizar consumo do usuário:", expect.any(Error));
    consoleErrorSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it("deve falhar ao atualizar plano se plano nao encontrado", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.savePlano({} as any)).rejects.toThrow("Nenhum plano de aula encontrado para salvar.");
  });

  it("deve atualizar plano com sucesso", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: { id: "plan-1", conteudo: {} }, atividade: null, slides: null });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    updatePlanoUseCaseMock.mockResolvedValue({ id: "plan-1" });
    
    await act(async () => {
      await result.current.savePlano({ titulo: "New Title" } as any);
    });
    expect(updatePlanoUseCaseMock).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ conteudo: { titulo: "New Title" } }));
  });

  it("deve falhar ao deletar plano se plano nao encontrado", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.deletePlano()).rejects.toThrow("Nenhum plano de aula encontrado para excluir.");
  });

  it("deve deletar plano com sucesso com rollback mutacional erro", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: { id: "plan-1" }, atividade: null, slides: null });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    deletePlanoUseCaseMock.mockRejectedValue(new Error("Fail delete"));
    
    await act(async () => {
      await expect(result.current.deletePlano()).rejects.toThrow("Fail delete");
    });
    await waitFor(()=> expect((result.current.error as Error)?.message).toBe("Fail delete"));
  });

  it("deve mudar status plano com sucesso", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: { id: "plan-1" }, atividade: null, slides: null });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await act(async () => {
      await result.current.setPlanoStatus("andamento");
    });
    expect(setPlanoStatusUseCaseMock).toHaveBeenCalledWith(expect.anything(), "plan-1", "andamento");
  });
  
  it("deve falhar ao mudar status plano se nao existir", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.setPlanoStatus("andamento")).rejects.toThrow("Nenhum plano de aula encontrado para atualizar status.");
  });

  it("deve criar atividade com sucesso", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    createAtividadeUseCaseMock.mockResolvedValue({ id: "ativ-1" });
    
    await act(async () => {
      await result.current.createAtividade();
    });
    expect(createAtividadeUseCaseMock).toHaveBeenCalled();
  });

  it("deve falhar ao atualizar atividade se nao encontrada", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.saveAtividade({} as any)).rejects.toThrow("Nenhuma atividade encontrada para salvar.");
  });

  it("deve atualizar atividade com sucesso", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: { id: "ativ-1", conteudo: {} }, slides: null });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await act(async () => {
      await result.current.saveAtividade({ titulo: "New Ativ Title" } as any);
    });
    expect(updateAtividadeUseCaseMock).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ conteudo: { titulo: "New Ativ Title" } }));
  });

  it("deve falhar ao deletar atividade se nao encontrada", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.deleteAtividade()).rejects.toThrow("Nenhuma atividade encontrada para excluir.");
  });

  it("deve deletar atividade com log de erro fallback previousBundle null returns null", async () => {
      getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: { id: "ativ-1" }, slides: null });
      const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.isLoading).toBe(false));
      
      deleteAtividadeUseCaseMock.mockRejectedValue(new Error("Fail activity delete"));
      queryClient.setQueryData(["materials", "unit-1"], undefined);
      
      await act(async () => {
        await expect(result.current.deleteAtividade()).rejects.toThrow("Fail activity delete");
      });
  });

  it("deve deletar atividade com rollback de PreviousBundle", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: { id: "ativ-1" }, slides: null });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    deleteAtividadeUseCaseMock.mockRejectedValue(new Error("Failed Del"));
    act(() => { queryClient.setQueryData(["materials", "unit-1"], { atividade: { id: "old-ativ" } }) })
    
    await act(async () => {
      await expect(result.current.deleteAtividade()).rejects.toThrow("Failed Del");
    });
    expect(queryClient.getQueryData(["materials", "unit-1"])).toEqual({ atividade: { id: "old-ativ" } });
  });

  it("deve mudar status atividade com sucesso", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: { id: "ativ-1" }, slides: null });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await act(async () => {
      await result.current.setAtividadeStatus("andamento");
    });
    expect(setAtividadeStatusUseCaseMock).toHaveBeenCalledWith(expect.anything(), "ativ-1", "andamento");
  });
  
  it("deve falhar ao mudar status atividade se nao existir", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.setAtividadeStatus("andamento")).rejects.toThrow("Nenhuma atividade encontrada para atualizar status.");
  });

  it("deve criar slides com sucesso", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    createSlideUseCaseMock.mockResolvedValue({ id: "slide-1" });
    
    await act(async () => {
      await result.current.createSlides();
    });
    expect(createSlideUseCaseMock).toHaveBeenCalled();
  });

  it("deve falhar ao atualizar slides se nao encontrados", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.saveSlides({} as any)).rejects.toThrow("Nenhum slide encontrado para salvar.");
  });

  it("deve atualizar slides com sucesso", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: null, slides: { id: "slide-1" } });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await act(async () => {
      await result.current.saveSlides({ titulo: "New Slide Title" } as any);
    });
    expect(updateSlideUseCaseMock).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ titulo: "New Slide Title" }));
  });

  it("deve falhar ao deletar slides se nao encontrados", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.deleteSlides()).rejects.toThrow("Nenhum slide encontrado para excluir.");
  });

  it("deve prever prevBundle de slide undefined e skip update onMutate cancel ou error", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: null, slides: { id: "slide-1" } });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    deleteSlideUseCaseMock.mockRejectedValue(new Error("Failed delete Slide"));
    act(() => { queryClient.setQueryData(["materials", "unit-1"], undefined) });
    
    await act(async () => {
      await expect(result.current.deleteSlides()).rejects.toThrow("Failed delete Slide");
    });
  });

  it("deve deletar slides sucesso recuperado prev", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: null, slides: { id: "slide-1" } });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    deleteSlideUseCaseMock.mockResolvedValue(undefined);
    await act(async () => {
      await result.current.deleteSlides();
    });
    expect(deleteSlideUseCaseMock).toHaveBeenCalled();
  });

  it("deve mudar status slides com sucesso", async () => {
    getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: null, atividade: null, slides: { id: "slide-1" } });
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    await act(async () => {
      await result.current.setSlidesStatus("andamento");
    });
    expect(setSlideStatusUseCaseMock).toHaveBeenCalledWith(expect.anything(), "slide-1", "andamento");
  });

  it("deve falhar ao mudar status slides se nao existir", async () => {
    const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await expect(result.current.setSlidesStatus("andamento")).rejects.toThrow("Nenhum slide encontrado para atualizar status.");
  });

  it("deve deletar plano mas old é nulo", async () => {
      getMaterialsByUnitUseCaseMock.mockResolvedValue({ plano: {id: "p1"}, atividade: null, slides: null });
      const { result } = renderHook(() => useMateriais("subject-1", "unit-1"), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.isLoading).toBe(false));
      act(() => { queryClient.setQueryData(["materials", "unit-1"], undefined) });
      deletePlanoUseCaseMock.mockRejectedValue(new Error("Delete plano err"));

      await act(async () => {
          await expect(result.current.deletePlano()).rejects.toThrow("Delete plano err");
      });
  });
});