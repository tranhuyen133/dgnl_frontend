export default function ConfirmDialog({ message, error, busy, onConfirm, onCancel }) {
  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-modal="true" data-testid="confirm-dialog">
        <p>{message}</p>
        {error && <p className="field-error">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="btn" data-testid="confirm-no" onClick={onCancel} disabled={busy}>
            Huỷ
          </button>
          <button type="button" className="btn btn-danger" data-testid="confirm-yes" onClick={onConfirm} disabled={busy}>
            {busy ? 'Đang xoá...' : 'Xoá'}
          </button>
        </div>
      </div>
    </div>
  );
}
