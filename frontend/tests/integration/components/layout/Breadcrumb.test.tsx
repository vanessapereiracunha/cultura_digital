import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Breadcrumb } from "@/presentation/pages/professor/components/Breadcrumb";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("Breadcrumb", () => {
  it("deve navegar ao clicar em item com path", async () => {
    const user = userEvent.setup();
    render(
      <Breadcrumb
        items={[
          { label: "Disciplinas", path: "/subjects" },
          { label: "Unidades", isActive: true },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Disciplinas" }));

    expect(mockNavigate).toHaveBeenCalledWith("/subjects");
    expect(screen.getByText("chevron_right")).toBeInTheDocument();
  });

  it("deve renderizar item sem path como texto", () => {
    render(<Breadcrumb items={[{ label: "Atual" }]} />);
    expect(screen.getByText("Atual")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Atual" })).not.toBeInTheDocument();
  });
});
