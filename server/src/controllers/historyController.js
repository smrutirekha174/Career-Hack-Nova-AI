'use strict';
const interviewService = require('../services/interviewService');
const { getDashboard } = require('../services/dashboardService');
const { sendSuccess } = require('../utils/responseHelpers');

const listInterviews = async (req, res) => sendSuccess(res, await interviewService.listInterviews(req.user.id));
const deleteInterview = async (req, res) => {
  await interviewService.deleteInterview(req.user.id, req.valid.params.id);
  sendSuccess(res, { deleted: true });
};
const dashboard = async (req, res) => sendSuccess(res, await getDashboard(req.user.id));

module.exports = { listInterviews, deleteInterview, dashboard };
