import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SelfCheck } from "@/features/lesson/SelfCheck";
import { bindLessonComponents } from "@/features/lesson/bound";
import { readLesson } from "@/features/curriculum/content";
import { fixtures } from "@content/fixtures/registry";

const lesson = readLesson(fixtures, fixtures.lessons[0]!);
const bound = bindLessonComponents({
  meta: lesson.meta,
  quiz: lesson.quiz,
  figures: fixtures.lessons[0]!.figures,
  terms: lesson.terms,
  labs: lesson.labs,
  termLinks: true,
});

describe("SelfCheck (decision D4: reveal on request, nothing scored or stored)", () => {
  const questions = [
    {
      id: "q",
      prompt: "How many sections?",
      explanation: "Nine, always in order.",
      claim: "convention" as const,
      options: [
        { id: "a", label: "Seven", correct: false },
        { id: "b", label: "Nine", correct: true },
      ],
    },
  ];

  it("hides the answer until asked, then shows answer, explanation and claim", async () => {
    const user = userEvent.setup();
    render(<SelfCheck questions={questions} />);
    const button = screen.getByRole("button", { name: "Show answer" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByText("Nine, always in order.").closest("[hidden]")).not.toBeNull();
    await user.click(button);
    expect(screen.getByText("Nine, always in order.").closest("[hidden]")).toBeNull();
    expect(screen.getByText("Convention")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hide answer" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("compares your choice without scoring it", async () => {
    const user = userEvent.setup();
    render(<SelfCheck questions={questions} />);
    await user.click(screen.getByLabelText("Seven"));
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(screen.getByText("Not quite.")).toBeTruthy();
    // No score, percentage or tally anywhere.
    expect(document.body.textContent).not.toMatch(/Score|\d+ ?%|\d+ (of|\/) \d+ correct/);
  });

  it("states plainly that nothing is saved", () => {
    render(<SelfCheck questions={questions} />);
    expect(screen.getByText(/Nothing here is scored or saved/)).toBeTruthy();
  });
});

describe("lesson-bound components", () => {
  it("Term links to Reference and describes itself with the short definition", () => {
    render(<bound.Term id="claim-type">claim type</bound.Term>);
    const link = screen.getByRole("link", { name: "claim type" });
    expect(link.getAttribute("href")).toBe("/reference/claim-type");
    const tip = document.getElementById(link.getAttribute("aria-describedby")!);
    expect(tip?.textContent).toMatch(/how certain a design statement is/);
  });

  it("Compare labels each side in words, not colour alone", () => {
    render(
      <bound.Compare weaker="hierarchy-boxes" stronger="hierarchy-type">
        <p>Why.</p>
      </bound.Compare>,
    );
    expect(screen.getByText("Weaker")).toBeTruthy();
    expect(screen.getByText("Stronger")).toBeTruthy();
  });

  it("LabSlot names the lab and when it arrives", () => {
    render(<bound.LabSlot lab="measure-rag-lab" preset="fixture-demo" />);
    expect(screen.getByText("Measure and Rag Lab")).toBeTruthy();
    expect(screen.getByText("Arrives in M4")).toBeTruthy();
  });

  it("Assessment renders every quiz question in its own section", () => {
    render(<bound.Assessment />);
    expect(screen.getByRole("heading", { level: 2, name: "Check your understanding" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Show answer" })).toHaveLength(lesson.quiz.questions.length);
  });
});
