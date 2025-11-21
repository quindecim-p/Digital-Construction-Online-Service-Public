import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getSellerStatistics } from '../../services/apiService';
import ReportModal from '../../components/ReportModal';
import { FaHome, FaEye, FaStar, FaFileSignature, FaCheckCircle, FaTimesCircle, FaHourglassHalf, FaMoneyBillWave, FaChartLine, FaBullseye, FaHammer, FaLock } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const StatCard = ({ icon, title, value, unit, className }) => (
    <div className={`stat-card ${className || ''}`}>
        <div className="stat-card__icon">{icon}</div>
        <div className="stat-card__info">
            <span className="stat-card__value">{value} {unit}</span>
            <span className="stat-card__title">{title}</span>
        </div>
    </div>
);

const SellerStatsPage = () => {
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const { currentUser } = useAuth();

    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getSellerStatistics();
            setStats(response.data);
        } catch (error) {
            console.error("Не удалось загрузить статистику", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    if (isLoading) {
        return <div className="loading-spinner"></div>;
    }

    if (!stats || stats.totalProjects === 0) {
        return (
            <div className="container-wide page-container">
                 <div className="profile-header">
                    <h1>Статистика</h1>
                 </div>
                 <div className="empty-state">
                     <h3>Данных для статистики пока нет</h3>
                     <p>Добавьте объекты и получайте заявки, чтобы увидеть здесь подробную аналитику.</p>
                 </div>
            </div>
        );
    }
    
    const applicationData = [
        { name: 'В обработке', value: stats.pendingApplications, fill: '#D4AF37' },
        { name: 'Одобрено', value: stats.approvedApplications, fill: '#6aab9c' },
        { name: 'Отклонено', value: stats.rejectedApplications, fill: '#CF6679' },
        { name: 'Закрыто', value: stats.closedApplications, fill: '#A0A0A0' }
    ];
    
    const projectStatusData = [
        { name: 'В продаже', value: stats.totalProjects - stats.soldProjectsCount - stats.projectsUnderConstruction },
        { name: 'Строится', value: stats.projectsUnderConstruction },
        { name: 'Продано', value: stats.soldProjectsCount },
    ];

    const COLORS = ['#6aab9c', '#D4AF37', '#A0A0A0'];

    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Статистика</h1>
                <button onClick={() => setIsReportModalOpen(true)} className="cta-button primary">
                    Сформировать отчет
                </button>
            </div>

            <h2 className="stats-section-title">Общая сводка</h2>
            <div className="stats-grid">
                <StatCard icon={<FaHome />} title="Всего объектов в портфолио" value={stats.totalProjects} />
                <StatCard icon={<FaEye />} title="Суммарно просмотров" value={stats.totalViews} />
                <StatCard icon={<FaStar />} title="Средний рейтинг" value={stats.averageRating.toFixed(1)} unit="/ 5.0" />
            </div>

            <h2 className="stats-section-title">Финансовые показатели</h2>
            <div className="stats-grid">
                <StatCard icon={<FaMoneyBillWave />} title="Объектов продано" value={stats.soldProjectsCount} className="highlight" />
                <StatCard icon={<FaChartLine />} title="На сумму" value={stats.totalSoldAmount.toLocaleString('ru-RU')} unit="BYN" className="highlight" />
                <StatCard icon={<FaBullseye />} title="Средняя цена продажи" value={stats.averageSoldPrice.toLocaleString('ru-RU')} unit="BYN" className="highlight" />
            </div>

            <h2 className="stats-section-title">Аналитика заявок</h2>
            <div className="stats-grid applications-grid">
                <StatCard icon={<FaFileSignature />} title="Всего получено заявок" value={stats.totalApplications} />
                <StatCard icon={<FaHourglassHalf />} title="В обработке" value={stats.pendingApplications} />
                <StatCard icon={<FaCheckCircle />} title="Одобрено" value={stats.approvedApplications} />
                <StatCard icon={<FaTimesCircle />} title="Отклонено" value={stats.rejectedApplications} />
                <StatCard icon={<FaLock />} title="Закрыто" value={stats.closedApplications} />
            </div>

            <div className="chart-container applications-chart-container">
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={applicationData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <XAxis dataKey="name" stroke="var(--secondary-text)" />
                        <YAxis hide />
                        <Tooltip cursor={{fill: 'var(--surface-color)'}} contentStyle={{backgroundColor: '#FFFFFF', color: '#000000', border: '1px solid var(--border-color)'}}
                        formatter={(value) => [value, 'Количество']}
                        />
                        <Bar dataKey="value" barSize={40}>
                            {applicationData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <h2 className="stats-section-title">Аналитика объектов</h2>
            <div className="object-analytics-grid">
                <div className="chart-container">
                     <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={projectStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                {projectStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                             <Tooltip contentStyle={{backgroundColor: '#FFFFFF', color: '#000000', border: '1px solid var(--border-color)'}} />
                             <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="stats-subgrid">
                    <StatCard icon={<FaHammer />} title="Объектов в постройке" value={stats.projectsUnderConstruction} />
                    <StatCard icon={<FaChartLine />} title="Конверсия (просмотры в заявки)" value={stats.conversionRate.toFixed(2)} unit="%" />
                    {stats.mostViewedProjectTitle && (
                        <StatCard icon={<FaEye />} title={`Самый просматриваемый (${stats.mostViewedProjectViews} просмотров)`} value={stats.mostViewedProjectTitle} />
                    )}
                </div>
            </div>

             <ReportModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                stats={stats}
                currentUser={currentUser}
            />
        </div>
    );
};

export default SellerStatsPage;