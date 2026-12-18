"use client";

import { useState, type ReactNode } from "react";
import {
  Button,
  Callout,
  ClaimTag,
  Dialog,
  Field,
  Input,
  Link,
  Rule,
  SegmentedControl,
  Skeleton,
  Slider,
  Tabs,
  Tag,
  Text,
  ToastView,
  claimDescriptions,
  useToast,
  type ButtonVariant,
} from "@/design-system/components";
import { Specimen, SpecimenSection, StateLabel, Usage } from "./SpecimenSection";

function StateRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-end gap-x-6 gap-y-6">{children}</div>;
}

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <StateLabel>{label}</StateLabel>
    </div>
  );
}

const buttonStates = ["default", "hover", "focus", "active", "disabled"] as const;
const buttonVariants: Array<{ variant: ButtonVariant; use: string; avoid: string }> = [
  {
    variant: "primary",
    use: "The one main action in a view: Start lesson, Submit, Export backup.",
    avoid: "More than one action per view; destructive actions without confirmation.",
  },
  {
    variant: "secondary",
    use: "Alternatives beside a primary action: Cancel, Import, Compare.",
    avoid: "The main action, which then loses its emphasis.",
  },
  {
    variant: "quiet",
    use: "Low-emphasis actions inside text or toolbars: Copy, Reset, Show details.",
    avoid: "Anything that must be noticed, or navigation to another page (use a link).",
  },
];

