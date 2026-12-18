import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { ClaimTag, Field, Input, SegmentedControl, Slider, Tabs } from "@/design-system/components";

describe("Field", () => {
  it("connects label, hint and error to the control", () => {
    render(
      <Field label="Line length" hint="In characters" error="Enter a number">
        {(p) => <Input {...p} />}
      </Field>,
    );
    const input = screen.getByLabelText("Line length");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const described = input
      .getAttribute("aria-describedby")!
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described.join(" ")).toMatch(/In characters/);
    expect(described.join(" ")).toMatch(/Enter a number/);
  });
});

describe("Tabs", () => {
  it("follows the WAI-ARIA keyboard pattern", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        label="Parts"
        tabs={[
          { id: "a", label: "Concept", content: "A" },
          { id: "b", label: "Example", content: "B" },
          { id: "c", label: "Mistake", content: "C" },
        ]}
      />,
    );
    const [first, , third] = screen.getAllByRole("tab");
    expect(first!.getAttribute("aria-selected")).toBe("true");
    first!.focus();
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(third);
    expect(third!.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("C");
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(first);
  });
});

describe("SegmentedControl", () => {
  function Demo() {
    const [v, setV] = useState<"a" | "b">("a");
    return (
      <SegmentedControl
        legend="Alignment"
        value={v}
        onChange={setV}
        options={[
          { value: "a", label: "Left" },
          { value: "b", label: "Justified" },
        ]}
      />
    );
  }
  it("is a labelled radio group operable by keyboard", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    expect(screen.getByRole("group", { name: "Alignment" })).toBeTruthy();
    await user.click(screen.getByLabelText("Justified"));
    expect((screen.getByLabelText("Justified") as HTMLInputElement).checked).toBe(true);
  });
});

describe("Slider", () => {
  it("exposes its value with units to assistive technology", () => {
    render(<Slider label="Size" value={16} min={8} max={72} unit=" px" valueText="16 pixels" onChange={() => {}} />);
    const slider = screen.getByRole("slider", { name: "Size" });
    expect(slider.getAttribute("aria-valuetext")).toBe("16 pixels");
  });
});

describe("ClaimTag", () => {
  it("names the claim type in text, not by colour alone", () => {
    render(<ClaimTag type="convention" />);
    expect(screen.getByText("Convention")).toBeTruthy();
  });
});

describe("routeOf (header route detection)", async () => {
  const { routeOf } = await import("@/features/shell/Header");
  it.each([
    ["/", "/"],
    ["/labs", "/labs"],
    ["/system", "/system"],
    ["/some/folder/labs.html", "/labs"],
    ["/some/folder/index.html", "/"],
    ["/some/folder/system--lesson.html", "/system/lesson"],
  ])("%s → %s", (input, expected) => {
    expect(routeOf(input)).toBe(expected);
  });
});
