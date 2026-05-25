// Validation utilities for booking system

export const validateBookingTime = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const now = new Date();
  const fortyEightHoursFromNow = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  // Check if booking is at least 48 hours in advance
  if (start < fortyEightHoursFromNow) {
    return {
      valid: false,
      error: 'Bookings must be made at least 48 hours in advance'
    };
  }

  // Check if end time is after start time
  if (end <= start) {
    return {
      valid: false,
      error: 'End time must be after start time'
    };
  }

  return { valid: true };
};

export const validateCapacity = (expectedAudience, hallCapacity) => {
  if (expectedAudience > hallCapacity) {
    return {
      valid: false,
      error: `Expected audience (${expectedAudience}) exceeds hall capacity (${hallCapacity})`
    };
  }
  return { valid: true };
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }
  return { valid: true };
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(phone)) {
    return {
      valid: false,
      error: 'Invalid phone number. Must be 10 digits'
    };
  }
  return { valid: true };
};
