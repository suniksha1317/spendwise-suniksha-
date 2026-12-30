
function Modal({
    title,
    message,
    onConfirm,
    onCancel,
    loading = false
}) {
    return (
        <div
            className="modal-overlay"
            onClick={loading ? undefined : onCancel}
        >
            <div
                className="modal-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="modal-title">{title}</h2>

                <p>{message}</p>

                <div className="modal-actions">

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="danger-button"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : "Confirm Delete"}
                    </button>

                </div>
            </div>
        </div>
    );
}

export default Modal;
