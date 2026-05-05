import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UnitCard } from "@/presentation/pages/professor/units/components/UnitCard";

describe("UnitCard", () => {
  const unitBase = {
    id: "u1",
    tema: "Frações",
    descricao: "Descrição",
    atualizado_em: "2026-01-01T00:00:00.000Z",
  };

  it("deve renderizar dados e chamar ações", async () => {
    const user = userEvent.setup();
    const onView = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <UnitCard
        unit={{ ...unitBase, gerado_ia: true }}
        status="concluida"
        onViewMaterials={onView}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByText("IA")).toBeInTheDocument();
    expect(screen.getByText("Frações")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "MATERIAIS" }));
    await user.click(screen.getByRole("button", { name: "EDITAR" }));
    await user.click(screen.getByRole("button", { name: "EXCLUIR" }));

    expect(onView).toHaveBeenCalled();
    expect(onEdit).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalled();
  });

  it("deve renderizar sem descrição e sem data", () => {
    render(
      <UnitCard
        unit={{ id: "u2", tema: "Sem data" }}
        onViewMaterials={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        isDeleting={true}
      />,
    );

    expect(screen.getAllByText("Sem data").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "EXCLUIR" })).toBeDisabled();
  });
});
