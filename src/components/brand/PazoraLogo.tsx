type PazoraLogoProps = {
  compact?: boolean;
  /** Color scheme: "pine" for light surfaces, "snow" for dark surfaces. */
  scheme?: "pine" | "snow";
  className?: string;
};

export default function PazoraLogo({
  compact = false,
  scheme = "pine",
  className = "",
}: PazoraLogoProps) {
  const isSnow = scheme === "snow";

  return (
    <span
      className={`inline-flex items-center gap-2 ${className}`}
      role="img"
      aria-label="Pazora"
    >
      <svg
        viewBox="0 0 46 50"
        width={compact ? 30 : 36}
        height={compact ? 33 : 40}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* Letter P */}
        <path
          d="M7 44V16C7 13.8 8.8 12 11 12H24C32 12 37 16 37 22.5C37 29 32 33 24 33H15"
          stroke={isSnow ? "#FFFFFF" : "var(--color-pine-700, #0E5F4F)"}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Leaf */}
        <path
          d="M24 10C24 4.5 30 1 39 2C38 9 32.5 14 24 12"
          fill={isSnow ? "var(--color-sand-400, #E0BE55)" : "var(--color-pine-500, #38866D)"}
        />
        {/* Leaf vein */}
        <path
          d="M25 11L33 5"
          stroke="#FFFFFF"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>

      {/* Wordmark */}
      <span
        className={`inline-flex items-baseline font-sans font-bold tracking-[-0.04em] ${
          compact ? "text-[23px]" : "text-[30px]"
        }`}
      >
        <span className={isSnow ? "text-white" : "text-pine-800"}>az</span>
        <span className={isSnow ? "text-sand-400" : "text-pine-500"}>o</span>
        <span className={isSnow ? "text-white" : "text-pine-800"}>ra</span>
      </span>
    </span>
  );
}
