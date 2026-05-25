import React from 'react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import './ImportantNoticeModal.css';

const ImportantNoticeModal = ({ isOpen, onClose, onAgree }) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Important Notice (Please Read Carefully Before Booking)"
            size="large"
        >
            <div className="important-notice-content">
                <section>
                    <h3>1. Equipment Responsibility</h3>
                    <p>If any university equipment (audio system, projector, lighting, furniture, etc.) is damaged during the event, the event organizer and the respective Department HOD will be held responsible for the damage. Repair or replacement costs must be borne by the responsible parties.</p>
                </section>

                <section>
                    <h3>2. Approval Does NOT Guarantee Availability</h3>
                    <p>Even if your booking request is approved, the hall is not guaranteed to be available on the event day. Emergency events, university-level programs, VIP visits, or administrative decisions may override existing bookings. Please ensure you contact or meet the administrator in person at least one day before the event to confirm final availability.</p>
                </section>

                <section>
                    <h3>3. Auditorium Booking Restriction (IMPORTANT)</h3>
                    <p>The KLE Tech Auditorium will NOT be provided for cultural programs. It is strictly reserved for academic, academic-related, or technical events only. Any booking request submitted for cultural or non-academic programs will be automatically rejected.</p>
                </section>

                <section>
                    <h3>4. Timely Entry & Exit</h3>
                    <p>Organizers must strictly follow the start and end times mentioned in the booking. Any delay in vacating the hall may affect other scheduled events and may result in penalties.</p>
                </section>

                <section>
                    <h3>5. Cleanliness & Conduct</h3>
                    <p>The venue must be returned in clean and proper condition. Any littering, misuse, or improper conduct inside the hall may result in disciplinary actions or future booking restrictions.</p>
                </section>

                <section>
                    <h3>6. Equipment Setup & Technical Support</h3>
                    <p>Booking approval does not automatically include technical support (e.g., sound engineers, lighting operators, event technicians). Organizers must coordinate with the concerned technical department in advance if such support is required.</p>
                </section>

                <section>
                    <h3>7. Power Backup & Technical Limitations</h3>
                    <p>The university does not guarantee uninterrupted power supply, internet access, or continuous functioning of technical equipment during the event.</p>
                </section>

                <section>
                    <h3>8. External Guests / Large Audience</h3>
                    <p>If the event involves external guests or an unusually large audience, organizers must inform campus security in advance for safety arrangements.</p>
                </section>

                <section>
                    <h3>9. Compliance with University Policies</h3>
                    <p>All events must strictly adhere to KLE Technological University policies, discipline guidelines, and safety regulations. The administration reserves the right to cancel or halt any event that violates university rules or poses safety concerns.</p>
                </section>

                <div className="notice-actions">
                    <Button onClick={onAgree}>I Understand & Agree</Button>
                </div>
            </div>
        </Modal>
    );
};

export default ImportantNoticeModal;
