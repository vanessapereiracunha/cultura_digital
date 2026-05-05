import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CreditsConsumptionCard } from '@/presentation/pages/professor/subjects/components/CreditsConsumptionCard';
import * as useMonthlyLimitModule from '@/presentation/pages/professor/subjects/hooks/useMonthlyLimit';
import * as useAuthModule from '@/presentation/hooks/useAuth';
import { Profile } from '@/domain/enums/profile';

const defaultMonthlyLimit = {
  baseLimit: 10,
  assignedDisciplinesCount: 2,
};

describe('CreditsConsumptionCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(useAuthModule, 'useAuth').mockReturnValue({
      user: {
        id: 'user-123',
        name: 'Test User',
        email: 'test@example.com',
        profile: Profile.PROFESSOR,
      },
      isLoading: false,
    } as any);
  });

  it('renders correctly with usage data', () => {
    vi.spyOn(useMonthlyLimitModule, 'useMonthlyLimit').mockReturnValue({
      limit: 100,
      used: 25,
      percentage: 25,
      ...defaultMonthlyLimit,
      details: {
        unidade: 3,
        plano: 2,
        atividade: 1,
        slide: 5
      },
      typeLimits: {
        unidade: 10,
        plano: 10,
        atividade: 10,
        slide: 10
      },
      isLoading: false,
      setGlobalLimit: vi.fn(),
      isSettingGlobal: false,
    });

    render(<CreditsConsumptionCard />);

    expect(screen.getByText('Créditos disponíveis')).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.getByText('/ 100')).toBeInTheDocument();

    expect(screen.getByText('Créditos consumidos em')).toBeInTheDocument();

    expect(screen.getByText('Unidades IA')).toBeInTheDocument();
    expect(screen.getByText('Planos de Aula')).toBeInTheDocument();
    expect(screen.getByText('Atividades')).toBeInTheDocument();
    expect(screen.getByText('Slides')).toBeInTheDocument();

    expect(screen.queryByText(/Renova em:/)).not.toBeInTheDocument();
  });

  it('shows loading state', () => {
    vi.spyOn(useMonthlyLimitModule, 'useMonthlyLimit').mockReturnValue({
      limit: 0,
      used: 0,
      percentage: 0,
      ...defaultMonthlyLimit,
      details: { unidade: 0, plano: 0, atividade: 0, slide: 0 },
      typeLimits: undefined,
      isLoading: true,
      setGlobalLimit: vi.fn(),
      isSettingGlobal: false,
    });

    render(<CreditsConsumptionCard />);

    expect(screen.getByText('Carregando créditos...')).toBeInTheDocument();
  });

  it('deve exibir alerta de inconsistência de limite', () => {
    vi.spyOn(useMonthlyLimitModule, 'useMonthlyLimit').mockReturnValue({
      limit: 0,
      used: 0,
      percentage: 0,
      baseLimit: 10,
      assignedDisciplinesCount: 2,
      details: { unidade: 0, plano: 0, atividade: 0, slide: 0 },
      typeLimits: undefined,
      isLoading: false,
      setGlobalLimit: vi.fn(),
      isSettingGlobal: false,
    });

    render(<CreditsConsumptionCard />);
    expect(screen.getByText('Não foi possível carregar seu limite de créditos.')).toBeInTheDocument();
  });

  it('deve aplicar cor crítica quando percentage >= 90', () => {
    vi.spyOn(useMonthlyLimitModule, 'useMonthlyLimit').mockReturnValue({
      limit: 100,
      used: 95,
      percentage: 95,
      ...defaultMonthlyLimit,
      details: { unidade: 1, plano: 1, atividade: 1, slide: 1 },
      typeLimits: undefined,
      isLoading: false,
      setGlobalLimit: vi.fn(),
      isSettingGlobal: false,
    });

    const { container } = render(<CreditsConsumptionCard />);
    expect(container.querySelector('.text-red-600')).toBeInTheDocument();
  });

  it('deve aplicar cor de alerta quando percentage >= 70 e < 90', () => {
    vi.spyOn(useMonthlyLimitModule, 'useMonthlyLimit').mockReturnValue({
      limit: 100,
      used: 75,
      percentage: 75,
      ...defaultMonthlyLimit,
      details: { unidade: 1, plano: 1, atividade: 1, slide: 1 },
      typeLimits: { unidade: 10, plano: 10, atividade: 10, slide: 10 },
      isLoading: false,
      setGlobalLimit: vi.fn(),
      isSettingGlobal: false,
    });

    const { container } = render(<CreditsConsumptionCard />);
    expect(container.querySelector('.text-amber-600')).toBeInTheDocument();
    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getByText('/ 100')).toBeInTheDocument();
  });
});
