import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../UI/Button';
import './AuditoriumCard.css';

const AuditoriumCard = ({ hall }) => {
  const { user } = useAuth();
  const isAdmin = ['dept_admin', 'super_admin', 'dean', 'infocell'].includes(user?.role);

  return (
    <div className="auditorium-card">
      <div className="auditorium-image">
        <img
          src={hall.image_url || '/assets/placeholder-hall.jpg'}
          alt={hall.name}
        />
        <span className="hall-type-badge">
          {hall.type === 'auditorium' ? '🏛️ Auditorium' : '🏫 Seminar Hall'}
        </span>
      </div>

      <div className="auditorium-content">
        <h3>{hall.name}</h3>
        {hall.department && (
          <p className="hall-department">{hall.department}</p>
        )}

        <div className="hall-details">
          <div className="detail-item">
            <span className="detail-icon">👥</span>
            <span>Capacity: {hall.capacity}</span>
          </div>
          {hall.location && (
            <div className="detail-item">
              <span className="detail-icon">📍</span>
              <span>{hall.location}</span>
            </div>
          )}
        </div>

        {hall.equipment && hall.equipment.length > 0 && (
          <div className="hall-equipment">
            {hall.equipment.slice(0, 3).map((item, index) => (
              <span key={index} className="equipment-tag">{item}</span>
            ))}
            {hall.equipment.length > 3 && (
              <span className="equipment-tag">+{hall.equipment.length - 3}</span>
            )}
          </div>
        )}

        <div className="card-actions">
          {isAdmin && (
            <Link to={`/auditoriums/${hall.id}`}>
              <Button variant="secondary" fullWidth>View Details</Button>
            </Link>
          )}
          <Link to={`/bookings/new/${hall.id}`}>
            <Button fullWidth>Book Now</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AuditoriumCard;
