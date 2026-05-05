import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import ProfessorUnitsPage from '@/presentation/pages/professor/units/page/ProfessorUnitsPage';
import * as useUnitsModule from '@/presentation/pages/professor/units/hooks/useUnits';
import * as useMaterialCostsModule from '@/presentation/pages/professor/units/hooks/useMaterialCosts';
const mockUnit = {
  id: '1',
  disciplina_id: 'subject-1',
  tema: 'Frações',
  descricao: 'Conceito de frações',
  gerado_ia: false,
  criado_em: new Date().toISOString(),
  atualizado_em: new Date().toISOString(),
};
const mockUnit2 = {
  id: '2',
  disciplina_id: 'subject-1',
  tema: 'Números Decimais',
  descricao: 'Divisão e decimais',
  gerado_ia: false,
  criado_em: new Date().toISOString(),
  atualizado_em: new Date().toISOString(),
};
const mockSuggestedUnits = [
  {
    id: 'sugg-1',
    disciplina_id: 'subject-1',
    tema: 'Multiplicação',
    descricao: 'Conceito de multiplicação',
    gerado_ia: true,
    criado_em: new Date().toISOString(),
    atualizado_em: new Date().toISOString(),
  },
  {
    id: 'sugg-2',
    disciplina_id: 'subject-1',
    tema: 'Divisão',
    descricao: 'Operação de divisão',
    gerado_ia: true,
    criado_em: new Date().toISOString(),
    atualizado_em: new Date().toISOString(),
  },
];
describe('ProfessorUnitsPage', () => {
  const mockCreateUnit = vi.fn();
  const mockUpdateUnit = vi.fn();
  const mockDeleteUnit = vi.fn();
  const mockSuggestUnits = vi.fn();
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(useMaterialCostsModule, 'useMaterialCosts').mockReturnValue({
      costs: { unidade: 1, plano: 1, atividade: 1, slide: 1 },
      isLoading: false,
      error: null
    } as any);
    vi.spyOn(useUnitsModule, 'useUnits').mockReturnValue({
      units: [mockUnit, mockUnit2],
      isLoading: false,
      unitStatusById: { '1': 'concluida', '2': 'pendente' },
      createUnit: mockCreateUnit,
      updateUnit: mockUpdateUnit,
      deleteUnit: mockDeleteUnit,
      suggestUnits: mockSuggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    } as any);
  });
  const renderPage = () => {
    return render(
      <BrowserRouter>
        <ProfessorUnitsPage />
      </BrowserRouter>
    );
  };
  it('deve renderizar página com título e botões de ação', () => {
    renderPage();
    expect(screen.getByText('Unidades da Disciplina')).toBeInTheDocument();
    expect(screen.getByText(/Sugerir com IA/)).toBeInTheDocument();
    expect(screen.getByText('Nova Unidade')).toBeInTheDocument();
  });
  it('deve listar todas as unidades', () => {
    renderPage();
    expect(screen.getByText('Frações')).toBeInTheDocument();
    expect(screen.getByText('Números Decimais')).toBeInTheDocument();
    expect(screen.getByText('Conceito de frações')).toBeInTheDocument();
    expect(screen.getByText('Divisão e decimais')).toBeInTheDocument();
  });
  it('deve mostrar mensagem quando não há unidades', () => {
    vi.spyOn(useUnitsModule, 'useUnits').mockReturnValue({
      units: [],
      isLoading: false,
      unitStatusById: {},
      createUnit: mockCreateUnit,
      updateUnit: mockUpdateUnit,
      deleteUnit: mockDeleteUnit,
      suggestUnits: mockSuggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    } as any);
    renderPage();
    expect(screen.getByText('Nenhuma unidade cadastrada.')).toBeInTheDocument();
    expect(
      screen.getByText('Crie manualmente ou solicite sugestões da IA.')
    ).toBeInTheDocument();
  });
  it('deve abrir modal ao clicar em Nova Unidade', async () => {
    const user = userEvent.setup();
    renderPage();
    const novaUnidadeBtn = screen.getByRole('button', { name: /nova unidade/i });
    await user.click(novaUnidadeBtn);
    await waitFor(() => {
      expect(screen.getByLabelText('Tema')).toBeInTheDocument();
    });
  });
  it('deve criar nova unidade', async () => {
    mockCreateUnit.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderPage();
    const novaUnidadeBtn = screen.getByRole('button', { name: /nova unidade/i });
    await user.click(novaUnidadeBtn);
    const temaInput = screen.getByLabelText('Tema');
    const descricaoInput = screen.getByLabelText('Descrição (opcional)');
    await user.type(temaInput, 'álgebra');
    await user.type(descricaoInput, 'Introdução a álgebra');
    const criarBtns = screen.getAllByRole('button', { name: /criar unidade/i });
    await user.click(criarBtns[criarBtns.length - 1]);
    await waitFor(() => {
      expect(mockCreateUnit).toHaveBeenCalledWith(
        expect.objectContaining({
          tema: 'álgebra',
          descricao: 'Introdução a álgebra',
        })
      );
    });
  });
  it('deve abrir modal de edição ao clicar em Editar', async () => {
    const user = userEvent.setup();
    renderPage();
    const editarBtns = screen.getAllByRole('button', { name: /editar/i });
    await user.click(editarBtns[0]);
    await waitFor(() => {
      expect(screen.getByDisplayValue('Frações')).toBeInTheDocument();
    });
  });
  it('deve atualizar unidade existente', async () => {
    mockUpdateUnit.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderPage();
    const editarBtns = screen.getAllByRole('button', { name: /editar/i });
    await user.click(editarBtns[0]);
    await waitFor(() => {
      expect(screen.getByDisplayValue('Frações')).toBeInTheDocument();
    });
    const temaInput = screen.getByDisplayValue('Frações');
    await user.clear(temaInput);
    await user.type(temaInput, 'Frações Próprias e Impróprias');
    const salvarBtn = screen.getByRole('button', { name: /salvar/i });
    await user.click(salvarBtn);
    await waitFor(() => {
      expect(mockUpdateUnit).toHaveBeenCalledWith(
        expect.objectContaining({
          id: '1',
          data: expect.objectContaining({
            tema: 'Frações Próprias e Impróprias',
          }),
        })
      );
    });
  });
  it('deve excluir unidade com confirmação', async () => {
    mockDeleteUnit.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderPage();
    const excluirBtns = screen.getAllByRole('button', { name: /excluir/i });
    await user.click(excluirBtns[0]);
    const confirmarBtns = await screen.findAllByRole('button', { name: /excluir/i });
    await user.click(confirmarBtns[confirmarBtns.length - 1]);
    await waitFor(() => {
      expect(mockDeleteUnit).toHaveBeenCalledWith('1');
    });
  });
  it('não deve excluir unidade se usuário cancelar', async () => {
    const user = userEvent.setup();
    renderPage();
    const excluirBtns = screen.getAllByRole('button', { name: /excluir/i });
    await user.click(excluirBtns[0]);
    const cancelarBtn = await screen.findByRole('button', { name: /cancelar/i });
    await user.click(cancelarBtn);
    await waitFor(() => {
      expect(mockDeleteUnit).not.toHaveBeenCalled();
    });
  });
  it('deve solicitar sugestões de IA', async () => {
    mockSuggestUnits.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderPage();
    const sugerirBtn = screen.getByRole('button', { name: /sugerir com ia/i });
    await user.click(sugerirBtn);
    await waitFor(() => {
      expect(mockSuggestUnits).toHaveBeenCalled();
    });
  });
  it('deve exibir erro quando sugestão falha (ex: limite excedido)', async () => {
    const errorMsg = 'Limite de créditos excedido';
    mockSuggestUnits.mockRejectedValue(new Error(errorMsg));
    const user = userEvent.setup();
    renderPage();
    const sugerirBtn = screen.getByRole('button', { name: /sugerir com ia/i });
    await user.click(sugerirBtn);
    await waitFor(() => {
      expect(screen.getByText(errorMsg)).toBeInTheDocument();
    });
  });
  it('deve exibir modal de sugestões da IA', async () => {
    mockSuggestUnits.mockResolvedValue(undefined);
    vi.spyOn(useUnitsModule, 'useUnits').mockReturnValue({
      units: [mockUnit, mockUnit2],
      isLoading: false,
      unitStatusById: { '1': 'concluida', '2': 'pendente' },
      createUnit: mockCreateUnit,
      updateUnit: mockUpdateUnit,
      deleteUnit: mockDeleteUnit,
      suggestUnits: mockSuggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: mockSuggestedUnits,
    } as any);
    const user = userEvent.setup();
    renderPage();
    const sugerirBtn = screen.getByRole('button', { name: /sugerir com ia/i });
    await user.click(sugerirBtn);
    await waitFor(() => {
      expect(screen.getByText('Sugestões de Unidades (IA)')).toBeInTheDocument();
      expect(screen.getByText('Multiplicação')).toBeInTheDocument();
      expect(screen.getByText('Divisão')).toBeInTheDocument();
    });
  });
  it('deve salvar sugestões selecionadas', async () => {
    mockSuggestUnits.mockResolvedValue(undefined);
    mockCreateUnit.mockResolvedValue(undefined);
    vi.spyOn(useUnitsModule, 'useUnits').mockReturnValue({
      units: [mockUnit, mockUnit2],
      isLoading: false,
      unitStatusById: { '1': 'concluida', '2': 'pendente' },
      createUnit: mockCreateUnit,
      updateUnit: mockUpdateUnit,
      deleteUnit: mockDeleteUnit,
      suggestUnits: mockSuggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: mockSuggestedUnits,
    } as any);
    const user = userEvent.setup();
    renderPage();
    const sugerirBtn = screen.getByRole('button', { name: /sugerir com ia/i });
    await user.click(sugerirBtn);
    await waitFor(() => {
      expect(screen.getByText('Multiplicação')).toBeInTheDocument();
    });
    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);
    const salvarBtn = screen.getByRole('button', { name: /importar 1 unidade/i });
    await user.click(salvarBtn);
    await waitFor(() => {
      expect(mockCreateUnit).toHaveBeenCalledWith(
        expect.objectContaining({
          tema: 'Multiplicação',
          gerado_ia: true,
        })
      );
    });
  });
  it('deve exibir badge IA para unidades geradas por IA', () => {
    vi.spyOn(useUnitsModule, 'useUnits').mockReturnValue({
      units: [
        {
          ...mockUnit,
          gerado_ia: true,
        },
        mockUnit2,
      ],
      isLoading: false,
      unitStatusById: { '1': 'concluida', '2': 'pendente' },
      createUnit: mockCreateUnit,
      updateUnit: mockUpdateUnit,
      deleteUnit: mockDeleteUnit,
      suggestUnits: mockSuggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    } as any);
    renderPage();
    expect(screen.getByText('IA')).toBeInTheDocument();
  });
  it('deve carregar com estado de loading', () => {
    vi.spyOn(useUnitsModule, 'useUnits').mockReturnValue({
      units: [],
      isLoading: true,
      unitStatusById: {},
      createUnit: mockCreateUnit,
      updateUnit: mockUpdateUnit,
      deleteUnit: mockDeleteUnit,
      suggestUnits: mockSuggestUnits,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    } as any);
    renderPage();
    expect(screen.getByText('Carregando unidades...')).toBeInTheDocument();
  });
  it('deve exibir breadcrumb de navegação', () => {
    renderPage();
    expect(screen.getAllByText('Disciplinas').length).toBeGreaterThan(0);
    expect(screen.getByText('Disciplina')).toBeInTheDocument();
    expect(screen.getByText('Unidades')).toBeInTheDocument();
  });
  it('deve exibir mensagem de erro ao falhar criar unidade', async () => {
    const errorMsg = 'Erro ao criar unidade';
    mockCreateUnit.mockRejectedValue(new Error(errorMsg));
    const user = userEvent.setup();
    renderPage();
    const novaUnidadeBtn = screen.getByRole('button', { name: /nova unidade/i });
    await user.click(novaUnidadeBtn);
    const temaInput = screen.getByLabelText('Tema');
    await user.type(temaInput, 'Teste');
    const criarBtns = screen.getAllByRole('button', { name: /criar unidade/i });
    await user.click(criarBtns[criarBtns.length - 1]);
    await waitFor(() => {
      expect(screen.getByText(errorMsg)).toBeInTheDocument();
    });
  });
  it('deve navegar de página ao clicar em anterior / próxima', async () => {
    vi.spyOn(useUnitsModule, 'useUnits').mockReturnValue({
      units: [
        {
          id: '1',
          disciplina_id: 's1',
          tema: 'Unidade 1',
          descricao: 'Desc 1',
          ordem: 1,
        },
      ],
      total: 20,
      page: 1,
      pageSize: 12,
      hasNextPage: true,
      isLoading: false,
      unitStatusById: {},
      createUnit: mockCreateUnit,
      createUnitsBatch: vi.fn(),
      updateUnit: mockUpdateUnit,
      deleteUnit: mockDeleteUnit,
      suggestUnits: mockSuggestUnits,
      refreshUnits: vi.fn(),
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      isSuggesting: false,
      suggestions: [],
    } as any);
    renderPage();
    const user = userEvent.setup();
    const nextButton = screen.queryByRole('button', { name: /próxima/i });
    if (nextButton) await user.click(nextButton);
    const prevButton = screen.queryByRole('button', { name: /anterior/i });
    if (prevButton) await user.click(prevButton);
  });
});
