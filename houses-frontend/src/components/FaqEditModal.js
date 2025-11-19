import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { updateFaq } from '../services/apiService';

const FaqEditModal = ({ isOpen, onClose, initialItems, onSave }) => {
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setItems(initialItems.map(item => ({ ...item })));
            setError('');
        }
    }, [isOpen, initialItems]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const handleAddItem = () => {
        setItems([...items, { id: Date.now(), question: '', answer: '', isNew: true }]);
    };

    const handleRemoveItem = (index) => {
        const newItems = items.filter((_, i) => i !== index);
        setItems(newItems);
    };
    
    const moveItem = (fromIndex, toIndex) => {
        const newItems = [...items];
        const [movedItem] = newItems.splice(fromIndex, 1);
        newItems.splice(toIndex, 0, movedItem);
        setItems(newItems);
    };

    const handleSave = async () => {
        setIsLoading(true);
        setError('');
        try {
            const itemsToSave = items.map(({ id, isNew, ...rest }) => ({
                ...rest,
                id: isNew ? null : id
            }));
            await updateFaq(itemsToSave);
            onSave();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Не удалось сохранить изменения');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Редактирование FAQ">
            <div className="faq-edit-list">
                {items.map((item, index) => (
                    <div key={item.id} className="faq-edit-item">
                        <div className="faq-edit-item__controls">
                            <button onClick={() => moveItem(index, index - 1)} disabled={index === 0}>↑</button>
                            <button onClick={() => moveItem(index, index + 1)} disabled={index === items.length - 1}>↓</button>
                            <button onClick={() => handleRemoveItem(index)} className="danger">×</button>
                        </div>
                        <div className="faq-edit-item__fields">
                            <input
                                type="text"
                                placeholder="Вопрос"
                                value={item.question}
                                onChange={(e) => handleItemChange(index, 'question', e.target.value)}
                                className="input-field"
                            />
                            <textarea
                                placeholder="Ответ"
                                value={item.answer}
                                onChange={(e) => handleItemChange(index, 'answer', e.target.value)}
                                className="input-field"
                                rows="3"
                            />
                        </div>
                    </div>
                ))}
            </div>

            <button onClick={handleAddItem} className="cta-button secondary" style={{ marginTop: '1rem' }}>
                + Добавить вопрос
            </button>
            
            {error && <p className="message error" style={{textAlign: 'left'}}>{error}</p>}

            <div className="modal-actions">
                <button onClick={onClose} className="cta-button secondary">Отмена</button>
                <button onClick={handleSave} className="cta-button primary" disabled={isLoading}>
                    {isLoading ? 'Сохранение...' : 'Сохранить'}
                </button>
            </div>
        </Modal>
    );
};

export default FaqEditModal;