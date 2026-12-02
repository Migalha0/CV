import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import Dropdown from "./Dropdown";

function Picker() {
  const [value, setValue] = useState<"en" | "pt">("en");
  return (
    <Dropdown
      label="Language"
      value={value}
      onChange={setValue}
      options={[
        { value: "en", label: "English" },
        { value: "pt", label: "Português" },
      ]}
    />
  );
}

describe("Dropdown", () => {
  it("opens on click and marks the current option selected", async () => {
    render(<Picker />);
    const trigger = screen.getByRole("combobox", { name: "Language" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("option", { name: "English" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("picks an option with the arrow keys and Enter", async () => {
    render(<Picker />);
    screen.getByRole("combobox").focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");

    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("Português");
  });

  it("closes on Escape without changing the value", async () => {
    render(<Picker />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.keyboard("{ArrowDown}{Escape}");

    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("English");
  });

  it("picks an option on click", async () => {
    render(<Picker />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Português" }));
    expect(screen.getByRole("combobox")).toHaveTextContent("Português");
  });
});