export function ComponentsSection() {
  const [slider, setSlider] = useState(16);
  const [align, setAlign] = useState<"left" | "centre" | "justified">("left");
  const [dialogOpen, setDialogOpen] = useState(false);
  const notify = useToast();

  return (
    <SpecimenSection
      id="components"
      intro="The parts every page is assembled from. Each is shown in all of its states. States marked hover, focus and active are forced for display; everything else here works."
    >
      <Specimen title="Button">
        {buttonVariants.map(({ variant, use, avoid }) => (
          <div key={variant} className="flex flex-col gap-4 border-t border-rule pt-6">
            <span className="text-base font-semibold text-ink">{variant[0]?.toUpperCase() + variant.slice(1)}</span>
            <StateRow>
              {buttonStates.map((state) => (
                <State key={state} label={state}>
                  <Button
                    variant={variant}
                    demoState={state === "default" || state === "disabled" ? undefined : state}
                    disabled={state === "disabled"}
                    tabIndex={state === "default" ? 0 : -1}
                  >
                    {variant === "primary" ? "Start lesson" : variant === "secondary" ? "Compare" : "Show details"}
                  </Button>
                </State>
              ))}
            </StateRow>
            <Usage use={use} avoid={avoid} />
          </div>
        ))}
      </Specimen>

      <Specimen title="Link">
        <StateRow>
          <State label="default">
            <Link href="/system#components">Read the lesson</Link>
          </State>
          <State label="hover">
            <Link href="/system#components" demoState="hover" tabIndex={-1}>
              Read the lesson
            </Link>
          </State>
          <State label="focus">
            <Link href="/system#components" demoState="focus" tabIndex={-1}>
              Read the lesson
            </Link>
          </State>
        </StateRow>
        <Usage
          use="Navigation to another page or place, including inside running text."
          avoid="Actions that change something; use a button."
        />
      </Specimen>

      <Specimen title="Field and input">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Field label="Lesson title" hint="Default">
            {(p) => <Input {...p} placeholder="e.g. Leading and line height" />}
          </Field>
          <Field label="Lesson title" hint="Hover">
            {(p) => <Input {...p} demoState="hover" tabIndex={-1} defaultValue="Leading and line height" />}
          </Field>
          <Field label="Lesson title" hint="Focus">
            {(p) => <Input {...p} demoState="focus" tabIndex={-1} defaultValue="Leading and line height" />}
          </Field>
          <Field label="Line length" error="Enter a whole number of characters, for example 66.">
            {(p) => <Input {...p} defaultValue="sixty" />}
          </Field>
          <Field label="Lesson title" hint="Disabled">
            {(p) => <Input {...p} disabled defaultValue="Not editable" />}
          </Field>
        </div>
        <Usage
          use="Short text entry with a visible label, a hint where useful, and errors that say how to fix them."
          avoid="Placeholder text as a label; it disappears as soon as you type."
        />
      </Specimen>

      <Specimen title="Slider">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Slider
            label="Font size"
            value={slider}
            min={8}
            max={72}
            unit=" px"
            valueText={`${slider} pixels`}
            onChange={setSlider}
            hint="Interactive: drag, or use arrow keys."
          />
          <Slider
            label="Font size"
            value={24}
            min={8}
            max={72}
            unit=" px"
            onChange={() => {}}
            demoState="focus"
            hint="Focus"
          />
          <Slider
            label="Font size"
            value={40}
            min={8}
            max={72}
            unit=" px"
            onChange={() => {}}
            disabled
            hint="Disabled"
          />
        </div>
        <Usage
          use="Continuous values in labs, always with the exact value shown in figures."
          avoid="Values that need precision beyond a step; offer an input beside it."
        />
      </Specimen>

      <Specimen title="Segmented control">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <SegmentedControl
            legend="Alignment"
            options={[
              { value: "left", label: "Flush left" },
              { value: "centre", label: "Centred" },
              { value: "justified", label: "Justified" },
            ]}
            value={align}
            onChange={setAlign}
          />
          <SegmentedControl
            legend="Alignment (disabled)"
            options={[
              { value: "left", label: "Flush left" },
              { value: "centre", label: "Centred" },
            ]}
            value="left"
            onChange={() => {}}
            disabled
          />
        </div>
        <Usage
          use="Two to four mutually exclusive options that are all worth seeing at once."
          avoid="Long lists, or options that don’t fit on one line on a phone."
        />
      </Specimen>

      <Specimen
        title="Tag"
        note="Tags never rely on colour alone: the wording, or for claims the shape of the mark, carries the meaning."
      >
        <StateRow>
          <Tag>Draft</Tag>
          <Tag tone="accent">M2</Tag>
          <Tag tone="positive">Approved</Tag>
          <Tag tone="caution">In review</Tag>
          <Tag tone="critical">Fail</Tag>
        </StateRow>
        <ul className="flex flex-col gap-3">
          {(["principle", "convention", "preference"] as const).map((type) => (
            <li key={type} className="flex flex-wrap items-center gap-4">
              <ClaimTag type={type} />
              <span className="text-sm text-ink-muted">{claimDescriptions[type]}</span>
            </li>
          ))}
        </ul>
      </Specimen>

      <Specimen title="Callout">
        <div className="flex flex-col gap-8">
          <Callout variant="claim" claim="principle">
            Elements placed close together are read as a group. Space is the first tool of organisation.
          </Callout>
          <Callout variant="claim" claim="convention">
            Body text is usually set at 45–75 characters per line. Shorter suits narrow columns; longer tires the eye.
          </Callout>
          <Callout variant="note">
            The same lesson may label one statement a principle and the next a preference. That is deliberate.
          </Callout>
          <Callout variant="caution" title="Common mistake">
            Tracking lowercase body text tighter to fit a line. It damages word shapes; rewrite or reflow instead.
          </Callout>
        </div>
        <Usage
          use="Statements that need their certainty labelled, side notes, and common mistakes."
          avoid="Decoration, or wrapping ordinary paragraphs to make them look important."
        />
      </Specimen>

      <Specimen title="Tabs">
        <Tabs
          label="Example lesson parts"
          tabs={[
            {
              id: "concept",
              label: "Concept",
              content: <Text measure>Leading is the vertical distance from one baseline to the next.</Text>,
            },
            {
              id: "example",
              label: "Example",
              content: <Text measure>17 px text on 28 px leading: a ratio of about 1.65.</Text>,
            },
            {
              id: "mistake",
              label: "Mistake",
              content: <Text measure>Using the same leading for headings and body text.</Text>,
            },
          ]}
        />
        <Usage
          use="Switching between views of the same subject. Arrow keys move between tabs."
          avoid="Steps that must be done in order, or content people need to compare side by side."
        />
      </Specimen>

      <Specimen title="Dialog">
        <div>
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Open example dialog
          </Button>
        </div>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Reset this lab?"
          description="Every value returns to the lesson’s starting preset. Your saved comparisons are kept."
          actions={
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setDialogOpen(false)}>Reset lab</Button>
            </>
          }
        />
        <Usage
          use="Confirming an action that discards or replaces something. Escape closes it; focus returns to where you were."
          avoid="Information that could sit on the page; anything that is not a decision."
        />
      </Specimen>

      <Specimen title="Toast">
        <div className="flex flex-col items-start gap-4">
          <ToastView message="Backup exported." tone="positive" />
          <ToastView message="The clipboard is not available here." tone="critical" />
          <Button variant="secondary" onClick={() => notify("This is a live toast. It disappears after five seconds.")}>
            Show a live toast
          </Button>
        </div>
        <Usage
          use="Brief confirmation that something happened. Announced to screen readers."
          avoid="Errors the person must act on; show those beside the cause."
        />
      </Specimen>

      <Specimen title="Skeleton">
        <div className="max-w-measure">
          <Skeleton lines={4} />
        </div>
        <Usage
          use="Content that is loading and will appear in the same place."
          avoid="Waits under half a second, where it only causes flicker."
        />
      </Specimen>

      <Specimen title="Rule">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Rule />
            <StateLabel>hairline · rule · separates items</StateLabel>
          </div>
          <div className="flex flex-col gap-2">
            <Rule weight="strong" />
            <StateLabel>strong · ink · opens a section</StateLabel>
          </div>
          <div className="flex flex-col gap-2">
            <Rule weight="accent" />
            <StateLabel>accent · 2 px · marks the current item only</StateLabel>
          </div>
        </div>
      </Specimen>
    </SpecimenSection>
  );
}
