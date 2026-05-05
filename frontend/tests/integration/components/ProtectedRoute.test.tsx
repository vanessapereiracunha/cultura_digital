import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ProtectedRoute from '@/presentation/components/guard/ProtectedRoute';
import { Profile } from '@/domain/enums/profile';
import type { ReactNode } from 'react';

const mockUseAuth = vi.fn();
vi.mock('@/presentation/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => {
      mockNavigate(to);
      return <div data-testid="navigate">{to}</div>;
    },
  };
});

function Wrapper({ children }: { children: ReactNode }) {
  return <BrowserRouter>{children}</BrowserRouter>;
}

describe('ProtectedRoute Component', () => {
  describe('US-AUTH01 - Critério: não deve conseguir acessar áreas protegidas diretamente por URL', () => {
    it('deve redirecionar para /login quando usuário não autenticado', () => {
       
      mockUseAuth.mockReturnValue({ user: null, isLoading: false });

       
      render(
        <Wrapper>
          <ProtectedRoute>
            <div>Conteúdo Protegido</div>
          </ProtectedRoute>
        </Wrapper>
      );

       
      expect(screen.getByTestId('navigate')).toHaveTextContent('/login');
      expect(screen.queryByText('Conteúdo Protegido')).not.toBeInTheDocument();
    });

    it('deve mostrar loading enquanto verifica autenticação', () => {
       
      mockUseAuth.mockReturnValue({ user: null, isLoading: true });

       
      render(
        <Wrapper>
          <ProtectedRoute>
            <div>Conteúdo Protegido</div>
          </ProtectedRoute>
        </Wrapper>
      );

       
      expect(screen.getByText('Carregando sessão...')).toBeInTheDocument();
      expect(screen.queryByText('Conteúdo Protegido')).not.toBeInTheDocument();
    });

    it('deve renderizar conteúdo quando usuário está autenticado', () => {
       
      mockUseAuth.mockReturnValue({
        user: {
          id: '123',
          name: 'Professor Teste',
          email: 'professor@teste.com',
          phone: null,
          address: null,
          profile: Profile.PROFESSOR,
          municipalityId: 'mun-123',
          active: true,
          mustChangePassword: false,
        },
        isLoading: false,
      });

       
      render(
        <Wrapper>
          <ProtectedRoute>
            <div>Conteúdo Protegido</div>
          </ProtectedRoute>
        </Wrapper>
      );

       
      expect(screen.getByText('Conteúdo Protegido')).toBeInTheDocument();
      expect(screen.queryByTestId('navigate')).not.toBeInTheDocument();
    });
  });

  describe('RNF-SEC03 - Critério: Proteger rotas por perfil (RBAC)', () => {
    it('deve redirecionar para home do perfil quando usuário não tem perfil permitido', () => {
       
      mockUseAuth.mockReturnValue({
        user: {
          id: '123',
          name: 'Professor Teste',
          email: 'professor@teste.com',
          phone: null,
          address: null,
          profile: Profile.PROFESSOR,
          municipalityId: 'mun-123',
          active: true,
          mustChangePassword: false,
        },
        isLoading: false,
      });

       
      render(
        <Wrapper>
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <div>ÃÁrea Administrativa</div>
          </ProtectedRoute>
        </Wrapper>
      );

       
      expect(screen.getByTestId('navigate')).toHaveTextContent('/forbidden');
      expect(screen.queryByText('ÃÁrea Administrativa')).not.toBeInTheDocument();
    });

    it('deve permitir acesso quando usuário tem perfil permitido', () => {
       
      mockUseAuth.mockReturnValue({
        user: {
          id: '999',
          name: 'Admin IPAAGS',
          email: 'admin@ipaags.com',
          profile: Profile.IPAAGS,
          municipalityId: 'ipaags',
          active: true,
          mustChangePassword: false,
        },
        isLoading: false,
      });

       
      render(
        <Wrapper>
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS]}>
            <div>ÃÁrea Administrativa</div>
          </ProtectedRoute>
        </Wrapper>
      );

       
      expect(screen.getByText('ÃÁrea Administrativa')).toBeInTheDocument();
      expect(screen.queryByTestId('navigate')).not.toBeInTheDocument();
    });

    it('deve permitir acesso com múltiplos perfis permitidos', () => {
       
      mockUseAuth.mockReturnValue({
        user: {
          id: '456',
          name: 'Gestor Teste',
          email: 'gestor@teste.com',
          profile: Profile.MANAGER,
          municipalityId: 'mun-456',
          active: true,
          mustChangePassword: false,
        },
        isLoading: false,
      });

       
      render(
        <Wrapper>
          <ProtectedRoute allowedProfiles={[Profile.IPAAGS, Profile.MANAGER]}>
            <div>Painel de Gestores</div>
          </ProtectedRoute>
        </Wrapper>
      );

       
      expect(screen.getByText('Painel de Gestores')).toBeInTheDocument();
      expect(screen.queryByTestId('navigate')).not.toBeInTheDocument();
    });

    it('deve permitir acesso sem restrição quando allowedProfiles não fornecido', () => {
       
      mockUseAuth.mockReturnValue({
        user: {
          id: '123',
          name: 'Professor Teste',
          email: 'professor@teste.com',
          phone: null,
          address: null,
          profile: Profile.PROFESSOR,
          municipalityId: 'mun-123',
          active: true,
          mustChangePassword: false,
        },
        isLoading: false,
      });

       
      render(
        <Wrapper>
          <ProtectedRoute>
            <div>Dashboard Público</div>
          </ProtectedRoute>
        </Wrapper>
      );

       
      expect(screen.getByText('Dashboard Público')).toBeInTheDocument();
      expect(screen.queryByTestId('navigate')).not.toBeInTheDocument();
    });
  });
});
