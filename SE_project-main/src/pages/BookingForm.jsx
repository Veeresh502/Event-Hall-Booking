import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import { validateBookingTime, validateCapacity } from '../utils/validators';
import ImportantNoticeModal from '../components/booking/ImportantNoticeModal';
import auditoriumService from '../api/auditoriumService';
import bookingService from '../api/bookingService';
import './BookingForm.css';

const BookingForm = () => {
  const { hallId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [hall, setHall] = useState(null);
  const [formData, setFormData] = useState({
    event_name: '',
    organizer_name: '',
    start_time: '',
    end_time: '',
    expected_audience: '',
    booking_reason: '',
    equipment_needed: [],
    contact_number: '',
    contact_email: ''
  });
  const [approvalAuthority, setApprovalAuthority] = useState({
    hod: false,
    dean: false
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);           // submission loading
  const [initialLoading, setInitialLoading] = useState(true); // hall fetch loading
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);

  useEffect(() => {
    // start fetch but do not block rendering
    fetchHallDetails();
    if (user?.email) {
      setFormData(prev => ({
        ...prev,
        contact_email: user.email
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hallId, user]);

  const fetchHallDetails = async () => {
    setInitialLoading(true);
    try {
      if (!hallId) {
        setErrors({ general: 'Hall identifier missing from URL.' });
        return;
      }
      const data = await auditoriumService.getAuditoriumById(hallId);
      setHall(data || null);
    } catch (error) {
      console.error('Failed to fetch hall details:', error);
      setErrors(prev => ({ ...prev, general: error?.response?.data?.message || 'Failed to load hall details.' }));
    } finally {
      setInitialLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleEquipmentChange = (e) => {
    const { value, checked } = e.target;
    setFormData(prev => {
      const current = Array.isArray(prev.equipment_needed) ? prev.equipment_needed : [];
      if (checked) {
        return { ...prev, equipment_needed: [...current, value] };
      } else {
        return { ...prev, equipment_needed: current.filter(item => item !== value) };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    // Validate booking time
    const timeValidation = validateBookingTime(formData.start_time, formData.end_time);
    if (!timeValidation.valid) {
      setErrors({ general: timeValidation.error });
      setLoading(false);
      return;
    }

    // Validate capacity
    const capacityValidation = validateCapacity(
      parseInt(formData.expected_audience),
      hall?.capacity
    );
    if (!capacityValidation.valid) {
      setErrors({ expected_audience: capacityValidation.error });
      setLoading(false);
      return;
    }

    // Validate Approval Authority for Student/Faculty
    if ((user.role === 'student' || user.role === 'faculty') && !approvalAuthority.hod && !approvalAuthority.dean) {
      setErrors({ approvalAuthority: 'Please select an approval authority based on the event type.' });
      setLoading(false);
      return;
    }

    // Check for agreement (skip for super_admin)
    if (user.role !== 'super_admin' && !isAgreed) {
      setErrors({ agreement: 'You must agree to the Important Notice & Guidelines' });
      setLoading(false);
      return;
    }

    // Check for blocking overlaps
    try {
      const allBookings = await bookingService.getAllBookings();
      const newStart = new Date(formData.start_time);
      const newEnd = new Date(formData.end_time);

      const hasConflict = allBookings.some(b => {
        // Check only for the same hall and confirmed bookings
        if (parseInt(b.hall_id) !== parseInt(hallId) || b.status !== 'approved') return false;

        const bStart = new Date(b.start_time);
        const bEnd = new Date(b.end_time);

        // Check for overlap: (StartA < EndB) and (EndA > StartB)
        return newStart < bEnd && newEnd > bStart;
      });

      if (hasConflict) {
        setErrors({ general: 'This slot is already booked. Please choose a different time.' });
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error('Failed to check availability:', error);
      setErrors({ general: 'Failed to verify hall availability. Please try again.' });
      setLoading(false);
      return;
    }

    try {
      const bookingFormData = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'equipment_needed' && Array.isArray(formData[key])) {
          bookingFormData.append(key, formData[key].join(', '));
        } else {
          bookingFormData.append(key, formData[key]);
        }
      });
      bookingFormData.append('hall_id', hallId);
      bookingFormData.append('user_id', user.id);

      if (user.role === 'student' || user.role === 'faculty') {
        bookingFormData.append('approval_type', approvalAuthority.dean ? 'dean' : 'hod');
      } else if (user.role === 'dept_admin' || user.role === 'dean') {
        bookingFormData.append('approval_type', 'super_admin');
      }

      await bookingService.createBooking(bookingFormData);
      navigate('/dashboard');
    } catch (error) {
      setErrors({ general: error.response?.data?.message || 'Failed to create booking' });
    } finally {
      setLoading(false);
    }
  };

  const isSuperAdmin = user.role === 'super_admin';

  const handleAgree = () => {
    setIsAgreed(true);
    setIsNoticeOpen(false);
    setErrors({ ...errors, agreement: '' });
  };

  const handleCheckboxClick = (e) => {
    if (isAgreed) {
      e.preventDefault(); // Prevent unchecking
      return;
    }
    e.preventDefault(); // Prevent checking immediately
    setIsNoticeOpen(true);
  };

  // --- RENDER: show form immediately, but disable submit while hall data is loading ---
  return (
    <div>
      <Navbar />
      <div className="booking-form-page">
        <div className="form-header">
          <h1>
            Book {hall ? hall.name : (initialLoading ? 'Loading hall…' : 'Unknown Hall')}
            {/* small inline spinner */}
            {initialLoading && <span style={{ marginLeft: 12 }} className="inline-spinner" aria-hidden>⏳</span>}
          </h1>
          <p>Fill in the details to reserve this hall</p>
        </div>

        {errors.general && <div className="error-message">{errors.general}</div>}

        <form onSubmit={handleSubmit} className="booking-form card" aria-busy={initialLoading}>
          <Input
            label="Event Name"
            name="event_name"
            value={formData.event_name}
            onChange={handleChange}
            required
          />

          <Input
            label="Event Organizer Name / Club Name"
            name="organizer_name"
            value={formData.organizer_name}
            onChange={handleChange}
            required
          />

          {user.role === 'student' && (
            <Input
              label="Student's Department"
              name="Department"
              value={formData.Department}
              onChange={handleChange}
              required
            />
          )}

          <Input
            label="Start Date & Time"
            type="datetime-local"
            name="start_time"
            value={formData.start_time}
            onChange={handleChange}
            required
          />

          <Input
            label="End Date & Time"
            type="datetime-local"
            name="end_time"
            value={formData.end_time}
            onChange={handleChange}
            required
          />

          <Input
            label="Expected Audience"
            type="number"
            name="expected_audience"
            value={formData.expected_audience}
            onChange={handleChange}
            required
            error={errors.expected_audience}
          />

          <Input
            label="Booking Reason"
            type="textarea"
            name="booking_reason"
            value={formData.booking_reason}
            onChange={handleChange}
            required
          />

          <div className="input-group" style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: '2rem' }}>
            <label className="input-label" style={{ minWidth: '120px', paddingTop: '5px', position: 'static', pointerEvents: 'auto', fontWeight: '600', color: 'var(--text-white)' }}>Equipments</label>
            <div className="checkbox-group" style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '1.5rem', flex: 1 }}>
              {hall?.equipment && hall.equipment.length > 0 ? (
                hall.equipment.map((item, index) => (
                  <label key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', color: 'var(--text-white)' }}>
                    <input
                      type="checkbox"
                      value={item}
                      checked={formData.equipment_needed.includes(item)}
                      onChange={handleEquipmentChange}
                      style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary-color)' }}
                    />
                    {item}
                  </label>
                ))
              ) : (
                <p style={{ color: 'var(--text-gray)', fontStyle: 'italic' }}>No specific equipment listed for this hall.</p>
              )}
            </div>
          </div>

          <Input
            label="Contact Number"
            name="contact_number"
            value={formData.contact_number}
            onChange={handleChange}
            required
          />

          <Input
            label="Contact Email"
            type="email"
            name="contact_email"
            value={formData.contact_email}
            onChange={handleChange}
            required
          />

          {!isSuperAdmin && (user.role === 'student' || user.role === 'faculty') && (
            <div className="input-group checkbox-group" style={{ marginTop: '1.5rem', padding: '0', background: 'transparent', display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
              <label className="file-label" style={{ fontSize: '16px', fontWeight: '600', minWidth: 'fit-content', marginTop: '2px' }}>Approval Authority </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={approvalAuthority.dean}
                    onChange={(e) => {
                      setApprovalAuthority({ dean: e.target.checked, hod: !e.target.checked });
                      if (errors.approvalAuthority) setErrors({ ...errors, approvalAuthority: '' });
                    }}
                    style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary-color)' }}
                  />
                  <span style={{ color: 'var(--text-dark)', fontSize: '15px' }}>Send for Dean's Approval (College Level Event)</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={approvalAuthority.hod}
                    onChange={(e) => {
                      setApprovalAuthority({ hod: e.target.checked, dean: !e.target.checked });
                      if (errors.approvalAuthority) setErrors({ ...errors, approvalAuthority: '' });
                    }}
                    style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--primary-color)' }}
                  />
                  <span style={{ color: 'var(--text-dark)', fontSize: '15px' }}>Send for HOD Approval (Department Level Event)</span>
                </label>
              </div>
              {errors.approvalAuthority && <div className="error-text" style={{ marginTop: '0.5rem' }}>{errors.approvalAuthority}</div>}
            </div>
          )}

          {!isSuperAdmin && (
            <div className="input-group checkbox-group" style={{ marginTop: '2rem', padding: '1rem', background: 'var(--bg-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input
                  type="checkbox"
                  checked={isAgreed}
                  onChange={() => { }} // Handled by onClick
                  onClick={handleCheckboxClick}
                  style={{ width: '1.2rem', height: '1.2rem', cursor: isAgreed ? 'default' : 'pointer' }}
                  id="agreement-checkbox"
                />
                <label htmlFor="agreement-checkbox" style={{ fontWeight: '500', color: 'var(--text-dark)', cursor: isAgreed ? 'default' : 'pointer' }}>
                  I have read and agree to the{' '}
                  <span
                    style={{ color: 'var(--primary-color)', textDecoration: 'underline', cursor: 'pointer' }}
                    onClick={(e) => {
                      e.preventDefault();
                      setIsNoticeOpen(true);
                    }}
                  >
                    Important Notice & Guidelines
                  </span>
                </label>
              </div>
              {errors.agreement && <div className="error-text" style={{ marginTop: '0.5rem' }}>{errors.agreement}</div>}
            </div>
          )}

          <div className="form-actions">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || initialLoading}>
              {loading ? 'Submitting...' : (initialLoading ? 'Loading hall...' : 'Submit Booking')}
            </Button>
          </div>
        </form>
      </div>

      <ImportantNoticeModal
        isOpen={isNoticeOpen}
        onClose={() => setIsNoticeOpen(false)}
        onAgree={handleAgree}
      />
    </div>
  );
};

export default BookingForm;
