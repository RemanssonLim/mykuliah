import { AlertTriangle, RotateCw } from 'lucide-react';
import { AppButton } from './AppButton';

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state" role="alert">
      <div className="state__icon state__icon--error"><AlertTriangle size={26} aria-hidden /></div>
      <p className="state__title">Gagal memuat data</p>
      <p className="state__text">{message}</p>
      {onRetry && <AppButton variant="ghost" size="sm" icon={<RotateCw size={15} />} onClick={onRetry}>Coba Lagi</AppButton>}
    </div>
  );
}
