export const validateEmail = (email) => /^\S+@\S+\.\S+$/.test(email || '');

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!validateEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
};

export const validateRegisterForm = ({ name, email, password, confirmPassword }) => {
  const errors = {};
  if (!name?.trim()) errors.name = 'Name is required.';
  if (!validateEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password || password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (confirmPassword !== undefined && confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
  return errors;
};

export const validateApplicationForm = (values) => {
  const errors = {};
  if (!values.company?.trim()) errors.company = 'Company is required.';
  if (!values.role?.trim()) errors.role = 'Role is required.';
  if (values.link && !/^https?:\/\//i.test(values.link)) errors.link = 'Link must start with http:// or https://.';
  if (values.compensation?.amount !== undefined && values.compensation.amount !== '' && Number(values.compensation.amount) < 0) {
    errors['compensation.amount'] = 'Compensation amount cannot be negative.';
  }
  return errors;
};
