const mongoose = require('mongoose');

const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

const compensationSchema = new mongoose.Schema(
  {
    amount: { type: Number, min: 0 },
    currency: { type: String, trim: true, uppercase: true, default: 'USD' },
    type: { type: String, trim: true, default: 'Other' },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 200 },
    role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 200 },
    link: { type: String, trim: true },
    status: { type: String, required: [true, 'Status is required'], enum: STATUSES, default: 'Wishlist', index: true },
    appliedDate: { type: Date, default: Date.now, index: true },
    deadline: { type: Date, index: true },
    followUpDate: { type: Date, index: true },
    notes: { type: String, trim: true, default: '' },
    compensation: { type: compensationSchema, default: undefined },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, deadline: 1 });
applicationSchema.index({ user: 1, followUpDate: 1 });
applicationSchema.index({ user: 1, appliedDate: -1 });
applicationSchema.index({ user: 1, company: 1, role: 1 });

module.exports = mongoose.models.Application || mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
