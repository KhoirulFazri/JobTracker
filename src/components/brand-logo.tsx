export function BrandMark({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const boxClass =
    size === "sm" ? "h-7 w-7 rounded-[7px]" : "h-8 w-8 rounded-[8px]";

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden bg-white border border-black/10 dark:border-white/20 shadow-2xs ${boxClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        <circle cx="14" cy="14" r="8.3" stroke="#102A56" strokeWidth="3.5" />
        <path
          d="M12.15 12.2V10.7C12.15 10.12 12.62 9.65 13.2 9.65H14.8C15.38 9.65 15.85 10.12 15.85 10.7V12.2"
          stroke="#102A56"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <rect x="9.6" y="12" width="8.8" height="6.2" rx="1.4" fill="#102A56" />
        <path
          d="M19.6 19.6L26.2 26.2"
          stroke="#0FA97A"
          strokeWidth="3.8"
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
        <strong className="font-bold text-[#102A56] dark:text-white">
          Job
        </strong>
        <span className="font-normal text-[#102A56]/90 dark:text-neutral-200">
          Tracker
        </span>
      </span>
    </span>
  );
}
