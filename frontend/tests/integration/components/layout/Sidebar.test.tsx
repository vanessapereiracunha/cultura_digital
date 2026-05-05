import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Sidebar } from "@/presentation/components/layout/Sidebar";
import { AuthContext } from "@/presentation/contexts/AuthContext";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderWithAuth(ui: React.ReactNode, authValue: any = null) {
  return render(<AuthContext.Provider value={authValue}>{ui}</AuthContext.Provider>);
}

describe("Sidebar", () => {
  it("deve renderizar inicial do usuário", () => {
    renderWithAuth(<Sidebar />, {
      user: { name: "Carlos" },
      signOut: vi.fn(),
    });

    expect(screen.getByText("C")).toBeInTheDocument();
  });

  it("deve usar inicial padrão sem usuário", () => {
    renderWithAuth(<Sidebar />);
    expect(screen.getByText("P")).toBeInTheDocument();
  });

  it("deve chamar onClose ao clicar overlay quando aberto", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { container } = renderWithAuth(<Sidebar isOpen={true} onClose={onClose} />);
    const overlay = container.querySelector(".bg-black\\/50") as HTMLElement;
    await user.click(overlay);

    expect(onClose).toHaveBeenCalled();
  });

  it("deve navegar para disciplinas e configurações", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithAuth(<Sidebar activeItem="disciplinas" onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: /Disciplinas/i }));
    await user.click(screen.getByRole("button", { name: /Configurações/i }));

    expect(mockNavigate).toHaveBeenCalledWith("/subjects");
    expect(mockNavigate).toHaveBeenCalledWith("/settings");
    expect(onClose).toHaveBeenCalled();
  });

  it("deve fazer logout e navegar para login", async () => {
    const user = userEvent.setup();
    const signOut = vi.fn().mockResolvedValue(undefined);

    renderWithAuth(<Sidebar />, { user: { name: "A" }, signOut });

    await user.click(screen.getByRole("button", { name: /Sair/i }));

    expect(signOut).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("deve tratar erro no logout", async () => {
    const user = userEvent.setup();
    const signOut = vi.fn().mockRejectedValue(new Error("falhou"));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    renderWithAuth(<Sidebar />, { user: { name: "A" }, signOut });
    await user.click(screen.getByRole("button", { name: /Sair/i }));

    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("deve navegar mesmo sem signOut no contexto", async () => {
    const user = userEvent.setup();
    renderWithAuth(<Sidebar />, { user: { name: "A" } });

    await user.click(screen.getByRole("button", { name: /Sair/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("deve marcar configurações como item ativo", () => {
    const { container } = renderWithAuth(<Sidebar activeItem="configuracoes" />);
    expect(container.querySelector('.bg-primary\\/20')).toBeInTheDocument();
  });
});
