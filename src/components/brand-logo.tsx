export function BrandMark({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const boxClass =
    size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-[10px]";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden bg-[#141417] border border-black/15 dark:border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_8px_-2px_rgba(0,0,0,0.35)] ${boxClass} ${className}`}
      aria-hidden="true"
    >
      <img
        src="/logo-3d.jpg"
        alt=""
        className="h-full w-full object-cover scale-[1.22]"
      />
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15" />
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
