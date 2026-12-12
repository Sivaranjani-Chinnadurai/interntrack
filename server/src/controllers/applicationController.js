const asyncHandler = require('../utils/asyncHandler');
const applicationService = require('../services/applicationService');

const list = asyncHandler(async (req, res) => {
  const data = await applicationService.listApplications(req.user.id, req.query);
  res.status(200).json({ success: true, data, ...data });
});

const getOne = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplication(req.user.id, req.params.id);
  res.status(200).json({ success: true, data: { application }, application });
});

const create = asyncHandler(async (req, res) => {
  const application = await applicationService.createApplication(req.user.id, req.body);
  res.status(201).json({ success: true, data: { application }, application });
});

const update = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplication(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, data: { application }, application });
});

const remove = asyncHandler(async (req, res) => {
  const result = await applicationService.deleteApplication(req.user.id, req.params.id);
  res.status(200).json({ success: true, data: result, message: 'Application deleted successfully' });
});

const updateStatus = asyncHandler(async (req, res) => {
  const application = await applicationService.updateStatus(req.user.id, req.params.id, req.body.status);
  res.status(200).json({ success: true, data: { application }, application });
});

const stats = asyncHandler(async (req, res) => {
  const data = await applicationService.getStats(req.user.id);
  res.status(200).json({ success: true, data });
});

const upcomingDeadlines = asyncHandler(async (req, res) => {
  const data = await applicationService.getStats(req.user.id);
  res.status(200).json({ success: true, data: data.upcomingDeadlines, upcomingDeadlines: data.upcomingDeadlines });
});

const dueFollowups = asyncHandler(async (req, res) => {
  const data = await applicationService.getStats(req.user.id);
  res.status(200).json({ success: true, data: data.dueFollowups, dueFollowups: data.dueFollowups });
});

module.exports = { list, getOne, create, update, remove, updateStatus, stats, upcomingDeadlines, dueFollowups };
