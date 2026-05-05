import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from '@/presentation/components/overlay/Modal';

describe('Modal Component', () => {
  const mockOnClose = vi.fn();

  it('deve renderizar quando isOpen é true', () => {
     
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste Modal">
        <p>Conteúdo do modal</p>
      </Modal>
    );

     
    expect(screen.getByText('Teste Modal')).toBeInTheDocument();
    expect(screen.getByText('Conteúdo do modal')).toBeInTheDocument();
  });

  it('não deve renderizar quando isOpen é false', () => {
     
    render(
      <Modal isOpen={false} onClose={mockOnClose} title="Teste Modal">
        <p>Conteúdo do modal</p>
      </Modal>
    );

     
    expect(screen.queryByText('Teste Modal')).not.toBeInTheDocument();
    expect(screen.queryByText('Conteúdo do modal')).not.toBeInTheDocument();
  });

  it('deve exibir título fornecido', () => {
     
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Título Customizado">
        <div>Teste</div>
      </Modal>
    );

     
    expect(screen.getByText('Título Customizado')).toBeInTheDocument();
  });

  it('deve chamar onClose quando clicar no botão fechar', async () => {
     
    const user = userEvent.setup();

     
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste">
        <div>Conteúdo</div>
      </Modal>
    );

    const closeButton = screen.getByRole('button');
    await user.click(closeButton);

     
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('deve chamar onClose ao pressionar Escape', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste">
        <div>Conteúdo</div>
      </Modal>
    );

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('deve chamar onClose ao clicar no backdrop', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste">
        <div>Conteúdo</div>
      </Modal>
    );

    const backdrop = container.querySelector('.bg-black\\/50') as HTMLElement;
    await user.click(backdrop);
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('deve renderizar children corretamente', () => {
     
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste">
        <div data-testid="custom-content">
          <h2>Subtítulo</h2>
          <p>Parágrafo 1</p>
          <p>Parágrafo 2</p>
        </div>
      </Modal>
    );

     
    expect(screen.getByTestId('custom-content')).toBeInTheDocument();
    expect(screen.getByText('Subtítulo')).toBeInTheDocument();
    expect(screen.getByText('Parágrafo 1')).toBeInTheDocument();
    expect(screen.getByText('Parágrafo 2')).toBeInTheDocument();
  });

  it('deve aplicar tamanho médio por padrão', () => {
     
    const { container } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste">
        <div>Conteúdo</div>
      </Modal>
    );

     
    const modalContent = container.querySelector('.max-w-2xl');
    expect(modalContent).toBeInTheDocument();
  });

  it('deve aplicar tamanho pequeno quando size="sm"', () => {
     
    const { container } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste" size="sm">
        <div>Conteúdo</div>
      </Modal>
    );

     
    const modalContent = container.querySelector('.max-w-md');
    expect(modalContent).toBeInTheDocument();
  });

  it('deve aplicar tamanho grande quando size="lg"', () => {
     
    const { container } = render(
      <Modal isOpen={true} onClose={mockOnClose} title="Teste" size="lg">
        <div>Conteúdo</div>
      </Modal>
    );

     
    const modalContent = container.querySelector('.max-w-4xl');
    expect(modalContent).toBeInTheDocument();
  });
});
