import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { updateSiteContent } from '../services/apiService';

const ContactsEditModal = ({ isOpen, onClose, initialContacts, onSave }) => {
    const [formData, setFormData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setFormData({ ...initialContacts });
            setError('');
        }
    }, [isOpen, initialContacts]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        setIsLoading(true);
        setError('');
        try {
            const promises = Object.keys(formData).map(key =>
                updateSiteContent({ id: key, content: formData[key] })
            );
            await Promise.all(promises);
            onSave();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Не удалось сохранить изменения');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Редактирование контактов">
            <div className="input-group">
                <label className="input-label">Адрес</label>
                <input
                    type="text"
                    name="CONTACTS_ADDRESS"
                    value={formData.CONTACTS_ADDRESS || ''}
                    onChange={handleChange}
                    className="input-field"
                />
            </div>
            <div className="input-group">
                <label className="input-label">Телефон</label>
                <input
                    type="text"
                    name="CONTACTS_PHONE"
                    value={formData.CONTACTS_PHONE || ''}
                    onChange={handleChange}
                    className="input-field"
                />
            </div>
            <div className="input-group">
                <label className="input-label">Email</label>
                <input
                    type="email"
                    name="CONTACTS_EMAIL"
                    value={formData.CONTACTS_EMAIL || ''}
                    onChange={handleChange}
                    className="input-field"
                />
            </div>

            {error && <p className="message error">{error}</p>}
            
            <div className="modal-actions">
                <button onClick={handleSave} className="cta-button primary" disabled={isLoading}>
                    {isLoading ? 'Сохранение...' : 'Сохранить'}
                </button>
                <button onClick={onClose} className="cta-button secondary">Отмена</button>
            </div>
        </Modal>
    );
};

export default ContactsEditModal;