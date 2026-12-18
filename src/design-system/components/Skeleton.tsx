import { cx } from "@/lib/utils/cx";

/** Placeholder shown while content loads. Pulses gently; still under reduced motion. */
export function Skeleton({
  lines = 3,
  label = "Loading",
  className,
}: {
  lines?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div role="status" className={cx("flex flex-col gap-3", className)}>
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cx("block h-4 animate-pulse rounded-sm bg-rule", i === lines - 1 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}
