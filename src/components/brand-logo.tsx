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
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden backdrop-blur-md bg-white/75 text-neutral-950 border border-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_-3px_rgba(0,0,0,0.14)] dark:bg-white/[0.08] dark:text-white dark:border-white/20 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.26),0_0_0_1px_rgba(0,0,0,0.5),0_6px_16px_-4px_rgba(0,0,0,0.75)] ${boxClass} ${className}`}
      aria-hidden="true"
    >
      {/* Top glass reflection sheen */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/70 to-transparent dark:from-white/[0.14]" />
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-full w-full"
      >
        {/* Bottom progress layer (deepest translucent glass) */}
        <path
          d="M6.3 20.5L16 26.2L25.7 20.5"
          stroke="currentColor"
          strokeOpacity="0.26"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Middle progress layer (mid translucent glass) */}
        <path
          d="M6.3 15.7L16 21.4L25.7 15.7"
          stroke="currentColor"
          strokeOpacity="0.54"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Top completed diamond layer */}
        <path
          d="M15.15 4.5Q16 4 16.85 4.5L25.95 10Q26.8 10.5 25.95 11L16.85 16.4Q16 16.9 15.15 16.4L6.05 11Q5.2 10.5 6.05 10Z"
          fill="currentColor"
        />
        {/* Checkmark carved on top layer */}
        <path
          d="M12.6 10.55L15 12.3L19.9 9"
          className="stroke-white dark:stroke-neutral-950"
          strokeWidth="2.25"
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
