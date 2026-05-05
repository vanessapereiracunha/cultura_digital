import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormField from '@/presentation/components/forms/FormField';

describe('FormField Component', () => {
  it('deve renderizar campo com label', () => {
     
    render(
      <FormField
        id="email"
        label="Email"
        type="email"
        value=""
        onChange={() => {}}
      />
    );

     
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('deve exibir ícone quando fornecido', () => {
     
    render(
      <FormField
        id="email"
        label="Email"
        type="email"
        value=""
        onChange={() => {}}
        icon="mail"
      />
    );

     
    expect(screen.getByText('mail')).toBeInTheDocument();
  });

  it('deve chamar onChange quando valor mudar', async () => {
     
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <FormField
        id="email"
        label="Email"
        type="email"
        value=""
        onChange={handleChange}
      />
    );

     
    const input = screen.getByLabelText('Email');
    await user.type(input, 'test@teste.com');

     
    expect(handleChange).toHaveBeenCalled();
  });

  it('deve aplicar propriedade required', () => {
     
    render(
      <FormField
        id="email"
        label="Email"
        type="email"
        value=""
        onChange={() => {}}
        required
      />
    );

     
    const input = screen.getByLabelText('Email');
    expect(input).toBeRequired();
  });

  it('deve exibir placeholder quando fornecido', () => {
     
    render(
      <FormField
        id="email"
        label="Email"
        type="email"
        value=""
        onChange={() => {}}
        placeholder="seu@email.com"
      />
    );

     
    expect(screen.getByPlaceholderText('seu@email.com')).toBeInTheDocument();
  });

  it('deve atualizar valor controlado', async () => {
     
    const user = userEvent.setup();
    let value = '';
    const handleChange = (newValue: string) => {
      value = newValue;
    };

    const { rerender } = render(
      <FormField
        id="email"
        label="Email"
        type="email"
        value={value}
        onChange={handleChange}
      />
    );

     
    const input = screen.getByLabelText('Email');
    await user.type(input, 't');
    
    value = 't';
    rerender(
      <FormField
        id="email"
        label="Email"
        type="email"
        value={value}
        onChange={handleChange}
      />
    );

     
    expect(input).toHaveValue('t');
  });
});
