import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getContacts } from '../services/apiService';
import ContactsEditModal from '../components/ContactsEditModal';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const ContactsPage = () => {
    const [contacts, setContacts] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const { currentUser } = useAuth();
    const isAdmin = currentUser?.role === 'ROLE_ADMIN';

    const fetchContacts = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getContacts();
            setContacts(response.data);
        } catch (error) {
            console.error("Не удалось загрузить контакты", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { fetchContacts(); }, [fetchContacts]);

    const position = [53.9045, 27.5615]; 

    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Наши контакты</h1>
                {isAdmin && (
                    <button 
                        onClick={() => setIsEditModalOpen(true)} 
                        className="cta-button primary"
                    >
                        Редактировать
                    </button>
                )}
            </div>

            {isLoading ? <div className="loading-spinner"></div> : (
                <div className="contacts-layout">
                    <div className="contact-details">
                        <div className="contact-item">
                            <h3>Адрес</h3>
                            <p>{contacts.CONTACTS_ADDRESS || 'Загрузка...'}</p>
                        </div>
                        <div className="contact-item">
                            <h3>Телефон</h3>
                            <a href={`tel:${contacts.CONTACTS_PHONE}`}>{contacts.CONTACTS_PHONE || 'Загрузка...'}</a>
                        </div>
                        <div className="contact-item">
                            <h3>Email</h3>
                            <a href={`mailto:${contacts.CONTACTS_EMAIL}`}>{contacts.CONTACTS_EMAIL || 'Загрузка...'}</a>
                        </div>
                    </div>
                    <div className="contact-map">
                        <MapContainer center={position} zoom={13} scrollWheelZoom={false} attributionControl={false}>
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            <Marker position={position}><Popup>{contacts.CONTACTS_ADDRESS}</Popup></Marker>
                        </MapContainer>
                    </div>
                </div>
            )}

            {isAdmin && (
                <ContactsEditModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    initialContacts={contacts}
                    onSave={fetchContacts}
                />
            )}
        </div>
    );
};

export default ContactsPage;