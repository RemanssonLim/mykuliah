export function ProgressBar({ value, label, className }: { value: number; label?: string; className?: string }) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={className}>
      {label && <div className="spread small muted mb-sm"><span>{label}</span><strong>{safe}%</strong></div>}
      <div className="progress" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? 'Progres'}>
        <div className="progress__bar" style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}
