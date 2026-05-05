import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UnitSuggestionsModal } from "@/presentation/pages/professor/units/components/UnitSuggestionsModal";

describe("UnitSuggestionsModal", () => {
  it("deve renderizar vazio quando sem sugestões", () => {
    render(
      <UnitSuggestionsModal
        isOpen={true}
        onClose={vi.fn()}
        onImport={vi.fn()}
        suggestions={[]}
        selectedSuggestions={new Set()}
        onToggleSuggestion={vi.fn()}
      />,
    );

    expect(screen.getByText("Nenhuma sugestão disponível no momento.")).toBeInTheDocument();
  });

  it("deve alternar seleção e importar", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const onImport = vi.fn();

    render(
      <UnitSuggestionsModal
        isOpen={true}
        onClose={vi.fn()}
        onImport={onImport}
        suggestions={[{ id: "s1", tema: "Tema 1", descricao: "Desc" }]}
        selectedSuggestions={new Set(["s1"])}
        onToggleSuggestion={onToggle}
      />,
    );

    expect(screen.getByText("Tema 1")).toBeInTheDocument();
    expect(screen.getByText("Desc")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox"));
    expect(onToggle).toHaveBeenCalledWith("s1");

    await user.click(screen.getByRole("button", { name: /Importar 1 unidade/i }));
    expect(onImport).toHaveBeenCalled();
  });

  it("deve desabilitar botão durante importação", () => {
    render(
      <UnitSuggestionsModal
        isOpen={true}
        onClose={vi.fn()}
        onImport={vi.fn()}
        suggestions={[{ id: "s1", tema: "Tema 1" }]}
        selectedSuggestions={new Set(["s1"])}
        onToggleSuggestion={vi.fn()}
        isImporting={true}
      />,
    );

    expect(screen.getByRole("button", { name: "Importando..." })).toBeDisabled();
  });

  it("deve parar propagação no clique do checkbox", () => {
    const onToggle = vi.fn();
    render(
      <UnitSuggestionsModal
        isOpen={true}
        onClose={vi.fn()}
        onImport={vi.fn()}
        suggestions={[{ id: "s1", tema: "Tema 1" }]}
        selectedSuggestions={new Set()}
        onToggleSuggestion={onToggle}
      />,
    );

    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(onToggle).toHaveBeenCalledWith("s1");
  });

  it("deve alternar seleção ao clicar no card da sugestão", () => {
    const onToggle = vi.fn();

    render(
      <UnitSuggestionsModal
        isOpen={true}
        onClose={vi.fn()}
        onImport={vi.fn()}
        suggestions={[{ id: "s1", tema: "Tema 1", descricao: "Desc" }]}
        selectedSuggestions={new Set()}
        onToggleSuggestion={onToggle}
      />,
    );

    fireEvent.click(screen.getByText("Tema 1"));
    expect(onToggle).toHaveBeenCalledWith("s1");
  });
});
