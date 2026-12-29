import { Briefcase } from "lucide-react";

export function BrandMark({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const boxClass = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div
      className={`rounded-lg bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shrink-0 ${boxClass} ${className}`}
      aria-hidden="true"
    >
      <Briefcase className={iconClass} />
    </div>
  );
}

export function BrandLogo({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={size} />
      <span
        className={`font-semibold tracking-tight ${
          size === "sm" ? "text-sm" : "text-base"
        }`}
      >
        JobTracker
      </span>
    </span>
  );
}
