type PazoraLogoProps = {
  compact?: boolean;
  className?: string;
};

export default function PazoraLogo({
  compact = false,
  className = "",
}: PazoraLogoProps) {
  return (
   <div
  className={`inline-flex items-center gap-1 ${className}`}
  role="img"
  aria-label="Pazora"
>
{/* P logo with leaf */}
<svg
  viewBox="0 0 46 50"
  width={compact ? 34 : 42}
  height={compact ? 38 : 46}
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  className="shrink-0 text-green-600"
  aria-hidden="true"
>
  {/* Letter P */}
  <path
    d="M7 44V16C7 13.8 8.8 12 11 12H24C32 12 37 16 37 22.5C37 29 32 33 24 33H15"
    stroke="currentColor"
    strokeWidth="6"
    strokeLinecap="round"
    strokeLinejoin="round"
  />

  {/* Leaf */}
  <path
    d="M24 10C24 4.5 30 1 39 2C38 9 32.5 14 24 12"
    fill="currentColor"
  />

  {/* Leaf vein */}
  <path
    d="M25 11L33 5"
    stroke="#FFFFFF"
    strokeWidth="1.3"
    strokeLinecap="round"
  />
</svg>


      {/* Pazora wordmark */}
      <span
        className={`inline-flex items-baseline font-['Trebuchet_MS',sans-serif] font-bold tracking-[-1.8px] ${
          compact ? "text-[26px]" : "text-[36px]"
        }`}
      >
        <span className="text-green-700">az</span>
        <span className="text-orange-500">o</span>
        <span className="text-green-700">ra</span>
      </span>
    </div>
  );
}
