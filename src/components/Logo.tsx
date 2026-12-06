export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-label="QHT">
      <rect width="40" height="40" rx="10" fill="#0a2a5e" />
      <text x="20" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#19d3e6" fontFamily="sans-serif">QHT</text>
      <ellipse cx="20" cy="31" rx="9" ry="3" fill="#eaf3ff" />
      <ellipse cx="20" cy="29.5" rx="9" ry="3" fill="#050b18" stroke="#eaf3ff" />
    </svg>
  );
}
