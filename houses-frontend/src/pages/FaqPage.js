import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getFaq } from '../services/apiService';
import FaqEditModal from '../components/FaqEditModal';

const AccordionItem = ({ item }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="accordion-item">
            <button className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
                <span>{item.question}</span>
                <span className={`accordion-icon ${isOpen ? 'open' : ''}`}>+</span>
            </button>
            {isOpen && <div className="accordion-content"><p>{item.answer}</p></div>}
        </div>
    );
};

const FaqPage = () => {
    const [faqItems, setFaqItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const { currentUser } = useAuth();
    const isAdmin = currentUser?.role === 'ROLE_ADMIN';

    const fetchFaq = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getFaq();
            setFaqItems(response.data);
        } catch (error) {
            console.error("Не удалось загрузить FAQ", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { fetchFaq(); }, [fetchFaq]);

    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Часто задаваемые вопросы (FAQ)</h1>
                {isAdmin && (
                    <button 
                        onClick={() => setIsEditModalOpen(true)} 
                        className="cta-button primary"
                    >
                        Редактировать
                    </button>
                )}
            </div>
            
            {isLoading ? (
                <div className="loading-spinner"></div>
            ) : (
                <>
                    {faqItems.length > 0 ? (
                        <div className="faq-list">
                            {faqItems.map(item => <AccordionItem key={item.id} item={item} />)}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <h3>Вопросов пока нет</h3>
                            {isAdmin ? (
                                <p>Нажмите "Редактировать", чтобы добавить первый вопрос.</p>
                            ) : (
                                <p>Мы скоро добавим сюда полезную информацию.</p>
                            )}
                        </div>
                    )}
                </>
            )}

            {isAdmin && (
                <FaqEditModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    initialItems={faqItems}
                    onSave={fetchFaq}
                />
            )}
        </div>
    );
};

export default FaqPage;