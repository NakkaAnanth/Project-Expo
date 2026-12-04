import {
  ALLOWED_FILE_EXTENSIONS,
  EVALUATION_CRITERIA,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} from './constants';

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!email?.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
};

export const validateRegisterForm = (values) => {
  const errors = {};
  if (!values.name?.trim() || values.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (!values.email?.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password || values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (values.role === 'student') {
    if (!values.registrationNumber?.trim()) {
      errors.registrationNumber = 'Registration number is required.';
    }
    if (!values.department?.trim()) {
      errors.department = 'Department is required.';
    }
    const sem = Number(values.semester);
    if (!values.semester || Number.isNaN(sem) || sem < 1 || sem > 12) {
      errors.semester = 'Semester must be between 1 and 12.';
    }
  } else if (values.role === 'mentor') {
    if (!values.department?.trim()) {
      errors.department = 'Department is required.';
    }
    if (!values.specialization?.trim()) {
      errors.specialization = 'Specialization is required.';
    }
  }
  return errors;
};

export const validateProfileForm = (values, role) => {
  const errors = {};
  if (!values.name?.trim() || values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }
  if (role === 'student') {
    if (!values.registrationNumber?.trim()) {
      errors.registrationNumber = 'Registration number is required.';
    }
    if (!values.department?.trim()) {
      errors.department = 'Department is required.';
    }
    const sem = Number(values.semester);
    if (!values.semester || Number.isNaN(sem) || sem < 1 || sem > 12) {
      errors.semester = 'Semester must be between 1 and 12.';
    }
  }
  if (role === 'mentor') {
    if (!values.department?.trim()) {
      errors.department = 'Department is required.';
    }
    if (!values.specialization?.trim()) {
      errors.specialization = 'Specialization is required.';
    }
  }
  if (values.newPassword) {
    if (!values.currentPassword) {
      errors.currentPassword = 'Current password is required to change password.';
    }
    if (values.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters.';
    }
  }
  return errors;
};

export const validateProjectForm = (values) => {
  const errors = {};
  if (!values.title?.trim() || values.title.trim().length < 4) {
    errors.title = 'Project title must be at least 4 characters.';
  }
  if (!values.abstract?.trim() || values.abstract.trim().length < 20) {
    errors.abstract = 'Abstract must be at least 20 characters.';
  } else if (values.abstract.trim().length > 1500) {
    errors.abstract = 'Abstract cannot exceed 1500 characters.';
  }
  if (!values.description?.trim() || values.description.trim().length < 20) {
    errors.description = 'Detailed description must be at least 20 characters.';
  }
  if (!values.category) {
    errors.category = 'Please select a project category.';
  }
  return errors;
};

export const validateFiles = (files) => {
  const fileErrors = [];
  if (files.length > 5) {
    fileErrors.push('You can upload up to 5 files at a time.');
  }
  files.forEach((file) => {
    const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
    if (!ALLOWED_FILE_EXTENSIONS.includes(ext)) {
      fileErrors.push(`"${file.name}" has an unsupported file extension.`);
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      fileErrors.push(`"${file.name}" exceeds the ${MAX_FILE_SIZE_MB} MB file size limit.`);
    }
  });
  return fileErrors;
};

export const validateReviewForm = (values) => {
  const errors = {};
  if (!values.feedback?.trim() || values.feedback.trim().length < 5) {
    errors.feedback = 'Feedback must be at least 5 characters.';
  }
  if (!['Approved', 'Revision Requested', 'Rejected'].includes(values.reviewStatus)) {
    errors.reviewStatus = 'Select a valid review decision.';
  }
  if (values.reviewStatus === 'Revision Requested' && !values.revisionComments?.trim()) {
    errors.revisionComments = 'Please specify what revisions the student needs to make.';
  }
  return errors;
};

export const validateEvaluationForm = (values) => {
  const errors = {};
  EVALUATION_CRITERIA.forEach(({ key, label, max }) => {
    const raw = values[key];
    const num = Number(raw);
    if (raw === '' || raw === null || raw === undefined || Number.isNaN(num)) {
      errors[key] = `${label} mark is required.`;
    } else if (num < 0 || num > max) {
      errors[key] = `${label} must be between 0 and ${max}.`;
    }
  });
  return errors;
};

export const validateCategoryForm = (values) => {
  const errors = {};
  if (!values.name?.trim() || values.name.trim().length < 2) {
    errors.name = 'Category name must be at least 2 characters.';
  }
  return errors;
};

export const validateScheduleForm = (values) => {
  const errors = {};
  if (!values.projectId) errors.projectId = 'Please select a project.';
  if (!values.date) errors.date = 'Expo date is required.';
  if (!values.time?.trim()) errors.time = 'Time slot is required.';
  if (!values.venue?.trim()) errors.venue = 'Venue is required.';
  if (!values.boothNumber?.trim()) errors.boothNumber = 'Booth number is required.';
  return errors;
};
