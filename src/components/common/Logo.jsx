// The O'cean wordmark, typeset the same way as on the current site. Size it with font-size.
export default function Logo({ className = "", tagline = true }) {
  return (
    <span className={`inline-flex flex-col items-center font-body leading-none ${className}`}>
      <span className="relative text-[1em] font-medium leading-[0.9] tracking-[-0.03em]">
        o<span className="relative -top-[0.32em] mx-[0.02em] text-[0.55em]">’</span>cean
        <span className="absolute -right-[0.5em] top-[0.05em] text-[0.28em] tracking-normal">™</span>
      </span>
      {tagline && <span className="mt-[0.08em] text-[0.34em] font-normal tracking-[0.01em]">beverages</span>}
    </span>
  );
}
