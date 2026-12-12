const mongoose = require('mongoose');
const Application = require('../models/Application');
const AppError = require('../utils/AppError');

const assertObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`Invalid application id: ${id}`, 400);
};

const buildFilter = (userId, { status, search } = {}) => {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ company: regex }, { role: regex }, { notes: regex }];
  }
  return filter;
};

const listApplications = async (userId, query = {}) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  const sort = query.sort === 'deadline' ? { deadline: 1 }
    : query.sort === 'newest' ? { createdAt: -1 }
    : query.sort === 'appliedDate' ? { appliedDate: -1 }
    : { appliedDate: -1 };

  const filter = buildFilter(userId, query);
  const [applications, total] = await Promise.all([
    Application.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Application.countDocuments(filter),
  ]);

  return { applications, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
};

const getApplication = async (userId, id) => {
  assertObjectId(id);
  const application = await Application.findOne({ _id: id, user: userId }).lean();
  if (!application) throw new AppError('Application not found', 404);
  return application;
};

const createApplication = async (userId, payload) => {
  const application = await Application.create({ ...payload, user: userId });
  return application.toObject();
};

const updateApplication = async (userId, id, payload) => {
  assertObjectId(id);
  const application = await Application.findOneAndUpdate(
    { _id: id, user: userId },
    { $set: payload },
    { new: true, runValidators: true }
  ).lean();
  if (!application) throw new AppError('Application not found', 404);
  return application;
};

const deleteApplication = async (userId, id) => {
  assertObjectId(id);
  const deleted = await Application.findOneAndDelete({ _id: id, user: userId }).lean();
  if (!deleted) throw new AppError('Application not found', 404);
  return { id: deleted._id.toString(), deleted: true };
};

const updateStatus = async (userId, id, status) => updateApplication(userId, id, { status });

const getStats = async (userId) => {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [byStatus, byMonth, responseRateRows, upcomingDeadlines, dueFollowups, totalApplications] = await Promise.all([
    Application.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
      { $sort: { status: 1 } },
    ]),
    Application.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: { year: { $year: '$appliedDate' }, month: { $month: '$appliedDate' } },
          count: { $sum: 1 },
        },
      },
      { $project: { _id: 0, year: '$_id.year', month: '$_id.month', count: 1 } },
      { $sort: { year: -1, month: -1 } },
      { $limit: 12 },
    ]),
    Application.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          responded: { $sum: { $cond: [{ $in: ['$status', ['Interview', 'Offer', 'Rejected']] }, 1, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          total: 1,
          responded: 1,
          responseRate: {
            $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$responded', '$total'] }, 100] }],
          },
        },
      },
    ]),
    Application.find({ user: userId, deadline: { $exists: true, $ne: null, $gte: now, $lte: in30Days } })
      .sort({ deadline: 1 }).limit(10).lean(),
    Application.find({ user: userId, followUpDate: { $exists: true, $ne: null, $gte: now, $lte: in30Days } })
      .sort({ followUpDate: 1 }).limit(10).lean(),
    Application.countDocuments({ user: userId }),
  ]);

  const responseRate = responseRateRows[0] || { total: 0, responded: 0, responseRate: 0 };

  return {
    totalApplications,
    byStatus,
    byMonth: byMonth.reverse(),
    responseRate,
    upcomingDeadlines,
    dueFollowups,
  };
};

module.exports = {
  listApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  updateStatus,
  getStats,
};
