import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import AuditoriumCard from '../components/auditoriums/AuditoriumCard';
import auditoriumService from '../api/auditoriumService';
import './Auditoriums.css';

const Auditoriums = () => {
  const { user } = useAuth();
  const [auditoriums, setAuditoriums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAuditoriums();
  }, []);

  const fetchAuditoriums = async () => {
    try {
      const data = await auditoriumService.getAllAuditoriums();
      setAuditoriums(data);
    } catch (error) {
      console.error('Failed to fetch auditoriums:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAuditoriums = auditoriums.filter(hall => {
    if (filter === 'all') return true;
    return hall.type === filter;
  });

  return (
    <div>
      <Navbar />
      <div className="auditoriums-page">
        <div className="page-header">
          <div>
            <h1>Auditoriums & Seminar Halls</h1>
            <p>Browse and book available halls for your events</p>
          </div>
        </div>

        {/* Filters */}
        <div className="filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Halls
          </button>
          <button
            className={`filter-btn ${filter === 'auditorium' ? 'active' : ''}`}
            onClick={() => setFilter('auditorium')}
          >
            Auditoriums
          </button>
          {user?.role !== 'external' && (
            <button
              className={`filter-btn ${filter === 'seminar_hall' ? 'active' : ''}`}
              onClick={() => setFilter('seminar_hall')}
            >
              Seminar Halls
            </button>
          )}
        </div>

        {/* Halls Grid */}
        {loading ? (
          <div className="spinner"></div>
        ) : filteredAuditoriums.length === 0 ? (
          <div className="empty-state">
            <p>No halls available at the moment.</p>
          </div>
        ) : (
          <div className="auditoriums-grid">
            {filteredAuditoriums.map((hall) => (
              <AuditoriumCard key={hall.id} hall={hall} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Auditoriums;
