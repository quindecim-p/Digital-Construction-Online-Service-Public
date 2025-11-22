import React, { useState, useEffect, useRef, useMemo } from 'react';
import Modal from './Modal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { robotoNormal } from '../fonts/roboto-normal';
import { robotoBold } from '../fonts/roboto-bold';

const fieldLabels = {
    users: {
        totalUsers: 'Всего пользователей',
        totalBuyers: 'Покупателей',
        totalSellers: 'Риелторов',
        totalAdmins: 'Администраторов',
        blockedUsers: 'Заблокированных',
    },
    content: {
        totalProjects: 'Всего объявлений',
        activeProjects: 'Активных объявлений',
        soldProjects: 'Проданных объектов',
        totalComments: 'Комментариев',
        totalReviews: 'Отзывов',
    },
    system: {
        totalSalesVolume: 'Объем продаж (BYN)',
        totalApplications: 'Всего заявок',
        totalReports: 'Всего жалоб (Reports)',
        openReports: 'Открытых жалоб',
    }
};

const AdminReportModal = ({ isOpen, onClose, stats, currentUser }) => {
    const [selectedFields, setSelectedFields] = useState({
        users: { isChecked: true, isExpanded: true, totalUsers: true, totalBuyers: true, totalSellers: true, totalAdmins: true, blockedUsers: true },
        content: { isChecked: true, isExpanded: true, totalProjects: true, activeProjects: true, soldProjects: true, totalComments: true, totalReviews: true },
        system: { isChecked: true, isExpanded: true, totalSalesVolume: true, totalApplications: true, totalReports: true, openReports: true },
    });

    useEffect(() => {
        if (isOpen) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
            document.body.style.top = `-${scrollY}px`;
            return () => {
                document.body.style.position = '';
                document.body.style.top = '';
                document.body.style.width = '';
                window.scrollTo(0, scrollY);
            };
        }
    }, [isOpen]);

    const usersRef = useRef(null);
    const contentRef = useRef(null);
    const systemRef = useRef(null);
    const refs = useMemo(() => ({ users: usersRef, content: contentRef, system: systemRef }), []);

    useEffect(() => {
        for (const section in selectedFields) {
            const items = { ...selectedFields[section] };
            delete items.isChecked;
            delete items.isExpanded;
            const allItems = Object.values(items);
            const checkedCount = allItems.filter(Boolean).length;
            const ref = refs[section].current;
            if (ref) ref.indeterminate = checkedCount > 0 && checkedCount < allItems.length;
        }
    }, [selectedFields, refs]);

    const handleSelectionChange = (e) => {
        const { name, checked } = e.target;
        const [section, field] = name.split('.');

        setSelectedFields(prev => {
            const newState = { ...prev };
            const currentSection = { ...newState[section] };
            if (field) {
                currentSection[field] = checked;
                const items = { ...currentSection };
                delete items.isChecked; delete items.isExpanded;
                currentSection.isChecked = Object.values(items).every(Boolean);
            } else {
                currentSection.isChecked = checked;
                Object.keys(currentSection).forEach(key => { if (key !== 'isExpanded') currentSection[key] = checked; });
            }
            newState[section] = currentSection;
            return newState;
        });
    };

    const toggleSection = (sectionName) => {
        setSelectedFields(prev => ({ ...prev, [sectionName]: { ...prev[sectionName], isExpanded: !prev[sectionName].isExpanded } }));
    };

    const generatePdf = () => {
        const doc = new jsPDF();
        const date = new Date().toLocaleString('ru-RU');

        doc.addFileToVFS('Roboto-Regular.ttf', robotoNormal);
        doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
        doc.addFileToVFS('Roboto-Bold.ttf', robotoBold);
        doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
        doc.setFont('Roboto', 'normal');

        const headStyles = { font: 'Roboto', fontStyle: 'bold', fillColor: [44, 62, 80], textColor: 255 };
        const bodyStyles = { font: 'Roboto', fontStyle: 'normal', textColor: 0 }; // Черный текст

        const addHeaderAndFooter = () => {
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                
                doc.setFontSize(18); 
                doc.setFont('Roboto', 'bold');
                doc.setTextColor(0);
                doc.text('Отчет администратора системы', 14, 20);
                
                doc.setDrawColor(0);
                doc.line(14, 24, 196, 24);
                
                doc.setFontSize(9); 
                doc.setFont('Roboto', 'normal'); 
                doc.setTextColor(0);
                doc.text(`Сформировано: ${date} | Админ: ${currentUser.login} | Стр. ${i}/${pageCount}`, 14, 290);
            }
        };

        doc.setFontSize(11); 
        doc.setTextColor(0);
        doc.text(`Администратор: ${currentUser.firstName || ''} ${currentUser.lastName || ''} (${currentUser.login})`, 14, 35);

        let lastY = 40;

        const usersData = [];
        if (selectedFields.users.totalUsers) usersData.push(['Всего пользователей', stats.totalUsers]);
        if (selectedFields.users.totalBuyers) usersData.push(['Покупателей', stats.totalBuyers]);
        if (selectedFields.users.totalSellers) usersData.push(['Риелторов', stats.totalSellers]);
        if (selectedFields.users.totalAdmins) usersData.push(['Администраторов', stats.totalAdmins]);
        if (selectedFields.users.blockedUsers) usersData.push(['Заблокированных', stats.blockedUsers]);

        if (usersData.length > 0) {
            doc.setFontSize(13); doc.setFont('Roboto', 'bold'); doc.setTextColor(0);
            doc.text('Статистика пользователей', 14, lastY + 10);
            autoTable(doc, {
                startY: lastY + 15, head: [['Метрика', 'Значение']], body: usersData, theme: 'grid',
                headStyles, bodyStyles
            });
            lastY = doc.lastAutoTable.finalY;
        }

        const contentData = [];
        if (selectedFields.content.totalProjects) contentData.push(['Всего объявлений', stats.totalProjects]);
        if (selectedFields.content.activeProjects) contentData.push(['Активных объявлений', stats.activeProjects]);
        if (selectedFields.content.soldProjects) contentData.push(['Проданных', stats.soldProjects]);
        if (selectedFields.content.totalComments) contentData.push(['Комментариев', stats.totalComments]);
        if (selectedFields.content.totalReviews) contentData.push(['Отзывов', stats.totalReviews]);

        if (contentData.length > 0) {
            doc.setFontSize(13); doc.setFont('Roboto', 'bold'); doc.setTextColor(0);
            doc.text('Контент и активность', 14, lastY + 15);
            autoTable(doc, {
                startY: lastY + 20, head: [['Метрика', 'Значение']], body: contentData, theme: 'grid',
                headStyles, bodyStyles
            });
            lastY = doc.lastAutoTable.finalY;
        }

        const systemData = [];
        if (selectedFields.system.totalSalesVolume) systemData.push(['Объем продаж', `${stats.totalSalesVolume.toLocaleString('ru-RU')} BYN`]);
        if (selectedFields.system.totalApplications) systemData.push(['Всего заявок', stats.totalApplications]);
        if (selectedFields.system.totalReports) systemData.push(['Всего жалоб', stats.totalReports]);
        if (selectedFields.system.openReports) systemData.push(['Открытых жалоб', stats.openReports]);

        if (systemData.length > 0) {
            doc.setFontSize(13); doc.setFont('Roboto', 'bold'); doc.setTextColor(0);
            doc.text('Системные показатели', 14, lastY + 15);
            autoTable(doc, {
                startY: lastY + 20, head: [['Метрика', 'Значение']], body: systemData, theme: 'striped',
                headStyles, bodyStyles
            });
            lastY = doc.lastAutoTable.finalY;
        }

        addHeaderAndFooter();

        const pageCount = doc.internal.getNumberOfPages();
        doc.setPage(pageCount);

        const signatureY = doc.internal.pageSize.getHeight() - 40;
        doc.setFontSize(10); doc.setFont('Roboto', 'normal'); doc.setTextColor(0);

        doc.text('Печать:', 14, signatureY);
        doc.text('Подпись:', 120, signatureY);
        doc.setDrawColor(0);
        doc.line(138, signatureY, 190, signatureY);

        doc.save(`admin_report_${date.replace(/[:\s]/g, '_')}.pdf`);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Генерация отчета администратора">
            <p className="settings-description">Выберите метрики для включения в официальный отчет.</p>
            <div className="report-checkbox-list">
                {Object.keys(selectedFields).map(section => (
                    <div key={section} className="report-checkbox-section">
                        <div className="report-section-header" onClick={() => toggleSection(section)}>
                            <label className="report-checkbox-label--main" onClick={(e) => e.stopPropagation()}>
                                <input ref={refs[section]} type="checkbox" name={section} checked={selectedFields[section].isChecked} onChange={handleSelectionChange} />
                                {section === 'users' ? 'Пользователи' : section === 'content' ? 'Контент' : 'Система и финансы'}
                            </label>
                            <div className={`report-section-toggle ${!selectedFields[section].isExpanded ? 'collapsed' : ''}`}></div>
                        </div>
                        <div className={`report-checkbox-list--nested ${selectedFields[section].isExpanded ? 'expanded' : 'collapsed'}`}>
                            {Object.keys(fieldLabels[section]).map(field => (
                                <label key={field}>
                                    <input type="checkbox" name={`${section}.${field}`} checked={selectedFields[section][field] || false} onChange={handleSelectionChange} />
                                    {fieldLabels[section][field]}
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="modal-actions">
                <button className="cta-button primary" onClick={generatePdf}>Скачать PDF</button>
                <button className="cta-button secondary" onClick={onClose}>Отмена</button>
            </div>
        </Modal>
    );
};

export default AdminReportModal;