import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { getAdminUsers, deleteUser, blockUser, unblockUser, updateUserByAdmin, createUserByAdmin } from '../../services/apiService'; 
import { useAuth } from '../../context/AuthContext'; 
import Modal from '../../components/Modal';

const ActionsDropdown = ({ user, isDisabled, onEdit, onBlock, onUnblock, onDelete }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);
    
    const handleAction = (action) => () => {
        action();
        setIsOpen(false);
    };

    return (
        <div className="profile-dropdown" ref={dropdownRef}>
            <button className="table-button" onClick={() => setIsOpen(!isOpen)} disabled={isDisabled}>
                Управление
            </button>
            {isOpen && (
                <div className="dropdown-menu">
                    <button className="dropdown-item" onClick={handleAction(onEdit)}>Редактировать</button>
                    <div className="dropdown-divider"></div>
                    {!user.locked ? (
                        <button className="dropdown-item dropdown-item-warning" onClick={handleAction(onBlock)}>Заблокировать</button>
                    ) : (
                        <button className="dropdown-item dropdown-item-success" onClick={handleAction(onUnblock)}>Разблокировать</button>
                    )}
                    <button className="dropdown-item dropdown-item-danger" onClick={handleAction(onDelete)}>Удалить</button>
                </div>
            )}
        </div>
    );
};


