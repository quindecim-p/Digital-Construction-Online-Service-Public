import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getChatHistory, getDealInfo, uploadFileInChat, downloadFile } from '../services/apiService';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const InfoCard = ({ title, children }) => (
    <div className="info-card">
        <h3>{title}</h3>
        <div className="info-card-content">
            {children}
        </div>
    </div>
);

const DealPage = () => {
    const { chatId } = useParams();
    const { currentUser, isLoading: isAuthLoading } = useAuth();
    const [messages, setMessages] = useState([]);
    const [dealInfo, setDealInfo] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [fileToSend, setFileToSend] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);
    const clientRef = useRef(null);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [infoResponse, historyResponse] = await Promise.all([
                    getDealInfo(chatId),
                    getChatHistory(chatId)
                ]);
                setDealInfo(infoResponse.data);
                setMessages(historyResponse.data);
            } catch (error) {
                console.error("Не удалось загрузить данные сделки", error);
            }
        };
        fetchAllData();
    }, [chatId]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        const client = new Client({
            webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
            connectHeaders: { Authorization: `Bearer ${token}` },
            onConnect: () => {
                client.subscribe(`/topic/chat/${chatId}`, (message) => {
                    const receivedMessage = JSON.parse(message.body);
                    setMessages(prev => [...prev, receivedMessage]);
                });
            }
        });

        client.activate();
        clientRef.current = client;

        return () => { if (clientRef.current) clientRef.current.deactivate(); };
    }, [chatId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setFileToSend(file);
        }
        if(fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleDownload = async (attachment) => {
        try {
            const response = await downloadFile(attachment.id);
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', attachment.originalFileName);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Не удалось скачать файл", error);
            alert("Ошибка при скачивании файла.");
        }
    };

    const handleAutoResize = (e) => {
        setNewMessage(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const hasText = newMessage.trim() !== '';
        const hasFile = fileToSend !== null;

        if (!hasText && !hasFile) return;

        try {
            if (hasFile) {
                const formData = new FormData();
                formData.append('file', fileToSend);
                if (hasText) {
                    formData.append('content', newMessage);
                }
                await uploadFileInChat(chatId, formData);

            } else if (hasText && clientRef.current) {
                clientRef.current.publish({
                    destination: `/app/chat/${chatId}`,
                    body: JSON.stringify({ content: newMessage }),
                });
            }
            
            setNewMessage('');
            setFileToSend(null);

        } catch (error) {
            alert('Не удалось отправить сообщение.');
        } finally {
            if(fileInputRef.current) fileInputRef.current.value = "";
        }
    };
    
    if (isAuthLoading || !currentUser?.id) {
        return <div className="loading-spinner"></div>;
    }

    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Сделка по объекту: {dealInfo?.project.title || '...'}</h1>
            </div>
            
            <div className="deal-page-layout">
                <div className="chat-column">
                    <div className="chat-layout">
                        <div className="chat-messages">
                            {messages.map(msg => (
                                <div key={msg.id} className={`message-bubble ${msg.senderId === currentUser?.id ? 'sent' : 'received'}`}>
                                    <div className="message-content">
                                        <strong>{msg.senderLogin}:</strong>
                                        {msg.content && <p>{msg.content}</p>}
                                        {msg.attachment && (
                                            <button onClick={() => handleDownload(msg.attachment)} className="attachment-link">
                                                📎 {msg.attachment.originalFileName}
                                            </button>
                                        )}
                                        <span>{new Date(msg.sentAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>
                        <form className="chat-input-form" onSubmit={handleSubmit}>
                            {fileToSend && (
                                <div className="file-preview">
                                    <span>📎 {fileToSend.name}</span>
                                    <button type="button" onClick={() => setFileToSend(null)}>&times;</button>
                                </div>
                            )}
                            <div className="chat-input-row">
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
                                <button type="button" title="Прикрепить файл" onClick={() => fileInputRef.current.click()} className="cta-button secondary deal">📎</button>
                                <textarea
                                    value={newMessage}
                                    onChange={handleAutoResize}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Введите ваше сообщение..."
                                    className="input-field"
                                    rows="1"
                                />
                                <button type="submit" className="cta-button primary">Отправить</button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="info-column">
                    {dealInfo && (
                        <>
                            <InfoCard title="Участники сделки">
                                <div className="participant-info">
                                    <h4>Покупатель</h4>
                                    <p>{dealInfo.buyer.firstName} {dealInfo.buyer.lastName} ({dealInfo.buyer.login})</p>
                                    <p><a href={`mailto:${dealInfo.buyer.email}`}>{dealInfo.buyer.email}</a></p>
                                    <p><a href={`tel:${dealInfo.buyer.phoneNumber}`}>{dealInfo.buyer.phoneNumber}</a></p>
                                </div>
                                <div className="participant-info">
                                    <h4>Продавец</h4>
                                    <p>{dealInfo.seller.firstName} {dealInfo.seller.lastName} ({dealInfo.seller.login})</p>
                                    <p><a href={`mailto:${dealInfo.seller.email}`}>{dealInfo.seller.email}</a></p>
                                    <p><a href={`tel:${dealInfo.seller.phoneNumber}`}>{dealInfo.seller.phoneNumber}</a></p>
                                </div>
                            </InfoCard>

                            <InfoCard title="Об объекте">
                                <p className="info-project-title">
                                    <Link to={`/project/${dealInfo.project.id}`}>{dealInfo.project.title}</Link>
                                </p>
                                <p className="info-project-address">{dealInfo.project.address}</p>
                                <div className="info-project-details">
                                    <p><strong>Цена:</strong> {dealInfo.project.price.toLocaleString('ru-RU')} BYN</p>
                                    <p><strong>Площадь:</strong> {dealInfo.project.houseArea} м²</p>
                                    <p><strong>Комнат:</strong> {dealInfo.project.roomCount}</p>
                                </div>
                            </InfoCard>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DealPage;