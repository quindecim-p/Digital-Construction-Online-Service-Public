import React, { useEffect } from 'react';

const ToastNotification = ({ toast, onClose }) => {
    useEffect(() => {
        if (toast.show) {
            const timer = setTimeout(() => {
                onClose();
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [toast, onClose]);

    if (!toast.show) {
        return null;
    }

    return (
        <div className={`toast-notification ${toast.type}`}>
            <p>{toast.message}</p>
            <button onClick={onClose} className="toast-close-btn">&times;</button>
        </div>
    );
};

export default ToastNotification;