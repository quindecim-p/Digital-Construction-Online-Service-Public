import React, { useState, useEffect, useRef } from 'react';
import Modal from './Modal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { robotoNormal } from '../fonts/roboto-normal';
import { robotoBold } from '../fonts/roboto-bold';

const fieldLabels = {
    summary: {
        totalProjects: 'Всего объектов в портфолио',
        totalViews: 'Суммарно просмотров',
        averageRating: 'Средний рейтинг',
        soldProjectsCount: 'Объектов продано',
        totalSoldAmount: 'Продано на сумму',
        averageSoldPrice: 'Средняя цена продажи',
    },
    applications: {
        totalApplications: 'Всего получено заявок',
        pendingApplications: 'В обработке',
        approvedApplications: 'Одобрено',
        rejectedApplications: 'Отклонено',
        closedApplications: 'Закрыто',
    },
    projects: {
        inSale: 'Объектов в продаже',
        underConstruction: 'Объектов строится',
        soldTotal: 'Всего продано (статус)',
        conversionRate: 'Конверсия (просмотры в заявки)',
        mostViewed: 'Самый просматриваемый',
    }
};

const ReportModal = ({ isOpen, onClose, stats, currentUser }) => {
    const [selectedFields, setSelectedFields] = useState({
        summary: { isChecked: true, isExpanded: true, totalProjects: true, totalViews: true, averageRating: true, soldProjectsCount: true, totalSoldAmount: true, averageSoldPrice: true },
        applications: { isChecked: true, isExpanded: true, totalApplications: true, pendingApplications: true, approvedApplications: true, rejectedApplications: true, closedApplications: true },
        projects: { isChecked: true, isExpanded: true, inSale: true, underConstruction: true, soldTotal: true, conversionRate: true, mostViewed: true },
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

    const summaryRef = useRef(null);
    const applicationsRef = useRef(null);
    const projectsRef = useRef(null);
    
    const refs = React.useMemo(() => ({ summary: summaryRef, applications: applicationsRef, projects: projectsRef }), []);

    useEffect(() => {
        for (const section in selectedFields) {
            const items = { ...selectedFields[section] };
            delete items.isChecked;
            delete items.isExpanded;
            const allItems = Object.values(items);
            const checkedCount = allItems.filter(Boolean).length;

            const ref = refs[section].current;
            if (ref) {
                ref.indeterminate = checkedCount > 0 && checkedCount < allItems.length;
            }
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
                delete items.isChecked;
                delete items.isExpanded;
                const allItems = Object.values(items);
                currentSection.isChecked = allItems.every(Boolean);
            } else { 
                currentSection.isChecked = checked;
                Object.keys(currentSection).forEach(key => {
                    if (key !== 'isExpanded') currentSection[key] = checked;
                });
            }
            newState[section] = currentSection;
            return newState;
        });
    };

    const toggleSection = (sectionName) => {
        setSelectedFields(prev => ({
            ...prev,
            [sectionName]: {
                ...prev[sectionName],
                isExpanded: !prev[sectionName].isExpanded
            }
        }));
    };

    const generatePdf = () => {
        const doc = new jsPDF();
        const date = new Date().toLocaleString('ru-RU');

        doc.addFileToVFS('Roboto-Regular.ttf', robotoNormal);
        doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
        doc.addFileToVFS('Roboto-Bold.ttf', robotoBold);
        doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
        
        doc.setFont('Roboto', 'normal');

        const headStyles = { font: 'Roboto', fontStyle: 'bold', fillColor: [38, 50, 56], textColor: 255 };
        const bodyStyles = { font: 'Roboto', fontStyle: 'normal', textColor: 0 };
        
        const addHeaderAndFooter = () => {
             const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                
                doc.setFontSize(18);
                doc.setFont('Roboto', 'bold'); 
                doc.setTextColor(0);
                doc.text('Статистический отчет', 14, 20);
                
                doc.setDrawColor(0);
                doc.line(14, 24, 196, 24);

                const footerText = `Сформировано: ${date} | Подрядчик: ${currentUser.login} | Стр. ${i} из ${pageCount}`;
                doc.setFontSize(9);
                doc.setFont('Roboto', 'normal'); 
                doc.setTextColor(0);
                doc.text(footerText, 14, doc.internal.pageSize.getHeight() - 10);
            }
        };

        doc.setFontSize(11);
        doc.setTextColor(0);
        doc.text(`Подрядчик: ${currentUser.firstName} ${currentUser.lastName} (${currentUser.login})`, 14, 35);
        
        let lastTableY = 40;

        const summaryData = [];
        if (selectedFields.summary.totalProjects) summaryData.push(['Всего объектов в портфолио', stats.totalProjects]);
        if (selectedFields.summary.totalViews) summaryData.push(['Суммарно просмотров', stats.totalViews]);
        if (selectedFields.summary.averageRating) summaryData.push(['Средний рейтинг', `${stats.averageRating.toFixed(1)} / 5.0`]);
        if (selectedFields.summary.soldProjectsCount) summaryData.push(['Объектов продано', stats.soldProjectsCount]);
        if (selectedFields.summary.totalSoldAmount) summaryData.push(['Продано на сумму', `${stats.totalSoldAmount.toLocaleString('ru-RU')} BYN`]);
        if (selectedFields.summary.averageSoldPrice) summaryData.push(['Средняя цена продажи', `${stats.averageSoldPrice.toLocaleString('ru-RU')} BYN`]);

        if (summaryData.length > 0) {
            doc.setFontSize(13);
            doc.setFont('Roboto', 'bold');
            doc.setTextColor(0);
            doc.text('Общая сводка и финансовые показатели', 14, lastTableY + 8);
            autoTable(doc, {
                startY: lastTableY + 12,
                head: [['Показатель', 'Значение']], body: summaryData, theme: 'grid',
                headStyles, bodyStyles, columnStyles: { 0: { fontStyle: 'bold' } }
            });
            lastTableY = doc.lastAutoTable.finalY;
        }

        const applicationsData = [];
        if (selectedFields.applications.totalApplications) applicationsData.push(['Всего получено заявок', stats.totalApplications]);
        if (selectedFields.applications.pendingApplications) applicationsData.push(['В обработке', stats.pendingApplications]);
        if (selectedFields.applications.approvedApplications) applicationsData.push(['Одобрено', stats.approvedApplications]);
        if (selectedFields.applications.rejectedApplications) applicationsData.push(['Отклонено', stats.rejectedApplications]);
        if (selectedFields.applications.closedApplications) applicationsData.push(['Закрыто', stats.closedApplications]);

        if (applicationsData.length > 0) {
            doc.setFontSize(13);
            doc.setFont('Roboto', 'bold');
            doc.setTextColor(0);
            doc.text('Аналитика по заявкам', 14, lastTableY + 15);
            autoTable(doc, {
                startY: lastTableY + 19,
                head: [['Статус заявки', 'Количество']], body: applicationsData, theme: 'striped',
                headStyles, bodyStyles, columnStyles: { 0: { fontStyle: 'bold' } }
            });
            lastTableY = doc.lastAutoTable.finalY;
        }
        
        const projectsData = [];
        if (selectedFields.projects.inSale) projectsData.push(['В продаже', stats.totalProjects - stats.soldProjectsCount - stats.projectsUnderConstruction]);
        if (selectedFields.projects.underConstruction) projectsData.push(['Строится', stats.projectsUnderConstruction]);
        if (selectedFields.projects.soldTotal) projectsData.push(['Продано', stats.soldProjectsCount]);
        if (selectedFields.projects.conversionRate) projectsData.push(['Конверсия (просмотры в заявки)', `${stats.conversionRate.toFixed(2)} %`]);
        if (selectedFields.projects.mostViewed) projectsData.push(['Самый просматриваемый', `${stats.mostViewedProjectTitle} (${stats.mostViewedProjectViews} п.)`]);

        if(projectsData.length > 0) {
            doc.setFontSize(13);
            doc.setFont('Roboto', 'bold');
            doc.setTextColor(0);
            doc.text('Аналитика по объектам', 14, lastTableY + 15);
             autoTable(doc, {
                startY: lastTableY + 19,
                head: [['Статус / Показатель', 'Значение']], body: projectsData, theme: 'grid',
                headStyles, bodyStyles, columnStyles: { 0: { fontStyle: 'bold' } }
            });
            lastTableY = doc.lastAutoTable.finalY;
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

        doc.save(`report-${currentUser.login}-${date}.pdf`);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Формирование отчета">
            <p className="settings-description">Выберите данные, которые хотите включить в PDF-отчет.</p>
            <div className="report-checkbox-list">
                {Object.keys(selectedFields).map(section => (
                    <div key={section} className="report-checkbox-section">
                        <div className="report-section-header" onClick={() => toggleSection(section)}>
                            <label className="report-checkbox-label--main" onClick={(e) => e.stopPropagation()}>
                                <input
                                    ref={refs[section]} type="checkbox" name={section}
                                    checked={selectedFields[section].isChecked} onChange={handleSelectionChange}
                                />
                                {section === 'summary' ? 'Общая сводка и финансы' : section === 'applications' ? 'Аналитика по заявкам' : 'Аналитика по объектам'}
                            </label>
                            <div className={`report-section-toggle ${!selectedFields[section].isExpanded ? 'collapsed' : ''}`}></div>
                        </div>
                        <div className={`report-checkbox-list--nested ${selectedFields[section].isExpanded ? 'expanded' : 'collapsed'}`}>
                            {Object.keys(fieldLabels[section]).map(field => (
                                <label key={field}>
                                    <input
                                        type="checkbox" name={`${section}.${field}`}
                                        checked={selectedFields[section][field] || false} onChange={handleSelectionChange}
                                    />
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

export default ReportModal;