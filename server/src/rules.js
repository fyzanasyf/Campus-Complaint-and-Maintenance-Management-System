// Business rules that do not need the database. Keeping them here makes them
// easy to read, easy to change and easy to test.

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export const DEPARTMENTS = [
  'Computer Science',
  'Management Sciences',
  'Humanities',
  'Electrical Engineering',
  'Computer Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Mathematics',
  'Biosciences',
];

// Which status may follow which. A finished complaint can only be reopened.
const NEXT_STATUS = {
  Pending: ['In Progress', 'Rejected'],
  'In Progress': ['Resolved', 'Rejected'],
  Resolved: ['In Progress'],
  Rejected: ['In Progress'],
};

export const nextStatuses = (current) => NEXT_STATUS[current] ?? [];

/** The student must be told why, so these moves need a written remark. */
export const remarkRequired = (current, next) =>
  next === 'Rejected' || current === 'Resolved' || current === 'Rejected';

/** Returns an error message, or null when the change is allowed. */
export function checkStatusChange(current, next, remark) {
  if (!nextStatuses(current).includes(next)) {
    return `A complaint that is "${current}" cannot be changed to "${next}".`;
  }
  if (remarkRequired(current, next) && !remark) {
    return 'Please write a remark so the student knows the reason.';
  }
  if (remark.length > 500) return 'The remark cannot be longer than 500 characters.';
  return null;
}

/** 7 -> "SWL-0007". The number shown to people; the database keeps the plain id. */
export const complaintNumber = (id) => `SWL-${String(id).padStart(4, '0')}`;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

function lengthError(label, value, min, max) {
  if (!value) return `${label} is required.`;
  if (value.length < min) return `${label} must have at least ${min} characters.`;
  if (value.length > max) return `${label} cannot be longer than ${max} characters.`;
  return null;
}

/** Drops the fields that have no error, so an empty object means "valid". */
const onlyErrors = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export function validateRegistration(body = {}) {
  const data = {
    fullName: text(body.fullName),
    loginId: text(body.loginId).toUpperCase(),
    email: text(body.email).toLowerCase(),
    department: text(body.department),
    password: typeof body.password === 'string' ? body.password : '',
  };
  const errors = onlyErrors({
    fullName: lengthError('Full name', data.fullName, 3, 100),
    loginId: /^(FA|SP)\d{2}-[A-Z]{2,4}-\d{3}$/.test(data.loginId)
      ? null
      : 'Write the registration number like FA23-BSE-001.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) && data.email.length <= 120
      ? null
      : 'Enter a valid email address.',
    department: DEPARTMENTS.includes(data.department) ? null : 'Select your department.',
    // bcrypt only reads the first 72 bytes of a password.
    password: data.password.length >= 8 && Buffer.byteLength(data.password) <= 72
      && /[A-Za-z]/.test(data.password) && /\d/.test(data.password)
      ? null
      : 'Use 8 or more characters with at least one letter and one number.',
  });
  return { data, errors };
}

export function validateComplaint(body = {}) {
  const data = {
    categoryId: Number(body.categoryId),
    title: text(body.title),
    location: text(body.location),
    description: text(body.description),
    priority: text(body.priority),
  };
  const errors = onlyErrors({
    categoryId: Number.isInteger(data.categoryId) && data.categoryId > 0 ? null : 'Select a category.',
    title: lengthError('Title', data.title, 5, 120),
    location: lengthError('Location', data.location, 3, 120),
    description: lengthError('Description', data.description, 15, 1000),
    priority: PRIORITIES.includes(data.priority) ? null : 'Select a priority.',
  });
  return { data, errors };
}

/** Accepts "" (no limit) or a real calendar date written as YYYY-MM-DD. */
export function readDate(value) {
  const date = text(value);
  if (!date) return { date: null };
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
  const real = parsed && !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
  return real ? { date } : { error: 'Dates must be written as YYYY-MM-DD.' };
}
