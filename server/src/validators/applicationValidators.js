const Joi = require('joi');

const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

const compensationSchema = Joi.object({
  amount: Joi.number().min(0),
  currency: Joi.string().trim().uppercase().max(10),
  type: Joi.string().trim().max(50),
}).unknown(false);

const applicationFields = {
  company: Joi.string().trim().min(1).max(200),
  role: Joi.string().trim().min(1).max(200),
  link: Joi.string().trim().uri().allow('', null),
  status: Joi.string().valid(...STATUSES),
  appliedDate: Joi.date().iso(),
  deadline: Joi.date().iso().allow(null),
  followUpDate: Joi.date().iso().allow(null),
  notes: Joi.string().trim().max(5000).allow('', null),
  compensation: compensationSchema.allow(null),
};

const createApplicationSchema = Joi.object({
  ...applicationFields,
  company: applicationFields.company.required(),
  role: applicationFields.role.required(),
});

const updateApplicationSchema = Joi.object(applicationFields).min(1);

const statusSchema = Joi.object({
  status: Joi.string().valid(...STATUSES).required(),
});

module.exports = { createApplicationSchema, updateApplicationSchema, statusSchema, STATUSES };
