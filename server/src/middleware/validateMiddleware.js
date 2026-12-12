const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  const result = schema.validate ? schema.validate(req.body || {}) : null;
  if (result && result.error) {
    const details = result.error.details.map((d) => d.message);
    const error = new AppError(details[0], 400);
    error.details = details;
    return next(error);
  }
  if (result && result.value) req.body = result.value;
  next();
};

module.exports = validate;
