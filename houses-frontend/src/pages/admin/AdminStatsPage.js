import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAdminStatistics } from '../../services/apiService';
import AdminReportModal from '../../components/AdminReportModal';
import { 
    FaUsers, FaBan, FaHome, FaComments, 
    FaStar, FaMoneyBillWave, FaExclamationTriangle, FaClipboardList, FaCheckCircle
} from 'react-icons/fa';
import { 
    Tooltip, ResponsiveContainer, 
    PieChart, Pie, Cell, Legend
} from 'recharts';

const StatCard = ({ icon, title, value, unit }) => (
    <div className="stat-card">
        <div className="stat-card__icon">{icon}</div>
        <div className="stat-card__info">
            <span className="stat-card__value">{value} {unit}</span>
            <span className="stat-card__title">{title}</span>
        </div>
    </div>
);

const AdminStatsPage = () => {
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const { currentUser } = useAuth();

    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getAdminStatistics();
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

    if (isLoading) return <div className="loading-spinner"></div>;
    if (!stats) return <div className="container-wide page-container"><h2 className="stats-section-title">Нет данных</h2></div>;

    const COLORS = {
        gold: '#E6B83A',
        teal: '#6aab9c',
        grey: '#A0A0A0',
        red: '#CF6679',
        blue: '#4a90e2'
    };

    const roleDistribution = [
        { name: 'Покупатели', value: stats.totalBuyers },
        { name: 'Риелторы', value: stats.totalSellers },
        { name: 'Админы', value: stats.totalAdmins }
    ];
    const COLORS_ROLES = [COLORS.blue, COLORS.gold, COLORS.grey];

    const projectStatusData = [
        { name: 'В продаже', value: stats.activeProjects, fill: COLORS.teal },
        { name: 'Строится', value: stats.projectsUnderConstruction, fill: COLORS.gold },
        { name: 'Продано', value: stats.soldProjects, fill: COLORS.grey }
    ];

    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Статистика</h1>
                <button onClick={() => setIsReportModalOpen(true)} className="cta-button primary">
                    Сформировать отчет
                </button>
            </div>

            <h2 className="stats-section-title">Пользователи и Активность</h2>
            <div className="stats-grid">
                <StatCard icon={<FaUsers />} title="Всего пользователей" value={stats.totalUsers} />
                <StatCard icon={<FaBan />} title="Заблокировано" value={stats.blockedUsers} />
            </div>

            <div className="chart-row-split">
                <div className="chart-container">
                    <h3>Распределение ролей</h3>
                    {/* ИЗМЕНЕНИЕ: height="100%" чтобы график занял всю высоту карточки */}
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie 
                                data={roleDistribution} 
                                dataKey="value" 
                                nameKey="name" 
                                cx="50%" cy="50%" 
                                outerRadius={80} 
                            >
                                {roleDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS_ROLES[index % COLORS_ROLES.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{backgroundColor: '#1E1E1E', border: '1px solid #333', color: '#fff'}}
                                itemStyle={{color: '#fff'}}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-container">
                    <h3>Статистика жалоб (Reports)</h3>
                    {/* Удален inline style, теперь управляется через CSS .chart-container .stats-grid */}
                    <div className="stats-grid">
                        <StatCard icon={<FaExclamationTriangle />} title="Открытых жалоб" value={stats.openReports} />
                        <StatCard icon={<FaCheckCircle />} title="Всего решено" value={stats.resolvedReports} />
                    </div>
                </div>
            </div>

            <h2 className="stats-section-title">Контент и Финансы</h2>
            <div className="stats-grid">
                <StatCard icon={<FaHome />} title="Всего объектов" value={stats.totalProjects} />
                <StatCard icon={<FaClipboardList />} title="Всего заявок" value={stats.totalApplications} />
                <StatCard icon={<FaCheckCircle />} title="Заявок одобрено" value={stats.approvedApplications} />
            </div>

            <div className="chart-container" style={{marginBottom: '40px', height: '400px'}}>
                <h3>Аналитика объектов</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie 
                            data={projectStatusData} 
                            dataKey="value" 
                            nameKey="name"
                            cx="50%" cy="50%" 
                            outerRadius={100}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                             {projectStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Pie>
                        <Tooltip 
                             contentStyle={{backgroundColor: '#1E1E1E', border: '1px solid #333', color: '#fff'}}
                        />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            <div className="stats-grid">
                <StatCard icon={<FaMoneyBillWave />} title="Объем продаж" value={stats.totalSalesVolume.toLocaleString('ru-RU')} unit="BYN" />
                <StatCard icon={<FaComments />} title="Комментариев" value={stats.totalComments} />
                <StatCard icon={<FaStar />} title="Всего отзывов" value={stats.totalReviews} />
            </div>

            <AdminReportModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                stats={stats}
                currentUser={currentUser}
            />
        </div>
    );
};

export default AdminStatsPage;