export function BrandMark({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const boxClass =
    size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-[9px]";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden backdrop-blur-md bg-white/75 text-neutral-950 border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_-3px_rgba(0,0,0,0.14)] dark:bg-white/[0.08] dark:text-white dark:border-white/20 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_0_0_1px_rgba(0,0,0,0.5),0_6px_16px_-4px_rgba(0,0,0,0.75)] ${boxClass} ${className}`}
      aria-hidden="true"
    >
      {/* Top diagonal glass sheen */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent dark:from-white/[0.14]" />
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-full w-full"
      >
        {/* Frosted glass lens tint */}
        <circle
          cx="14"
          cy="14"
          r="8.1"
          fill="currentColor"
          fillOpacity="0.06"
        />
        {/* Subtle optical glass glint inside lens */}
        <path
          d="M9.6 10.2A5.8 5.8 0 0 1 16.2 8.4"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Magnifying glass ring */}
        <circle
          cx="14"
          cy="14"
          r="8.2"
          stroke="currentColor"
          strokeWidth="3.2"
        />
        {/* Minimalist briefcase inside lens */}
        <path
          d="M12.2 12.3V10.85C12.2 10.27 12.67 9.8 13.25 9.8H14.75C15.33 9.8 15.8 10.27 15.8 10.85V12.3"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <rect
          x="9.7"
          y="12.1"
          width="8.6"
          height="6"
          rx="1.4"
          fill="currentColor"
        />
        {/* Two-tone frosted monochrome handle */}
        <path
          d="M19.8 19.8L26.1 26.1"
          stroke="currentColor"
          strokeOpacity="0.46"
          strokeWidth="3.7"
          strokeLinecap="round"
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
        className={`tracking-tight ${
          size === "sm" ? "text-sm" : "text-base"
        }`}
      >
        <strong className="font-bold text-neutral-950 dark:text-white">
          Job
        </strong>
        <span className="font-normal text-neutral-500 dark:text-neutral-400">
          Tracker
        </span>
      </span>
    </span>
  );
}
