import React, { useState } from 'react';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Select from '../UI/Select';
import './AddHallModal.css';

const AddHallModal = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'seminar_hall',
    capacity: '',
    location: '',
    department: '',
    equipment: '',
    external_bookable: false
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setImageFile(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('type', formData.type);
      data.append('capacity', formData.capacity);
      data.append('location', formData.location);
      data.append('department', formData.department);

      // Convert comma-separated string to JSON array string
      const equipmentArray = formData.equipment
        ? formData.equipment.split(',').map(item => item.trim()).filter(item => item)
        : [];
      data.append('equipment', JSON.stringify(equipmentArray));

      data.append('external_bookable', formData.external_bookable);

      if (imageFile) {
        data.append('image', imageFile);
      }

      await onAdd(data);
      onClose();
      // Reset form
      setFormData({
        name: '',
        type: 'seminar_hall',
        capacity: '',
        location: '',
        department: '',
        equipment: '',
        external_bookable: false
      });
      setImageFile(null);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to add hall');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content add-hall-modal card">
        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Add New Hall</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="add-hall-form">
          <Input
            label="Hall Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <div className="form-row">
            <div className="form-group">
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="seminar_hall">Seminar Hall</option>
                <option value="auditorium">Auditorium</option>
              </select>
            </div>

            <Input
              label="Capacity"
              type="number"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              required
              min="1"
            />
          </div>

          <Input
            label="Location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <Input
            label="Department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
          />

          <Input
            label="Equipment (comma separated)"
            name="equipment"
            value={formData.equipment}
            onChange={handleChange}
            required
          />

          <div className="input-group">
            <label className="file-label">
              Hall Image <span style={{ color: 'var(--text-gray)', fontSize: '12px' }}>(JPG, PNG - Max 5MB)</span>
            </label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="file-input"
              required
            />
            {imageFile && <p className="file-name">✓ {imageFile.name}</p>}
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="external_bookable"
                checked={formData.external_bookable}
                onChange={handleChange}
              />
              Available for External Booking
            </label>
          </div>

          <div className="form-actions">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Hall'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddHallModal;
