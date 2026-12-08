import Home from "../pages/Home";
import { afterEach, describe, it, expect } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../locales/i18n";
import i18n from "../locales/i18n";
import { Brand, Language, About } from "../pages/Public";
import ExamCover from "../components/public/ExamCover";
afterEach(() => {
  cleanup();
  i18n.changeLanguage("en");
});
describe("public foundation", () => {
  it("switches cover artwork with the interface language and preserves shared fallbacks", () => {
    const images = {
      en: "https://example.com/en.png",
      si: "https://example.com/si.png",
    };
    const { rerender } = render(
      <ExamCover
        title="Practice"
        image="https://example.com/shared.png"
        images={images}
      />,
    );
    expect(screen.getByAltText("Practice")).toHaveAttribute("src", images.en);
    render(<Language />);
    fireEvent.click(screen.getByRole("button", { name: "Switch language" }));
    expect(screen.getByAltText("Practice")).toHaveAttribute("src", images.si);
    rerender(
      <ExamCover
        title="Practice"
        image="https://example.com/shared.png"
        images={{ en: images.en }}
      />,
    );
    expect(screen.getByAltText("Practice")).toHaveAttribute(
      "src",
      "https://example.com/shared.png",
    );
    rerender(<ExamCover title="Practice" images={{ en: images.en }} />);
    expect(screen.getByAltText("Practice")).toHaveAttribute("src", images.en);
  });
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
  it("uses the uploaded brand logo and matching examination photos", () => {
    render(
      <MemoryRouter>
        <Brand />
        <ExamCover
          title="Banking Examinations"
          image="https://example.com/duplicate-cover.jpg"
        />
        <ExamCover title="Government Competitive Examinations" />
        <ExamCover title="Sri Lanka Administrative Service (SLAS) Examination" />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("link", { name: "Exam Guru home" }).querySelector("img"),
    ).toHaveAttribute("src", "/examguru%20logo.jpeg");
    expect(screen.getByAltText("Banking Examinations")).toHaveAttribute(
      "src",
      "https://example.com/duplicate-cover.jpg",
    );
    expect(
      screen.getByAltText("Government Competitive Examinations"),
    ).toHaveAttribute("src", "/goverment%20exam.jpeg");
    expect(
      screen.getByAltText(
        "Sri Lanka Administrative Service (SLAS) Examination",
      ),
    ).toHaveAttribute("src", "/slas%20exam.jpeg");
  });
});
