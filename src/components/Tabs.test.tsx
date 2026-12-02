import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Tabs from "./Tabs";

// The test setup reports reduced motion, so panels swap without the wave
const tabs = [
  { id: "one", label: "One", content: <p>First panel</p> },
  { id: "two", label: "Two", content: <p>Second panel</p> },
  { id: "three", label: "Three", content: <p>Third panel</p> },
];

describe("Tabs", () => {
  it("shows the first tab, or the one named in the URL hash", () => {
    render(<Tabs tabs={tabs} label="Sections" />);
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("First panel");
  });

  it("opens the tab named in the hash", () => {
    window.location.hash = "#three";
    render(<Tabs tabs={tabs} label="Sections" />);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Third panel");
  });

  it("switches on click and records the tab in the hash", async () => {
    render(<Tabs tabs={tabs} label="Sections" />);
    await userEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Second panel");
    expect(window.location.hash).toBe("#two");
  });

  it("moves between tabs with the arrow keys, Home and End", async () => {
    render(<Tabs tabs={tabs} label="Sections" />);
    screen.getByRole("tab", { name: "One" }).focus();

    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Three" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Third panel");

    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await userEvent.keyboard("{End}{ArrowRight}");
    expect(screen.getByRole("tab", { name: "One" })).toHaveFocus();
  });

  it("keeps only the selected tab in the tab order", () => {
    render(<Tabs tabs={tabs} label="Sections" />);
    const [one, two] = screen.getAllByRole("tab");
    expect(one).toHaveAttribute("tabindex", "0");
    expect(two).toHaveAttribute("tabindex", "-1");
  });
});
