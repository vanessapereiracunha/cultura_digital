import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProfessorUnitsPage from "@/presentation/pages/professor/units/page/ProfessorUnitsPage";

const mockNavigate = vi.fn();
let mockSubjectId: string | undefined;
let mockLocationState: { subjectName?: string } | undefined;

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ subjectId: mockSubjectId }),
    useLocation: () => ({ state: mockLocationState }),
  };
});

vi.mock("@/presentation/components/layout/Sidebar", () => ({
  Sidebar: ({ isOpen, onClose }: { isOpen?: boolean; onClose?: () => void }) => (
    <div data-testid="sidebar">
      <span>{isOpen ? "sidebar-open" : "sidebar-closed"}</span>
      <button type="button" onClick={onClose}>Fechar sidebar</button>
    </div>
  ),
}));

vi.mock("@/presentation/pages/professor/components/Breadcrumb", () => ({
  Breadcrumb: () => <div data-testid="breadcrumb" />,
}));

const useUnitsMock = vi.fn();
const useMaterialCostsMock = vi.fn();

vi.mock("@/presentation/pages/professor/units/hooks/useUnits", () => ({
  useUnits: (...args: unknown[]) => useUnitsMock(...args),
}));

vi.mock("@/presentation/pages/professor/units/hooks/useMaterialCosts", () => ({
  useMaterialCosts: (...args: unknown[]) => useMaterialCostsMock(...args),
}));

