import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormModal from "@/presentation/components/common/FormModal";

describe("FormModal", () => {
  it("deve renderizar children e chamar submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <FormModal isOpen={true} onClose={vi.fn()} onSubmit={onSubmit} title="Form" submitLabel="Salvar">
        <div>Conteúdo</div>
      </FormModal>,
    );

    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalled();
  });

  it("deve renderizar erro e loading", () => {
    render(
      <FormModal
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        title="Form"
        isLoading={true}
        error="Erro"
      >
        <div>Conteúdo</div>
      </FormModal>,
    );

    expect(screen.getByText("Erro")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Carregando" })).toBeDisabled();
    expect(screen.getByText("Salvando...")).toBeInTheDocument();
  });
});