const AdminUsersPage = () => { 
    const { currentUser, isLoading: isAuthLoading, logout } = useAuth();

    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'ASC' });
    const [modalState, setModalState] = useState({ type: null, user: null });
    const [editFormData, setEditFormData] = useState(null);
    const [modalError, setModalError] = useState('');
    const [createFormData, setCreateFormData] = useState({
        login: '', email: '', password: '', firstName: '', lastName: '', phoneNumber: '', role: 'ROLE_BUYER', companyName: '', realtorInfo: ''
    });

    useEffect(() => {
        if (isAuthLoading || !currentUser) return;

        const fetchAllUsers = async () => {
            setIsLoading(true);
            try {
                const params = { search: searchTerm, role: activeTab, sort: sortConfig.key, direction: sortConfig.direction };
                const response = await getAdminUsers(params);
                setUsers(response.data);
            } catch (err) {
                setError('Не удалось загрузить список пользователей');
            } finally {
                setIsLoading(false);
            }
        };
        
        const timer = setTimeout(fetchAllUsers, 300);
        return () => clearTimeout(timer);

    }, [currentUser, isAuthLoading, searchTerm, activeTab, sortConfig]);

    const handleCloseModal = () => setModalState({ type: null, user: null });

    const performAction = useCallback(async (actionPromise) => {
        setModalError('');
        try {
            await actionPromise;
            if (currentUser) {
                const params = { search: searchTerm, role: activeTab, sort: sortConfig.key, direction: sortConfig.direction };
                const response = await getAdminUsers(params);
                setUsers(response.data);
            }
            if (modalState.type === 'delete' || modalState.type === 'block') {
                handleCloseModal();
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Произошла ошибка';
            if (modalState.type) setModalError(errorMessage);
            else setError(errorMessage);
        }
    }, [currentUser, modalState.type, searchTerm, activeTab, sortConfig]);

    const handleDelete = useCallback(() => {
        if (!modalState.user) return;
        performAction(deleteUser(modalState.user.id));
    }, [performAction, modalState.user]);

    const handleBlock = useCallback(() => {
        if (!modalState.user) return;
        performAction(blockUser(modalState.user.id));
    }, [performAction, modalState.user]);

    const handleEditSave = async (e) => {
        e.preventDefault();
        if (!modalState.user) return;
        setModalError('');
        try {
            const dataToSend = { ...editFormData, role: `ROLE_${editFormData.role}` };
            await updateUserByAdmin(modalState.user.id, dataToSend);
            handleCloseModal();
            const params = { search: searchTerm, role: activeTab, sort: sortConfig.key, direction: sortConfig.direction };
            const response = await getAdminUsers(params);
            setUsers(response.data);
            if (modalState.user.login === currentUser?.login) {
                logout(); 
            }
        } catch (error) {
            setModalError(error.response?.data?.message || 'Ошибка при обновлении');
        }
    };

    const handleCreateSave = async (e) => {
        e.preventDefault();
        setModalError('');
        try {
            await createUserByAdmin(createFormData);
            handleCloseModal();
            if (currentUser) {
                const params = { search: searchTerm, role: activeTab, sort: sortConfig.key, direction: sortConfig.direction };
                const response = await getAdminUsers(params);
                setUsers(response.data);
            }
        } catch (error) {
            setModalError(error.response?.data?.message || 'Ошибка при создании пользователя');
        }
    };

    const handleCreateChange = (e) => setCreateFormData({ ...createFormData, [e.target.name]: e.target.value });

    const handleActionRequest = useCallback((type, user) => () => {
    setError(null);

    if (type === 'add') {
        setModalError('');
        setModalState({ type: 'add', user: null });
        setCreateFormData({ 
            login: '', email: '', password: '', firstName: '', 
            lastName: '', phoneNumber: '', 
            role: 'ROLE_BUYER',
            companyName: '', realtorInfo: '' 
        });
        return;
    }

    const isSelf = user.login === currentUser?.login;
    const canManageAdmins = currentUser?.login.toLowerCase() === 'admin';
    const isTargetAdmin = user.role === 'ROLE_ADMIN';

    if ((type === 'delete' || type === 'block') && isSelf) {
        setError("Вы не можете заблокировать или удалить свой собственный аккаунт");
        return;
    }

    if (type === 'unblock') {
        if (isTargetAdmin && !canManageAdmins && !isSelf) {
             setError("Только супер-администратор (admin) может изменять другие аккаунты администраторов");
             return;
        }
        performAction(unblockUser(user.id));
        return;
    }

    if (isTargetAdmin && !canManageAdmins && !isSelf) {
        setError("Только супер-администратор (admin) может изменять другие аккаунты администраторов");
        return;
    }

    setModalError('');
    setModalState({ type, user });
    if (type === 'edit') {
        setEditFormData({ ...user, newPassword: '', role: user.role.replace('ROLE_', '') });
    }
}, [currentUser, performAction]);

    const handleEditChange = (e) => setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
    
    const handleSort = (key) => {
        let direction = 'ASC';
        if (sortConfig.key === key && sortConfig.direction === 'ASC') {
            direction = 'DESC';
        }
        setSortConfig({ key, direction });
    };

    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return ' ↕';
        return sortConfig.direction === 'ASC' ? ' ▲' : ' ▼';
    };

    if (isAuthLoading) {
        return (
            <div className="container page-container">
                <p style={{textAlign: 'center', fontSize: '1.2rem'}}>Проверка авторизации...</p>
            </div>
        );
    }
    
    if (!currentUser) {
       return <Navigate to="/login" replace />;
    }


    return (
        <div className="container page-container">
            <div className="profile-header">
                <h1>Управление пользователями</h1>
                <button className="cta-button primary" onClick={handleActionRequest('add', null)}>
                    Добавить пользователя
                </button>
            </div>
            {error && <p className="message error" style={{marginBottom: '1rem'}}>{error}</p>}
            
            <div className="controls-panel">
                <input type="text" placeholder="Поиск..." className="input-field" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <div className="tabs">
                    <button className={`tab-button ${activeTab === '' ? 'active' : ''}`} onClick={() => setActiveTab('')}>Все</button>
                    <button className={`tab-button ${activeTab === 'BUYER' ? 'active' : ''}`} onClick={() => setActiveTab('BUYER')}>Покупатели</button>
                    <button className={`tab-button ${activeTab === 'SELLER' ? 'active' : ''}`} onClick={() => setActiveTab('SELLER')}>Подрядчики</button>
                    <button className={`tab-button ${activeTab === 'ADMIN' ? 'active' : ''}`} onClick={() => setActiveTab('ADMIN')}>Админы</button>
                </div>
            </div>

            <div className={`admin-table-container ${isLoading ? 'loading' : ''}`}>
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('id')}>ID{getSortIndicator('id')}</th>
                                <th onClick={() => handleSort('login')}>Логин{getSortIndicator('login')}</th>
                                <th onClick={() => handleSort('contacts')}>Контакты{getSortIndicator('contacts')}</th>
                                {activeTab === 'SELLER' && <th>Компания</th>}
                                <th onClick={() => handleSort('registrationDate')}>Регистрация{getSortIndicator('registrationDate')}</th>
                                <th onClick={() => handleSort('lastLoginDate')}>Последний вход{getSortIndicator('lastLoginDate')}</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading && users.length === 0 ? ( <tr><td colSpan="8" style={{textAlign: 'center'}}>Загрузка пользователей...</td></tr> ) 
                            : users.length === 0 ? ( <tr><td colSpan="8" style={{textAlign: 'center'}}>Пользователи не найдены</td></tr> )
                            : users.map(user => {
                                const isSelf = user.login === currentUser.login;
                                const isSuperAdmin = currentUser.login.toLowerCase() === 'admin';
                                const isTargetAdmin = user.role === 'ROLE_ADMIN';
                                const isDisabled = isTargetAdmin && !isSelf && !isSuperAdmin;

                                return (
                                    <tr key={user.id} className={user.locked ? 'locked-row' : ''}>
                                        <td>{user.id}</td>
                                        <td>{user.login}</td>
                                        <td>
                                            <div className="user-contact-info">
                                                <span className="user-name">{user.firstName} {user.lastName}</span>
                                                <span className="user-email">{user.email}</span>
                                                <span className="user-phone">{user.phoneNumber}</span>
                                            </div>
                                        </td>
                                        {activeTab === 'SELLER' && (<td>{user.companyName ? <div className="realtor-info"><strong>{user.companyName}</strong>{user.realtorInfo && <p>{user.realtorInfo}</p>}</div> : <span className="text-muted">—</span>}</td>)}
                                        <td>{new Date(user.registrationDate).toLocaleDateString()}</td>
                                        <td>{user.lastLoginDate ? new Date(user.lastLoginDate).toLocaleString() : 'Никогда'}</td>
                                        <td>
                                            <ActionsDropdown 
                                                user={user} 
                                                isDisabled={isDisabled}
                                                onEdit={handleActionRequest('edit', user)}
                                                onBlock={handleActionRequest('block', user)}
                                                onUnblock={handleActionRequest('unblock', user)}
                                                onDelete={handleActionRequest('delete', user)}
                                            />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={modalState.type === 'add'} onClose={handleCloseModal} title="Создание нового пользователя">
                <form onSubmit={handleCreateSave} className="modal-form">
                    <div className="role-selector">
                        <label className={createFormData.role === 'ROLE_BUYER' ? 'active' : ''}>
                            <input type="radio" name="role" value="ROLE_BUYER" checked={createFormData.role === 'ROLE_BUYER'} onChange={handleCreateChange} />
                            Покупатель
                        </label>
                        <label className={createFormData.role === 'ROLE_SELLER' ? 'active' : ''}>
                            <input type="radio" name="role" value="ROLE_SELLER" checked={createFormData.role === 'ROLE_SELLER'} onChange={handleCreateChange} />
                            Подрядчик
                        </label>
                    </div>
                    <div className="input-group"><label className="input-label">Логин *</label><input type="text" name="login" value={createFormData.login} onChange={handleCreateChange} className="input-field" required /></div>
                    <div className="input-group"><label className="input-label">Пароль *</label><input type="password" name="password" value={createFormData.password} onChange={handleCreateChange} className="input-field" required /></div>
                    <div className="input-group-row">
                        <div className="input-group"><label className="input-label">Имя *</label><input type="text" name="firstName" value={createFormData.firstName} onChange={handleCreateChange} className="input-field" required /></div>
                        <div className="input-group"><label className="input-label">Фамилия *</label><input type="text" name="lastName" value={createFormData.lastName} onChange={handleCreateChange} className="input-field" required /></div>
                    </div>
                    <div className="input-group"><label className="input-label">Email *</label><input type="email" name="email" value={createFormData.email} onChange={handleCreateChange} className="input-field" required /></div>
                    <div className="input-group"><label className="input-label">Телефон *</label><input type="tel" name="phoneNumber" value={createFormData.phoneNumber} onChange={handleCreateChange} className="input-field" required placeholder="+375XXXXXXXXX"/></div>
                    
                    {createFormData.role === 'ROLE_SELLER' && (
                        <>
                            <div className="input-group"><label className="input-label">Компания *</label><input type="text" name="companyName" value={createFormData.companyName} onChange={handleCreateChange} className="input-field" required /></div>
                            <div className="input-group"><label className="input-label">Информация</label><textarea name="realtorInfo" value={createFormData.realtorInfo} onChange={handleCreateChange} className="input-field" rows="3"></textarea></div>
                        </>
                    )}

                    {modalError && <p className="message error">{modalError}</p>}
                    <div className="modal-actions">
                        <button type="submit" className="cta-button primary">Создать</button>
                        <button type="button" className="cta-button secondary" onClick={handleCloseModal}>Отмена</button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={modalState.type === 'delete'} onClose={handleCloseModal} title="Подтверждение удаления">
                <p>Вы уверены, что хотите навсегда удалить пользователя <strong>{modalState.user?.login}</strong>? Это действие необратимо.</p>
                {modalError && <p className="message error">{modalError}</p>}
                <div className="modal-actions">
                    <button className="cta-button danger" onClick={handleDelete}>Удалить</button>
                    <button className="cta-button secondary" onClick={handleCloseModal}>Отмена</button>
                </div>
            </Modal>

            <Modal isOpen={modalState.type === 'block'} onClose={handleCloseModal} title="Подтверждение блокировки">
                 <p>Вы уверены, что хотите заблокировать пользователя <strong>{modalState.user?.login}</strong>? Он не сможет войти в свой аккаунт.</p>
                {modalError && <p className="message error">{modalError}</p>}
                <div className="modal-actions">
                    <button className="cta-button danger" onClick={handleBlock}>Заблокировать</button>
                    <button className="cta-button secondary" onClick={handleCloseModal}>Отмена</button>
                </div>
            </Modal>

            <Modal isOpen={modalState.type === 'edit'} onClose={handleCloseModal} title={`Редактирование: ${modalState.user?.login}`}>
                {editFormData && <form onSubmit={handleEditSave} className="modal-form">
                    <div className="input-group"><label className="input-label">Логин</label><input type="text" name="login" value={editFormData.login} onChange={handleEditChange} className="input-field" /></div>
                    <div className="input-group-row">
                        <div className="input-group"><label className="input-label">Имя</label><input type="text" name="firstName" value={editFormData.firstName} onChange={handleEditChange} className="input-field" /></div>
                        <div className="input-group"><label className="input-label">Фамилия</label><input type="text" name="lastName" value={editFormData.lastName} onChange={handleEditChange} className="input-field" /></div>
                    </div>
                    <div className="input-group"><label className="input-label">Email</label><input type="email" name="email" value={editFormData.email} onChange={handleEditChange} className="input-field" /></div>
                    <div className="input-group"><label className="input-label">Телефон</label><input type="tel" name="phoneNumber" value={editFormData.phoneNumber} onChange={handleEditChange} className="input-field" /></div>
                    <div className="input-group"><label className="input-label">Роль</label>
                        <select name="role" value={editFormData.role} onChange={handleEditChange} className="input-field">
                            <option value="BUYER">Покупатель</option><option value="SELLER">Подрядчик</option><option value="ADMIN">Администратор</option>
                        </select>
                    </div>
                    {editFormData.role === 'SELLER' && <>
                        <div className="input-group"><label className="input-label">Компания</label><input type="text" name="companyName" value={editFormData.companyName || ''} onChange={handleEditChange} className="input-field" /></div>
                        <div className="input-group"><label className="input-label">Информация</label><textarea name="realtorInfo" value={editFormData.realtorInfo || ''} onChange={handleEditChange} className="input-field" rows="3"></textarea></div>
                    </>}
                    <div className="input-group"><label className="input-label">Новый пароль (оставьте пустым, чтобы не менять)</label><input type="password" name="newPassword" value={editFormData.newPassword} onChange={handleEditChange} className="input-field" /></div>
                    {modalError && <p className="message error">{modalError}</p>}
                    <div className="modal-actions">
                        <button type="submit" className="cta-button primary">Сохранить</button>
                        <button type="button" className="cta-button secondary" onClick={handleCloseModal}>Отмена</button>
                    </div>
                </form>}
            </Modal>
        </div>
    );
};

export default AdminUsersPage;