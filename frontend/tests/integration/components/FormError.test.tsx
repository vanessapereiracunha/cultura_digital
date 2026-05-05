import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import FormError from '@/presentation/components/forms/FormError';

describe('FormError Component', () => {
  it('não deve renderizar quando message estiver vazia', () => {
     
    const { container } = render(<FormError message="" />);

     
    expect(container.firstChild).toBeNull();
  });

  it('não deve renderizar quando message for undefined', () => {
     
    const { container } = render(<FormError />);

     
    expect(container.firstChild).toBeNull();
  });

  it('deve renderizar mensagem de erro quando fornecida', () => {
     
    render(<FormError message="Erro de validação" />);

     
    expect(screen.getByText('Erro de validação')).toBeInTheDocument();
  });

  it('deve ter classes de estilo de erro', () => {
     
    const { container } = render(<FormError message="Erro de teste" />);

     
    const errorDiv = container.querySelector('.bg-red-50');
    expect(errorDiv).toBeInTheDocument();
  });

  it('não deve renderizar inline quando o erro for indisponibilidade de serviço', () => {
    const { container } = render(
      <FormError message="Tente novamente em alguns minutos." />,
    );

    expect(container.firstChild).toBeNull();
  });
});
