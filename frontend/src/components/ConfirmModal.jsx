import { AlertTriangle } from 'lucide-react';
import { Button, Modal } from './ui';

/**
 * Reusable confirmation dialog.
 * <ConfirmModal isOpen onClose onConfirm title="Delete?" confirmLabel="Delete" variant="danger" loading />
 */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  confirmIcon,
  variant = 'danger',
  icon = AlertTriangle,
  loading = false,
  children,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? undefined : onClose}
      icon={icon}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={variant} icon={confirmIcon} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
}
