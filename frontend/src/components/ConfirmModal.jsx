function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText,
  cancelText,
  loading,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="modalOverlay">
      <div className="confirmModal">
        <div className="modalIcon">!</div>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="modalActions">
          <button className="modalCancelBtn" onClick={onCancel} disabled={loading}>
            {cancelText || "Cancel"}
          </button>
          <button className="modalDeleteBtn" onClick={onConfirm} disabled={loading}>
            {loading ? "Removing..." : confirmText || "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;