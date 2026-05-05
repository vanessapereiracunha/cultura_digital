import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmModal from "@/presentation/components/common/ConfirmModal";

describe("ConfirmModal", () => {
  it("deve renderizar e confirmar", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <ConfirmModal
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={onConfirm}
        title="Excluir"
        message="Confirma?"
        confirmLabel="Excluir"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    expect(onConfirm).toHaveBeenCalled();
  });

  it("deve renderizar erro e estado loading", () => {
    render(
      <ConfirmModal
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Aviso"
        message="Texto"
        isLoading={true}
        error="Falha"
      />,
    );

    expect(screen.getByText("Falha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Processando..." })).toBeDisabled();
  });

  it("deve renderizar variantes warning e info", () => {
    const { rerender, container } = render(
      <ConfirmModal
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="W"
        message="W"
        variant="warning"
      />,
    );

    expect(container.querySelector(".bg-amber-600")).toBeInTheDocument();

    rerender(
      <ConfirmModal
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="I"
        message="I"
        variant="info"
      />,
    );

    expect(container.querySelector(".bg-blue-600")).toBeInTheDocument();
  });
});