describe("ProfessorUnitsPage branches", () => {
  const createUnit = vi.fn();
  const updateUnit = vi.fn();
  const deleteUnit = vi.fn();
  const suggestUnits = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockSubjectId = undefined;
    mockLocationState = undefined;

    useMaterialCostsMock.mockReturnValue({ costs: { unidade: 2 } });
    useUnitsMock.mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });
  });

  it("deve exibir erro ao criar sem disciplina identificada", async () => {
    const user = userEvent.setup();
    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Nova Unidade/i }));
    const createButtons = screen.getAllByRole("button", { name: /Criar Unidade/i });
    await user.click(createButtons[createButtons.length - 1]);

    expect(screen.getByText("Disciplina não identificada para criar unidade.")).toBeInTheDocument();
  });

  it("deve usar fallback em erro não-Error no create", async () => {
    const user = userEvent.setup();
    mockSubjectId = "subject-1";
    useUnitsMock.mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit: vi.fn().mockRejectedValue("falha"),
      updateUnit,
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Nova Unidade/i }));
    const createButtons = screen.getAllByRole("button", { name: /Criar Unidade/i });
    await user.click(createButtons[createButtons.length - 1]);

    await waitFor(() => {
      expect(screen.getByText("Erro ao criar unidade.")).toBeInTheDocument();
    });
  });

  it("deve abrir e fechar o menu lateral no mobile", async () => {
    const user = userEvent.setup();

    render(<ProfessorUnitsPage />);

    expect(screen.getByText("sidebar-closed")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Abrir menu/i }));
    expect(screen.getByText("sidebar-open")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Fechar sidebar/i }));
    expect(screen.getByText("sidebar-closed")).toBeInTheDocument();
  });

  it("deve navegar para materiais da unidade", async () => {
    const user = userEvent.setup();
    mockSubjectId = "subject-1";
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);
    await user.click(screen.getByRole("button", { name: /MATERIAIS/i }));

    expect(mockNavigate).toHaveBeenCalledWith("/subjects/subject-1/units/u1/materials");
  });

  it("deve fechar modal de criação pelo botão fechar", async () => {
    const user = userEvent.setup();

    render(<ProfessorUnitsPage />);
    await user.click(screen.getByRole("button", { name: /Nova Unidade/i }));
    await user.click(screen.getByRole("button", { name: /Fechar modal/i }));

    await waitFor(() => {
      expect(screen.queryByLabelText("Tema")).not.toBeInTheDocument();
    });
  });

  it("deve fechar modal de edição pelo botão fechar", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema", descricao: "Desc" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);
    await user.click(screen.getByRole("button", { name: /EDITAR/i }));
    await user.click(screen.getByRole("button", { name: /Fechar modal/i }));

    await waitFor(() => {
      expect(screen.queryByDisplayValue("Tema")).not.toBeInTheDocument();
    });
  });

  it("deve fechar modal de sugestões e limpar seleção", async () => {
    const user = userEvent.setup();
    mockSubjectId = "subject-1";
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [{ id: "sg1", tema: "Sugestão" }],
    });

    render(<ProfessorUnitsPage />);
    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));
    await user.click(await screen.findByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /Fechar modal/i }));
    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Importar 0 unidades/i })).toBeDisabled();
    });
  });

  it("deve usar fallback em erro não-Error no update", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit: vi.fn().mockRejectedValue("falha"),
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Editar/i }));
    await user.click(screen.getByRole("button", { name: /Salvar/i }));

    await waitFor(() => {
      expect(screen.getByText("Erro ao atualizar unidade.")).toBeInTheDocument();
    });
  });

  it("deve exibir mensagem do Error no update", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit: vi.fn().mockRejectedValue(new Error("falha update")),
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Editar/i }));
    await user.click(screen.getByRole("button", { name: /Salvar/i }));

    await waitFor(() => {
      expect(screen.getByText("falha update")).toBeInTheDocument();
    });
  });

  it("deve usar fallback em erro não-Error no delete", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit: vi.fn().mockRejectedValue("falha"),
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Excluir/i }));
    const confirmButtons = screen.getAllByRole("button", { name: /Excluir/i });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(screen.getByText("Erro ao excluir unidade.")).toBeInTheDocument();
    });
  });

  it("deve exibir mensagem do Error no delete", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit: vi.fn().mockRejectedValue(new Error("falha delete")),
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Excluir/i }));
    const confirmButtons = screen.getAllByRole("button", { name: /Excluir/i });
    await user.click(confirmButtons[confirmButtons.length - 1]);

    await waitFor(() => {
      expect(screen.getByText("falha delete")).toBeInTheDocument();
    });
  });

  it("deve exibir erro ao salvar sugestões sem disciplina", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [{ id: "sg1", tema: "Sugestão" }],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));
    await user.click(await screen.findByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /Importar 1 unidade/i }));

    await waitFor(() => {
      expect(screen.getByText("Disciplina não identificada para salvar sugestões.")).toBeInTheDocument();
    });
  });

  it("deve remover sugestão ao clicar duas vezes", async () => {
    const user = userEvent.setup();
    mockSubjectId = "subject-1";
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [{ id: "sg1", tema: "Sugestão" }],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));
    const checkbox = await screen.findByRole("checkbox");
    await user.click(checkbox);
    await user.click(checkbox);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Importar 0 unidades/i })).toBeDisabled();
    });
  });

  it("deve usar fallback em erro não-Error ao salvar sugestões", async () => {
    const user = userEvent.setup();
    mockSubjectId = "subject-1";
    useUnitsMock.mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit: vi.fn().mockRejectedValue("falha"),
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [{ id: "sg1", tema: "Sugestão" }],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));
    await user.click(await screen.findByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /Importar 1 unidade/i }));

    await waitFor(() => {
      expect(screen.getByText("Erro ao salvar sugestões.")).toBeInTheDocument();
    });
  });

  it("deve exibir mensagem do Error ao salvar sugestões", async () => {
    const user = userEvent.setup();
    mockSubjectId = "subject-1";
    useUnitsMock.mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit: vi.fn().mockRejectedValue(new Error("falha salvar")),
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [{ id: "sg1", tema: "Sugestão" }],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));
    await user.click(await screen.findByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /Importar 1 unidade/i }));

    await waitFor(() => {
      expect(screen.getByText("falha salvar")).toBeInTheDocument();
    });
  });

  it("deve usar fallback em erro não-Error ao sugerir", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockRejectedValue("falha"),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));

    await waitFor(() => {
      expect(screen.getByText("Erro ao solicitar sugestões de IA.")).toBeInTheDocument();
    });
  });

  it("deve exibir feedback de custo ao sugerir", async () => {
    const user = userEvent.setup();
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);
    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));

    expect(screen.getByText("-2")).toBeInTheDocument();
  });

  it("deve usar custo padrão quando limite por unidade não estiver definido", async () => {
    const user = userEvent.setup();
    useMaterialCostsMock.mockReturnValue({ costs: undefined });
    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);
    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));

    expect(screen.getByText("-1")).toBeInTheDocument();
  });

  it("deve limpar timeout anterior ao sugerir novamente", async () => {
    const user = userEvent.setup();
    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");

    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn().mockResolvedValue(undefined),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);

    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));
    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));

    expect(clearTimeoutSpy).toHaveBeenCalled();
  });

  it("deve usar disciplina da unidade ao navegar para materiais sem subjectId", async () => {
    const user = userEvent.setup();
    mockSubjectId = undefined;
    useUnitsMock.mockReturnValue({
      units: [
        { id: "u0", disciplina_id: undefined, tema: "Primeira" },
        { id: "u1", disciplina_id: "disciplina-da-unidade", tema: "Segunda" },
      ],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);
    const materialsButtons = screen.getAllByRole("button", { name: /MATERIAIS/i });
    await user.click(materialsButtons[1]);

    expect(mockNavigate).toHaveBeenCalledWith("/subjects/disciplina-da-unidade/units/u1/materials");
  });

  it("deve remover feedback de custo após timeout", async () => {
    const user = userEvent.setup();
    const setTimeoutSpy = vi
      .spyOn(globalThis, "setTimeout")
      .mockImplementation((callback: TimerHandler) => {
        if (typeof callback === "function") {
          act(() => {
            callback();
          });
        }
        return 1 as unknown as ReturnType<typeof setTimeout>;
      });

    useUnitsMock.mockReturnValue({
      units: [{ id: "u1", disciplina_id: "s1", tema: "Tema" }],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits: vi.fn(() => Promise.resolve(undefined)),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);
    await user.click(screen.getByRole("button", { name: /Sugerir com IA/i }));

    await Promise.resolve();
    await Promise.resolve();

    expect(setTimeoutSpy).toHaveBeenCalled();
    expect(screen.queryByText("-2")).not.toBeInTheDocument();

    setTimeoutSpy.mockRestore();
  });

  it("deve renderizar texto de geração quando sugestão está em andamento", () => {
    useUnitsMock.mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit,
      updateUnit,
      deleteUnit,
      suggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: true,
      suggestions: [],
    });

    render(<ProfessorUnitsPage />);
    expect(screen.getByRole("button", { name: /Gerando.../i })).toBeDisabled();
  });
});
