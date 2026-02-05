// Application constants and configuration

export const STORAGE_KEYS = {
  USER_ROLE: 'userRole',
  ADMIN_EMAIL: 'adminEmail',
  STUDENT_ID: 'studentId',
  MATRIC_NUMBER: 'matricNumber',
} as const;

export const USER_ROLES = {
  ADMIN: 'admin',
  STUDENT: 'student',
} as const;

export const CANDIDATE_STATUS = {
  APPROVED: 'approved',
  PENDING: 'pending',
  REJECTED: 'rejected',
} as const;

export const POSITIONS = [
  'President',
  'Vice President',
  'General Secretary',
  'Financial Secretary',
  'Social Director',
  'Sports Director',
  'Welfare Director',
  'Public Relations Officer',
] as const;

export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Software Engineering',
  'Cyber Security',
  'Data Science',
] as const;

export const DEBOUNCE_DELAY = 300; // milliseconds

export const TOAST_MESSAGES = {
  SUCCESS: {
    LOGOUT: 'You have been successfully logged out.',
    CANDIDATE_APPROVED: 'Candidate has been approved.',
    CANDIDATE_REJECTED: 'Candidate has been rejected.',
    CANDIDATE_DELETED: 'Candidate has been removed from the database.',
    STATUS_UPDATED: 'Status has been updated successfully.',
  },
  ERROR: {
    FETCH_FAILED: 'Failed to fetch data from database.',
    UPDATE_FAILED: 'Failed to update data.',
    DELETE_FAILED: 'Failed to delete data.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
  },
} as const;
