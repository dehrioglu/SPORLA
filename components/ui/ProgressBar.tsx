import { cn } from "@/utils/classNames";

type ProgressBarProps = {
  value: number;
  label?: string;
  className?: string;
};

export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("progress-wrap", className)} aria-label={label}>
      <span style={{ width: `${safeValue}%` }} />
    </div>
  );
}
