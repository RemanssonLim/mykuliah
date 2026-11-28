/**
 * Tanda merek Kuliahku: monogram K putih pada bidang hitam.
 * Digambar sebagai SVG agar tetap tajam di semua ukuran dan tidak bergantung pada warna tema.
 */
export function BrandMark({ size = 38, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      role="img"
      aria-label="Kuliahku"
    >
      <rect width="40" height="40" rx="11" fill="#0B0D12" />
      <rect x="0.6" y="0.6" width="38.8" height="38.8" rx="10.6" stroke="#FFFFFF" strokeOpacity=".16" />
      <path
        d="M12.5 10v20M12.5 20 26 10M12.5 20 26 30"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="30.5" cy="11" r="1.4" fill="#FFFFFF" opacity=".55" />
    </svg>
  );
}
