import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The country lookup is cached per page load, so each test gets a fresh module
beforeEach(() => vi.resetModules());

async function renderAbout() {
  const { default: SectionAbout } = await import("./SectionAbout");
  return render(<SectionAbout />);
}

const geoAnswers = (country: string | null) =>
  vi.mocked(fetch).mockResolvedValue(Response.json({ country }));

describe("SectionAbout contact boxes", () => {
  it("shows the Relocation box when the country is unknown", async () => {
    await renderAbout();
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.getByText("Relocation")).toBeInTheDocument();
  });

  it("shows it to visitors outside Brazil", async () => {
    geoAnswers("FI");
    await renderAbout();
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.getByText("Relocation")).toBeInTheDocument();
  });

  it("hides it for visitors in Brazil", async () => {
    geoAnswers("BR");
    await renderAbout();
    await waitFor(() =>
      expect(screen.queryByText("Relocation")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Availability")).toBeInTheDocument();
  });

  it("hides it straight away when this visit already knows the country", async () => {
    sessionStorage.setItem("visitor-country", "BR");
    await renderAbout();
    expect(screen.queryByText("Relocation")).not.toBeInTheDocument();
  });
});
