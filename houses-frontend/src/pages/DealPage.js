import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    getChatHistory, getDealInfo, uploadFileInChat, downloadFile, 
    closeDeal, reopenDeal, getStages, addStage, updateStageStatus, deleteStage,
    addStageExpense, deleteStageExpense
} from '../services/apiService';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import ToastNotification from '../components/ToastNotification';
import Modal from '../components/Modal';
import { FaFileSignature, FaMoneyBillWave, FaCheckCircle } from 'react-icons/fa';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { robotoNormal } from '../fonts/roboto-normal';
import { robotoBold } from '../fonts/roboto-bold';

const InfoCard = ({ title, children }) => (
    <div className="info-card">
        <h3>{title}</h3>
        <div className="info-card-content">{children}</div>
    </div>
);

const DealPage = () => {
    const { chatId } = useParams();
    const { currentUser, isLoading: isAuthLoading } = useAuth();
    const [activeTab, setActiveTab] = useState('CHAT');
    
    const [messages, setMessages] = useState([]);
    const [dealInfo, setDealInfo] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [fileToSend, setFileToSend] = useState(null);
    
    const [stages, setStages] = useState([]);
    const [stageForm, setStageForm] = useState({ title: '', startDate: '', endDate: '' });
    
    const [activeExpenseStageId, setActiveExpenseStageId] = useState(null);
    const [expenseForm, setExpenseForm] = useState({ name: '', expenseType: 'MATERIAL', quantity: '1', unit: 'шт', price: '' });

    const [selectedStageForAct, setSelectedStageForAct] = useState('');

    const [toast, setToast] = useState({ show: false, message: '', type: '' });
    const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
    const [closeReason, setCloseReason] = useState('SUCCESS_SOLD');
    const [isReopenModalOpen, setIsReopenModalOpen] = useState(false);
    
    const fileInputRef = useRef(null);
    const chatContainerRef = useRef(null);
    const clientRef = useRef(null);

    const fetchAllData = useCallback(async () => {
        try {
            const infoResponse = await getDealInfo(chatId);
            const dealData = infoResponse.data;
            setDealInfo(dealData);

            const [historyRes, stagesRes] = await Promise.all([
                getChatHistory(chatId),
                getStages(dealData.project.id)
            ]);
            
            setMessages(historyRes.data);
            setStages(stagesRes.data);
        } catch (error) {
            console.error("Не удалось загрузить данные", error);
        }
    }, [chatId]);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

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
            },
            reconnectDelay: 5000,
        });

        client.activate();
        clientRef.current = client;

        return () => { if (clientRef.current) clientRef.current.deactivate(); };
    }, [chatId]);

    useEffect(() => {
        if (activeTab === 'CHAT' && chatContainerRef.current) {
            const container = chatContainerRef.current;
            container.scrollTop = container.scrollHeight;
        }
    }, [messages, activeTab]);


    const handleStageFormChange = (e) => {
        setStageForm({ ...stageForm, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFileToSend(e.target.files[0]);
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
            alert("Ошибка при скачивании файла.");
        }
    };

    const handleSubmitChat = async (e) => {
        e.preventDefault();
        const hasText = newMessage.trim() !== '';
        const hasFile = fileToSend !== null;

        if (!hasText && !hasFile) return;

        if (!clientRef.current?.active) {
            setToast({ show: true, message: 'Соединение еще не установлено.', type: 'error' });
            return;
        }

        try {
            if (hasFile) {
                const formData = new FormData();
                formData.append('file', fileToSend);
                if (hasText) formData.append('content', newMessage);
                await uploadFileInChat(chatId, formData);
            } else if (hasText) {
                clientRef.current.publish({
                    destination: `/app/chat/${chatId}`,
                    body: JSON.stringify({ content: newMessage }),
                });
            }
            setNewMessage('');
            setFileToSend(null);
        } catch (error) {
            setToast({ show: true, message: 'Ошибка отправки сообщения.', type: 'error' });
        }
    };

    const handleAddStage = async (e) => {
        e.preventDefault();
        try {
            const response = await addStage(dealInfo.project.id, stageForm);
            setStages([...stages, response.data]);
            setStageForm({ title: '', startDate: '', endDate: '' });
            setToast({ show: true, message: 'Этап успешно добавлен', type: 'success' });
        } catch (error) {
            setToast({ show: true, message: 'Ошибка', type: 'error' });
        }
    };

    const handleUpdateStageStatus = async (stageId, status) => {
        try {
            const response = await updateStageStatus(stageId, status);
            setStages(stages.map(s => s.id === stageId ? response.data : s));
        } catch (error) {
            setToast({ show: true, message: 'Не удалось обновить статус', type: 'error' });
        }
    };

    const handleDeleteStage = async (stageId) => {
        if (!window.confirm("Удалить этот этап вместе со всеми расходами?")) return;
        try {
            await deleteStage(stageId);
            setStages(stages.filter(s => s.id !== stageId));
            setToast({ show: true, message: 'Этап удален', type: 'success' });
        } catch (error) {
            setToast({ show: true, message: 'Ошибка удаления', type: 'error' });
        }
    };

    const handleAddExpense = async (e, stageId) => {
        e.preventDefault();
        try {
            const calculatedAmount = parseFloat(expenseForm.quantity) * parseFloat(expenseForm.price);
            const formattedTitle = `${expenseForm.name} (${expenseForm.quantity} ${expenseForm.unit} × ${expenseForm.price} BYN)`;
            const payload = { title: formattedTitle, expenseType: expenseForm.expenseType, amount: calculatedAmount };
            const response = await addStageExpense(stageId, payload);
            
            setStages(stages.map(s => {
                if (s.id === stageId) {
                    return { ...s, expenses: [...(s.expenses || []), response.data] };
                }
                return s;
            }));
            
            setExpenseForm({ name: '', expenseType: 'MATERIAL', quantity: '1', unit: 'шт', price: '' });
            setActiveExpenseStageId(null);
            setToast({ show: true, message: 'Позиция добавлена', type: 'success' });
        } catch (error) {
            setToast({ show: true, message: 'Ошибка добавления расхода', type: 'error' });
        }
    };

    const handleDeleteExpense = async (stageId, expenseId) => {
        try {
            await deleteStageExpense(expenseId);
            setStages(stages.map(s => {
                if (s.id === stageId) {
                    return { ...s, expenses: s.expenses.filter(e => e.id !== expenseId) };
                }
                return s;
            }));
        } catch (error) {
            setToast({ show: true, message: 'Ошибка удаления', type: 'error' });
        }
    };

    const { totalMaterials, totalWorks, totalOverall, ganttConfig } = useMemo(() => {
        if (!stages || stages.length === 0) return { totalMaterials: 0, totalWorks: 0, totalOverall: 0, ganttConfig: null };

        let materials = 0;
        let works = 0;
        const STATUS_RU = { 'PLANNED': 'План', 'IN_PROGRESS': 'В работе', 'COMPLETED': 'Завершено' };

        stages.forEach(s => {
            if (s.expenses) {
                s.expenses.forEach(e => {
                    if (e.expenseType === 'MATERIAL') materials += e.amount;
                    if (e.expenseType === 'WORK') works += e.amount;
                });
            }
        });

        const timestamps = stages.map(s => ({ start: new Date(s.startDate).getTime(), end: new Date(s.endDate).getTime() }));
        const minTime = Math.min(...timestamps.map(t => t.start));
        const maxTime = Math.max(...timestamps.map(t => t.end));
        const totalDurationMs = maxTime - minTime || 86400000;
        const totalDurationDays = totalDurationMs / (1000 * 3600 * 24) || 1; 
        
        const chartWidth = Math.max(800, totalDurationDays * 20);

        const dateMarkers = [];
        const stepsCount = Math.max(5, Math.min(10, Math.floor(totalDurationDays / 5)));
        const stepMs = totalDurationMs / stepsCount;
        for (let i = 0; i <= stepsCount; i++) {
            const date = new Date(minTime + (stepMs * i));
            dateMarkers.push({
                left: (i / stepsCount) * 100,
                label: date.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' })
            });
        }

        const config = {
            width: chartWidth,
            markers: dateMarkers,
            bars: stages.map(stage => {
                const sTime = new Date(stage.startDate).getTime();
                const eTime = new Date(stage.endDate).getTime();
                const leftPercent = ((sTime - minTime) / totalDurationMs) * 100;
                let widthPercent = ((eTime - sTime + 86400000) / totalDurationMs) * 100;

                let stageTotal = 0;
                (stage.expenses || []).forEach(e => stageTotal += e.amount);

                return { 
                    ...stage, left: leftPercent, width: Math.max(widthPercent, 0.5),
                    totalCost: stageTotal, statusRu: STATUS_RU[stage.status] || stage.status
                };
            })
        };

        return { totalMaterials: materials, totalWorks: works, totalOverall: materials + works, ganttConfig: config };
    }, [stages]);

    const initPdfDoc = () => {
        const doc = new jsPDF();
        doc.addFileToVFS('Roboto-Regular.ttf', robotoNormal);
        doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
        doc.addFileToVFS('Roboto-Bold.ttf', robotoBold);
        doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
        return doc;
    };

    const generateContractPdf = () => {
        const doc = initPdfDoc();
        const dateStr = new Date().toLocaleDateString('ru-RU');
        
        doc.setFontSize(14);
        doc.setFont('Roboto', 'bold');
        doc.text('ДОГОВОР СТРОИТЕЛЬНОГО ПОДРЯДА', 105, 20, { align: 'center' });
        doc.setFontSize(11);
        doc.setFont('Roboto', 'normal');
        doc.text(`г. Минск                                                                                                    «${dateStr}»`, 14, 30);
        
        const text = `Индивидуальный предприниматель (ООО) ${dealInfo.seller.firstName} ${dealInfo.seller.lastName}, именуемый в дальнейшем «Подрядчик», с одной стороны, и гражданин(ка) ${dealInfo.buyer.firstName} ${dealInfo.buyer.lastName}, именуемый в дальнейшем «Заказчик», с другой стороны, заключили настоящий Договор о нижеследующем:\n\n` +
        `1. ПРЕДМЕТ ДОГОВОРА\n` +
        `1.1. Подрядчик обязуется выполнить работы по объекту: «${dealInfo.project.title}», расположенному по адресу: ${dealInfo.project.address}, а Заказчик обязуется принять результат работ и уплатить обусловленную цену.\n\n` +
        `2. СТОИМОСТЬ РАБОТ И ПОРЯДОК РАСЧЕТОВ\n` +
        `2.1. Общая стоимость работ и материалов по настоящему договору (согласно Смете) составляет ${totalOverall.toLocaleString('ru-RU')} белорусских рублей.\n` +
        `2.2. Расчеты производятся поэтапно на основании Актов сдачи-приемки выполненных работ (С-2б).\n\n` +
        `3. СРОКИ ВЫПОЛНЕНИЯ РАБОТ\n` +
        `3.1. Сроки начала и окончания работ определяются Календарным графиком, согласованным сторонами на платформе PrimeEstates.\n\n` +
        `4. РЕКВИЗИТЫ И ПОДПИСИ СТОРОН`;
        
        const splitText = doc.splitTextToSize(text, 180);
        doc.text(splitText, 14, 45);

        doc.setFont('Roboto', 'bold');
        doc.text('ПОДРЯДЧИК:', 14, 150);
        doc.text('ЗАКАЗЧИК:', 110, 150);
        
        doc.setFont('Roboto', 'normal');
        doc.text(`${dealInfo.seller.firstName} ${dealInfo.seller.lastName}`, 14, 160);
        doc.text(`Тел: ${dealInfo.seller.phoneNumber}`, 14, 166);
        doc.text(`Email: ${dealInfo.seller.email}`, 14, 172);
        doc.text('Подпись: _________________', 14, 185);

        doc.text(`${dealInfo.buyer.firstName} ${dealInfo.buyer.lastName}`, 110, 160);
        doc.text(`Тел: ${dealInfo.buyer.phoneNumber}`, 110, 166);
        doc.text(`Email: ${dealInfo.buyer.email}`, 110, 172);
        doc.text('Подпись: _________________', 110, 185);

        doc.save(`contract_project-${dealInfo.project.id}_buyer-${dealInfo.buyer.login}.pdf`);
        setToast({ show: true, message: 'Договор сформирован', type: 'success' });
    };

    const generateEstimatePdf = () => {
        const doc = initPdfDoc();
        doc.setFontSize(14);
        doc.setFont('Roboto', 'bold');
        doc.text('СВОДНАЯ СМЕТА К ДОГОВОРУ', 105, 20, { align: 'center' });
        doc.setFontSize(11);
        doc.setFont('Roboto', 'normal');
        doc.text(`Объект: ${dealInfo.project.title}`, 14, 30);
        doc.text(`Адрес: ${dealInfo.project.address}`, 14, 36);

        const tableData = [];
        stages.forEach((s, index) => {
            let sMat = 0, sWork = 0;
            (s.expenses || []).forEach(e => {
                if (e.expenseType === 'MATERIAL') sMat += e.amount;
                if (e.expenseType === 'WORK') sWork += e.amount;
            });
            tableData.push([
                `${index + 1}. ${s.title}`,
                `${sMat.toLocaleString('ru-RU')} BYN`,
                `${sWork.toLocaleString('ru-RU')} BYN`,
                `${(sMat + sWork).toLocaleString('ru-RU')} BYN`
            ]);
        });

        tableData.push([ 'ИТОГО:', `${totalMaterials.toLocaleString('ru-RU')} BYN`, `${totalWorks.toLocaleString('ru-RU')} BYN`, `${totalOverall.toLocaleString('ru-RU')} BYN` ]);

        autoTable(doc, {
            startY: 42,
            head: [['Наименование этапа', 'Материалы', 'Работы / Услуги', 'Всего по этапу']],
            body: tableData,
            theme: 'grid',
            styles: { font: 'Roboto', fontStyle: 'normal', textColor: 0 },
            headStyles: { font: 'Roboto', fontStyle: 'bold', fillColor: [38, 50, 56], textColor: 255 },
            didParseCell: function (data) {
                if (data.row.index === tableData.length - 1) {
                    data.cell.styles.fontStyle = 'bold';
                    data.cell.styles.fillColor = [240, 240, 240];
                }
            }
        });

        doc.save(`estimate_project-${dealInfo.project.id}.pdf`);
        setToast({ show: true, message: 'Смета сформирована', type: 'success' });
    };

    const generateActPdf = () => {
        if (!selectedStageForAct) return;
        const stage = stages.find(s => s.id.toString() === selectedStageForAct);
        
        const doc = initPdfDoc();
        const dateStr = new Date().toLocaleDateString('ru-RU');
        
        doc.setFontSize(14);
        doc.setFont('Roboto', 'bold');
        doc.text('АКТ СДАЧИ-ПРИЕМКИ ВЫПОЛНЕННЫХ РАБОТ', 105, 20, { align: 'center' });
        doc.setFontSize(11);
        doc.setFont('Roboto', 'normal');
        doc.text(`г. Минск                                                                                                    «${dateStr}»`, 14, 30);

        let stageTotal = 0;
        (stage.expenses || []).forEach(e => stageTotal += e.amount);

        const text = `Подрядчик ${dealInfo.seller.firstName} ${dealInfo.seller.lastName} сдал, а Заказчик ${dealInfo.buyer.firstName} ${dealInfo.buyer.lastName} принял выполненные строительно-монтажные работы по этапу:\n\n` +
        `«${stage.title}»\n\n` +
        `на объекте «${dealInfo.project.title}» (${dealInfo.project.address}).\n\n` +
        `Работы выполнены в полном объеме, в установленные сроки и с надлежащим качеством. Стороны претензий друг к другу не имеют.\n\n` +
        `Общая стоимость выполненных работ и затраченных материалов по данному этапу составила: ${stageTotal.toLocaleString('ru-RU')} белорусских рублей.`;
        
        const splitText = doc.splitTextToSize(text, 180);
        doc.text(splitText, 14, 45);

        const textHeight = splitText.length * 5.5;
        const dynamicStartY = 45 + textHeight + 10;

        const expData = (stage.expenses || []).map((e, idx) => [
            `${idx + 1}`, e.title, e.expenseType === 'MATERIAL' ? 'Материалы' : 'Работа', `${e.amount.toLocaleString('ru-RU')} BYN`
        ]);

        if (expData.length > 0) {
            autoTable(doc, {
                startY: dynamicStartY,
                head: [['№', 'Наименование', 'Тип', 'Стоимость']],
                body: expData,
                theme: 'grid',
                styles: { font: 'Roboto', fontStyle: 'normal', textColor: 0 },
                headStyles: { font: 'Roboto', fontStyle: 'bold', fillColor: [38, 50, 56], textColor: 255 }
            });
        }

        const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 20 : dynamicStartY + 20;

        doc.setFont('Roboto', 'bold');
        doc.text('РАБОТЫ СДАЛ (Подрядчик):', 14, finalY);
        doc.text('РАБОТЫ ПРИНЯЛ (Заказчик):', 110, finalY);
        
        doc.setFont('Roboto', 'normal');
        doc.text('Подпись: _________________', 14, finalY + 15);
        doc.text('Подпись: _________________', 110, finalY + 15);

        doc.save(`act_stage-${stage.id}_buyer-${dealInfo.buyer.login}.pdf`);
        setToast({ show: true, message: 'Акт сформирован', type: 'success' });
    };

    const handleCloseDeal = async () => {
        try {
            await closeDeal(chatId, closeReason);
            setToast({ show: true, message: 'Сделка успешно закрыта.', type: 'success' });
            setIsCloseModalOpen(false);
            fetchAllData();
        } catch (error) {
            setToast({ show: true, message: 'Ошибка закрытия', type: 'error' });
        }
    };

    const handleReopenDeal = async () => {
        try {
            await reopenDeal(chatId);
            setToast({ show: true, message: 'Сделка открыта.', type: 'success' });
            setIsReopenModalOpen(false);
            fetchAllData();
        } catch (error) {
            setToast({ show: true, message: 'Ошибка открытия', type: 'error' });
        }
    };

    const isDealClosed = dealInfo?.status === 'CLOSED';
    const canReopen = isDealClosed && dealInfo?.closedById === currentUser?.id;
    const isSeller = currentUser?.role === 'ROLE_SELLER';
    
    if (isAuthLoading || !dealInfo) return <div className="loading-spinner"></div>;

    return (
        <div className="container-wide page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ show: false, message: '', type: '' })} />

            <div className="profile-header">
                <h1>Сделка по объекту: {dealInfo.project.title}</h1>
            </div>

            <div className="deal-tabs-header">
                <button className={`deal-tab-btn ${activeTab === 'CHAT' ? 'active' : ''}`} onClick={() => setActiveTab('CHAT')}>Чат и данные</button>
                <button className={`deal-tab-btn ${activeTab === 'PLAN' ? 'active' : ''}`} onClick={() => setActiveTab('PLAN')}>План строительства и смета</button>
                {isSeller && (
                    <button className={`deal-tab-btn ${activeTab === 'DOCS' ? 'active' : ''}`} onClick={() => setActiveTab('DOCS')}>Генерация документов</button>
                )}
            </div>
            
            <div className={`deal-page-layout ${(activeTab === 'PLAN' || activeTab === 'DOCS') ? 'full-width' : ''}`}>
                <div className="chat-column">
                    
                    {activeTab === 'CHAT' && (
                        <div className="chat-layout">
                            {isDealClosed && <div className="chat-closed-banner"><p>Сделка закрыта. Чат доступен только для чтения.</p></div>}
                            
                            <div className="chat-messages" ref={chatContainerRef}>
                                {messages.map(msg => (
                                    <div key={msg.id} className={`message-bubble ${msg.senderId === currentUser?.id ? 'sent' : 'received'}`}>
                                        <div className="message-content">
                                            <strong>{msg.senderLogin}:</strong>
                                            {msg.content && <p>{msg.content}</p>}
                                            {msg.attachment && <button onClick={() => handleDownload(msg.attachment)} className="attachment-link">📎 {msg.attachment.originalFileName}</button>}
                                            <span>{new Date(msg.sentAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            {!isDealClosed && (
                                <form className="chat-input-form" onSubmit={handleSubmitChat}>
                                    {fileToSend && <div className="file-preview"><span>📎 {fileToSend.name}</span><button type="button" onClick={() => setFileToSend(null)}>&times;</button></div>}
                                    <div className="chat-input-row">
                                        <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
                                        <button type="button" onClick={() => fileInputRef.current.click()} className="cta-button secondary deal">📎</button>
                                        <textarea value={newMessage} onChange={(e) => { setNewMessage(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmitChat(e); } }} placeholder="Введите сообщение..." className="input-field" rows="1"/>
                                        <button type="submit" className="cta-button primary">Отправить</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {activeTab === 'PLAN' && (
                        <div className="plan-container">
                            <div className="estimate-summary-enhanced">
                                <div className="estimate-header">
                                    <h3>📊 Итоговая смета проекта</h3>
                                </div>
                                <div className="estimate-body">
                                    <div className="estimate-col"><span>Материалы</span><strong>{totalMaterials.toLocaleString('ru-RU')} BYN</strong></div>
                                    <div className="estimate-col"><span>Услуги и работы</span><strong>{totalWorks.toLocaleString('ru-RU')} BYN</strong></div>
                                    <div className="estimate-col total"><span>Итого к оплате</span><strong>{totalOverall.toLocaleString('ru-RU')} BYN</strong></div>
                                </div>
                            </div>

                            {ganttConfig && ganttConfig.bars.length > 0 && (
                                <div className="gantt-container">
                                    <div className="gantt-header">
                                        <h3>Календарный график работ</h3>
                                    </div>
                                    <div className="gantt-view">
                                        <div className="gantt-layout" style={{ width: `${ganttConfig.width}px` }}>
                                            <div className="gantt-grid-bg">
                                                {ganttConfig.markers.map((marker, index) => (
                                                    <div key={index} className="gantt-grid-line" style={{ left: `${marker.left}%` }}>
                                                        <span className="gantt-grid-label">{marker.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            {ganttConfig.bars.map(bar => (
                                                <div key={`gantt-${bar.id}`} className="gantt-row">
                                                    <div className="gantt-labels-col">
                                                        <div className="stage-title">{bar.title}</div>
                                                        <div className="stage-details">
                                                            {new Date(bar.startDate).toLocaleDateString()} - {new Date(bar.endDate).toLocaleDateString()}
                                                            <br/>
                                                            <span style={{ color: 'var(--accent-gold)' }}>Итого: {bar.totalCost.toLocaleString('ru-RU')} BYN</span>
                                                        </div>
                                                    </div>
                                                    <div className="gantt-timeline-col">
                                                        <div className={`gantt-bar gantt-status-${bar.status}`} style={{ left: `${bar.left}%`, width: `${bar.width}%` }} title={`${bar.title}\nСтатус: ${bar.statusRu}`}>
                                                            {bar.title}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {isSeller && !isDealClosed && (
                                <form className="stage-add-form" onSubmit={handleAddStage}>
                                    <h4>Добавить новый этап работ</h4>
                                    <div className="stage-form-grid">
                                        <div className="input-group" style={{ gridColumn: 'span 2' }}>
                                            <input type="text" name="title" value={stageForm.title} onChange={handleStageFormChange} placeholder="Название этапа (например: Возведение стен)" className="input-field" required />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label" style={{fontSize: '0.8rem'}}>Дата начала</label>
                                            <input type="date" name="startDate" value={stageForm.startDate} onChange={handleStageFormChange} className="input-field" required />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label" style={{fontSize: '0.8rem'}}>Дата окончания</label>
                                            <input type="date" name="endDate" value={stageForm.endDate} onChange={handleStageFormChange} className="input-field" required />
                                        </div>
                                    </div>
                                    <button type="submit" className="cta-button primary small">Создать этап</button>
                                </form>
                            )}

                            <div className="stages-list">
                                <h3>Детальная расшифровка по этапам</h3>
                                {stages.map(stage => {
                                    let sMat = 0, sWork = 0;
                                    (stage.expenses || []).forEach(e => {
                                        if (e.expenseType === 'MATERIAL') sMat += e.amount;
                                        if (e.expenseType === 'WORK') sWork += e.amount;
                                    });

                                    return (
                                        <div key={stage.id} className="stage-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div className="stage-info">
                                                    <h4 style={{ color: 'var(--accent-gold)', margin: 0 }}>{stage.title}</h4>
                                                    <p className="stage-dates">Период: {new Date(stage.startDate).toLocaleDateString()} - {new Date(stage.endDate).toLocaleDateString()}</p>
                                                    <p className="stage-costs">Материалы: <strong>{sMat.toLocaleString()}</strong> | Работы: <strong>{sWork.toLocaleString()}</strong></p>
                                                </div>
                                                <div className="stage-actions" style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                    <span className={`status-badge ${stage.status === 'COMPLETED' ? 'sale' : stage.status === 'IN_PROGRESS' ? 'construction' : 'sold'}`} style={{ position: 'static', whiteSpace: 'nowrap' }}>
                                                        {stage.status === 'COMPLETED' ? 'Завершено' : stage.status === 'IN_PROGRESS' ? 'В работе' : 'План'}
                                                    </span>
                                                    {isSeller && !isDealClosed && (
                                                        <>
                                                            <select className="input-field select-small" style={{ marginLeft: '1rem', minWidth: '130px' }} value={stage.status} onChange={(e) => handleUpdateStageStatus(stage.id, e.target.value)}>
                                                                <option value="PLANNED">План</option>
                                                                <option value="IN_PROGRESS">В работе</option>
                                                                <option value="COMPLETED">Завершено</option>
                                                            </select>
                                                            <button onClick={() => handleDeleteStage(stage.id)} className="cta-button danger small" style={{ marginLeft: '1rem', padding: '0.3rem 0.6rem' }}>Удалить</button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="expense-list">
                                                <strong style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.85rem', color: 'var(--secondary-text)' }}>Позиции расходов:</strong>
                                                {(stage.expenses || []).map(exp => (
                                                    <div key={exp.id} className="expense-item">
                                                        <div>
                                                            <span>{exp.title}</span>
                                                            <span className={`expense-type-badge expense-type-${exp.expenseType}`}>
                                                                {exp.expenseType === 'MATERIAL' ? 'МАТЕРИАЛ' : 'РАБОТА / УСЛУГА'}
                                                            </span>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                            <strong>{exp.amount.toLocaleString()} BYN</strong>
                                                            {isSeller && !isDealClosed && (
                                                                <button onClick={() => handleDeleteExpense(stage.id, exp.id)} className="cta-button danger small" style={{ padding: '2px 6px', fontSize: '0.8rem', borderRadius: '4px' }}>&times;</button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}

                                                {isSeller && !isDealClosed && (
                                                    <div style={{ marginTop: '1rem' }}>
                                                        {activeExpenseStageId === stage.id ? (
                                                            <form onSubmit={(e) => handleAddExpense(e, stage.id)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '6px', flexWrap: 'wrap' }}>
                                                                <input type="text" placeholder="Наименование (напр. Бетон)" className="input-field" style={{ padding: '0.4rem', flexGrow: 1, minWidth: '150px' }} value={expenseForm.name} onChange={e => setExpenseForm({...expenseForm, name: e.target.value})} required />
                                                                <select className="input-field select-small" style={{ minWidth: '140px' }} value={expenseForm.expenseType} onChange={e => setExpenseForm({...expenseForm, expenseType: e.target.value})}>
                                                                    <option value="MATERIAL">Материал</option>
                                                                    <option value="WORK">Работа/Услуга</option>
                                                                </select>
                                                                <input type="number" placeholder="Кол-во" className="input-field" style={{ padding: '0.4rem', width: '80px' }} value={expenseForm.quantity} onChange={e => setExpenseForm({...expenseForm, quantity: e.target.value})} required min="0.1" step="any" />
                                                                <select className="input-field select-small" value={expenseForm.unit} onChange={e => setExpenseForm({...expenseForm, unit: e.target.value})}>
                                                                    <option value="шт">шт</option>
                                                                    <option value="кг">кг</option>
                                                                    <option value="т">тонн</option>
                                                                    <option value="м²">м²</option>
                                                                    <option value="м³">м³</option>
                                                                    <option value="ч">часов</option>
                                                                    <option value="смена">смен</option>
                                                                    <option value="усл">услуга</option>
                                                                </select>
                                                                <input type="number" placeholder="Цена за ед." className="input-field" style={{ padding: '0.4rem', width: '130px' }} value={expenseForm.price} onChange={e => setExpenseForm({...expenseForm, price: e.target.value})} required min="0" step="any" />
                                                                <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                                                                    <button type="submit" className="cta-button primary small" style={{ padding: '0.5rem 1rem' }}>✓ Сохранить</button>
                                                                    <button type="button" className="cta-button secondary small" style={{ padding: '0.5rem' }} onClick={() => setActiveExpenseStageId(null)}>Отмена</button>
                                                                </div>
                                                            </form>
                                                        ) : (
                                                            <button onClick={() => setActiveExpenseStageId(stage.id)} className="cta-button secondary small" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>+ Добавить позицию</button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {activeTab === 'DOCS' && isSeller && (
                        <div className="plan-container">
                            <h3 style={{marginTop: 0}}>Генерация юридических документов</h3>
                            <p className="settings-description" style={{marginBottom: '2rem'}}>
                                Здесь вы можете сформировать готовые PDF-документы. Все данные о заказчике, подрядчике и смете заполняются автоматически.
                            </p>

                            <div className="stats-grid">
                                <div className="stat-card" style={{flexDirection: 'column', alignItems: 'flex-start', cursor: 'default'}}>
                                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem'}}>
                                        <div className="stat-card__icon"><FaFileSignature /></div>
                                        <div><h4 style={{margin:0}}>Договор строительного подряда</h4><span className="stat-card__title">Основной договор сделки</span></div>
                                    </div>
                                    <button className="cta-button primary small" onClick={generateContractPdf}>Создать Договор (PDF)</button>
                                </div>

                                <div className="stat-card" style={{flexDirection: 'column', alignItems: 'flex-start', cursor: 'default'}}>
                                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem'}}>
                                        <div className="stat-card__icon"><FaMoneyBillWave /></div>
                                        <div><h4 style={{margin:0}}>Сводная смета</h4><span className="stat-card__title">Приложение к договору с расчетами</span></div>
                                    </div>
                                    <button className="cta-button primary small" onClick={generateEstimatePdf}>Создать Смету (PDF)</button>
                                </div>

                                <div className="stat-card" style={{flexDirection: 'column', alignItems: 'flex-start', cursor: 'default'}}>
                                    <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem'}}>
                                        <div className="stat-card__icon"><FaCheckCircle /></div>
                                        <div><h4 style={{margin:0}}>Акт приемки (С-2б)</h4><span className="stat-card__title">Подписывается после завершения этапа</span></div>
                                    </div>
                                    <select className="input-field select-small" style={{marginBottom: '1rem', width: '100%'}} value={selectedStageForAct} onChange={e => setSelectedStageForAct(e.target.value)}>
                                        <option value="">-- Выберите этап --</option>
                                        {stages.filter(s => s.status === 'COMPLETED').map(s => (
                                            <option key={s.id} value={s.id}>{s.title}</option>
                                        ))}
                                    </select>
                                    <button className="cta-button primary small" onClick={generateActPdf} disabled={!selectedStageForAct}>Создать Акт (PDF)</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {activeTab === 'CHAT' && (
                    <div className="info-column">
                        <InfoCard title="Участники сделки">
                            <div className="participant-info">
                                <h4>Покупатель</h4>
                                <p>{dealInfo.buyer.firstName} {dealInfo.buyer.lastName}</p>
                                <p><a href={`mailto:${dealInfo.buyer.email}`}>{dealInfo.buyer.email}</a></p>
                                <p><a href={`tel:${dealInfo.buyer.phoneNumber}`}>{dealInfo.buyer.phoneNumber}</a></p>
                            </div>
                            <div className="participant-info">
                                <h4>Подрядчик</h4>
                                <p>{dealInfo.seller.firstName} {dealInfo.seller.lastName}</p>
                                <p><a href={`mailto:${dealInfo.seller.email}`}>{dealInfo.seller.email}</a></p>
                                <p><a href={`tel:${dealInfo.seller.phoneNumber}`}>{dealInfo.seller.phoneNumber}</a></p>
                            </div>
                        </InfoCard>
                        <InfoCard title="Об объекте">
                            <p className="info-project-title"><Link to={`/projects/${dealInfo.project.id}`}>{dealInfo.project.title}</Link></p>
                            <p className="info-project-address">{dealInfo.project.address}</p>
                            <div className="info-project-details">
                                <p><strong>Базовая цена:</strong> {dealInfo.project.price.toLocaleString('ru-RU')} BYN</p>
                                <p><strong>Площадь:</strong> {dealInfo.project.houseArea} м²</p>
                            </div>
                        </InfoCard>
                        <InfoCard title="Управление сделкой">
                            {!isDealClosed && (<button onClick={() => setIsCloseModalOpen(true)} className="cta-button danger">Закрыть сделку</button>)}
                            {canReopen && (<button onClick={() => setIsReopenModalOpen(true)} className="cta-button primary">Открыть сделку заново</button>)}
                        </InfoCard>
                    </div>
                )}
            </div>

            <Modal isOpen={isCloseModalOpen} onClose={() => setIsCloseModalOpen(false)} title="Завершение сделки">
                <p>Укажите результат взаимодействия.</p>
                <div className="input-group" style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
                    <label className="input-label">Результат:</label>
                    <select className="input-field select-small" value={closeReason} onChange={(e) => setCloseReason(e.target.value)}>
                        <option value="SUCCESS_SOLD">Успешно: Объект продан / Согласовано</option>
                        <option value="CANCELLED_BY_BUYER">Отказ покупателя</option>
                        <option value="CANCELLED_BY_SELLER">Отказ продавца</option>
                        <option value="OTHER">Иное</option>
                    </select>
                </div>
                <div className="modal-actions">
                    <button className="cta-button secondary" onClick={() => setIsCloseModalOpen(false)}>Отмена</button>
                    <button className="cta-button danger" onClick={handleCloseDeal}>Подтвердить закрытие</button>
                </div>
            </Modal>

            <Modal isOpen={isReopenModalOpen} onClose={() => setIsReopenModalOpen(false)} title="Возобновление сделки">
                <p>Вы уверены, что хотите снова открыть эту сделку?</p>
                <div className="modal-actions">
                    <button className="cta-button primary" onClick={handleReopenDeal}>Открыть заново</button>
                    <button className="cta-button secondary" onClick={() => setIsReopenModalOpen(false)}>Отмена</button>
                </div>
            </Modal>
        </div>
    );
};

export default DealPage;