import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PrimaryButton from '@/presentation/components/forms/PrimaryButton';

describe('PrimaryButton Component', () => {
  it('deve renderizar texto do botão', () => {
     
    render(<PrimaryButton>Entrar</PrimaryButton>);

     
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('deve chamar onClick quando clicado', async () => {
     
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<PrimaryButton onClick={handleClick}>Clique Aqui</PrimaryButton>);

     
    await user.click(screen.getByRole('button'));

     
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('deve estar desabilitado quando disabled=true', () => {
     
    render(<PrimaryButton disabled>Botão Desabilitado</PrimaryButton>);

     
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('não deve chamar onClick quando desabilitado', async () => {
     
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <PrimaryButton onClick={handleClick} disabled>
        Desabilitado
      </PrimaryButton>
    );

     
    await user.click(screen.getByRole('button'));

     
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('deve aceitar type submit', () => {
     
    render(<PrimaryButton type="submit">Submit</PrimaryButton>);

     
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('deve aceitar type button', () => {
     
    render(<PrimaryButton type="button">Button</PrimaryButton>);

     
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('deve aplicar classes de estilo secundárias', () => {
     
    const { container } = render(<PrimaryButton>Styled</PrimaryButton>);

     
    const button = container.querySelector('.bg-deep-blue');
    expect(button).toBeInTheDocument();
  });
});
