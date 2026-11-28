import { AppButton } from './AppButton';
import { Modal } from './Modal';

export function ConfirmDialog({
  open,
  title = 'Konfirmasi hapus',
  message,
  confirmLabel = 'Ya, hapus',
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <AppButton variant="ghost" onClick={onCancel} disabled={loading}>Batal</AppButton>
          <AppButton variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</AppButton>
        </>
      }
    >
      <p className="muted mb-0" style={{ lineHeight: 1.7 }}>{message}</p>
    </Modal>
  );
}
