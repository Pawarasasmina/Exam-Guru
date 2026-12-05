import Home from "../pages/Home";
import { afterEach, describe, it, expect } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../locales/i18n";
import i18n from "../locales/i18n";
import { Language, About } from "../pages/Public";
afterEach(() => {
  cleanup();
  i18n.changeLanguage("en");
});
describe("public foundation", () => {
  it("provides examination discovery navigation without candidate authentication", () => {
    render(
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(
      screen.getByRole("link", { name: "Explore examinations" }),
    ).toHaveAttribute("href", "/examinations");
    expect(screen.queryByText("Register")).not.toBeInTheDocument();
  });
  it("switches to Sinhala and updates the document language", () => {
    render(<Language />);
    fireEvent.click(screen.getByRole("button"));
    expect(document.documentElement.lang).toBe("si");
    expect(screen.getByRole("button")).toHaveTextContent("English");
  });
  it("discloses platform independence", () => {
    render(<About />);
    expect(
      screen.getByText(/Not affiliated with any government/),
    ).toBeInTheDocument();
  });
});
