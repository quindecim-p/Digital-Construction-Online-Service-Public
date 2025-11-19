import React, { useState, useEffect, useCallback } from 'react';
import { getAdminReports, resolveReport } from '../../services/apiService';

const ReportCard = ({ report, onResolve }) => {
    return (
        <div className="report-card">
            <div className="report-card__header">
                <span className="report-card__author">От: {report.authorLogin}</span>
                <span className="report-card__date">{new Date(report.createdAt).toLocaleString('ru-RU')}</span>
            </div>
            <p className="report-card__content">{report.content}</p>
            {report.status === 'OPEN' && (
                <div className="report-card__actions">
                    <button onClick={() => onResolve(report.id)} className="cta-button primary small">
                        Пометить как исправленное
                    </button>
                </div>
            )}
             {report.status === 'RESOLVED' && (
                <p className="report-card__resolved">Исправлено: {new Date(report.resolvedAt).toLocaleString('ru-RU')}</p>
            )}
        </div>
    );
};

const AdminReportsPage = () => {
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('OPEN');

    const fetchReports = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getAdminReports(activeTab);
            setReports(response.data);
        } catch (error) {
            console.error("Не удалось загрузить сообщения", error);
        } finally {
            setIsLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const handleResolve = async (reportId) => {
        try {
            await resolveReport(reportId);
            fetchReports();
        } catch (error) {
            alert('Не удалось изменить статус сообщения.');
        }
    };

    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Сообщения о проблемах</h1>
            </div>

            <div className="reports-controls">
                <div className="tabs-reports">
                    <button className={`tab-button ${activeTab === 'OPEN' ? 'active' : ''}`} onClick={() => setActiveTab('OPEN')}>В обработке</button>
                    <button className={`tab-button ${activeTab === 'RESOLVED' ? 'active' : ''}`} onClick={() => setActiveTab('RESOLVED')}>Обработанные</button>
                </div>
            </div>

            <div className="reports-list">
                {isLoading ? <div className="loading-spinner"></div>
                : reports.length > 0 ? (
                    reports.map(report => <ReportCard key={report.id} report={report} onResolve={handleResolve} />)
                ) : (
                    <div className="empty-state">
                        <h3>Здесь пока нет сообщений</h3>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminReportsPage;