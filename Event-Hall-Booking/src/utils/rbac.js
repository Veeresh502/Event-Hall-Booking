// Role-Based Access Control utilities

export const ROLES = {
  STUDENT: 'student',
  FACULTY: 'faculty',
  DEPT_ADMIN: 'dept_admin',
  SUPER_ADMIN: 'super_admin',
  INFOCELL: 'infocell'
};

export const canBookSeminarHall = (userRole) => {
  return [ROLES.STUDENT, ROLES.FACULTY, ROLES.DEPT_ADMIN, ROLES.SUPER_ADMIN].includes(userRole);
};

export const canBookAuditorium = (userRole) => {
  // All roles can book the main auditorium
  return true;
};

export const needsHODLetter = (userRole, hallType) => {
  // Students need approval letter for ALL halls
  return userRole === ROLES.STUDENT;
};

export const canApproveBooking = (userRole, hallDepartment, userDepartment) => {
  if (userRole === ROLES.SUPER_ADMIN) {
    return true;
  }

  if (userRole === ROLES.DEPT_ADMIN) {
    // Department admin can only approve bookings for their department's halls
    return hallDepartment === userDepartment;
  }

  return false;
};

export const canAccessAuditLogs = (userRole) => {
  return [ROLES.SUPER_ADMIN, ROLES.INFOCELL].includes(userRole);
};

export const canAccessReports = (userRole) => {
  return [ROLES.SUPER_ADMIN, ROLES.INFOCELL].includes(userRole);
};

export const canAccessPendingApprovals = (userRole) => {
  return [ROLES.DEPT_ADMIN, ROLES.SUPER_ADMIN].includes(userRole);
};

export const getRoleDisplayName = (role) => {
  const roleNames = {
    [ROLES.STUDENT]: 'Student',
    [ROLES.FACULTY]: 'Faculty',
    [ROLES.DEPT_ADMIN]: 'Department Admin',
    [ROLES.SUPER_ADMIN]: 'Super Admin',
    [ROLES.INFOCELL]: 'InfoCell'
  };

  return roleNames[role] || role;
};
