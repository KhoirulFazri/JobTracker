export function BrandMark({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const boxClass =
    size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-[10px]";
  const svgClass = size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden bg-gradient-to-br from-neutral-800 via-neutral-950 to-black text-white dark:from-white dark:via-neutral-100 dark:to-neutral-300 dark:text-neutral-950 border border-white/15 dark:border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_-2px_rgba(0,0,0,0.35)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_10px_-2px_rgba(0,0,0,0.5)] ${boxClass} ${className}`}
      aria-hidden="true"
    >
      {/* Subtle diagonal glass reflection */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.14] to-transparent dark:from-white/60" />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative ${svgClass}`}
      >
        <circle
          cx="7.6"
          cy="11"
          r="1.45"
          fill="currentColor"
          fillOpacity="0.42"
        />
        <path
          d="M6.75 7.25H17.25"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
        />
        <path
          d="M13.35 7.25V14.35A3.15 3.15 0 0 1 7.05 14.35"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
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
