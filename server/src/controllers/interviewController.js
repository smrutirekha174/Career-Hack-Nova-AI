'use strict';
const interviewService = require('../services/interviewService');
const { sendSuccess } = require('../utils/responseHelpers');

const create = async (req, res) => sendSuccess(res, await interviewService.createInterview(req.user.id, req.valid.body), 201);
const answer = async (req, res) => sendSuccess(res, await interviewService.submitAnswer(req.user.id, req.valid.params.id, req.valid.body));
const complete = async (req, res) => sendSuccess(res, await interviewService.completeInterview(req.user.id, req.valid.params.id));
const getOne = async (req, res) => sendSuccess(res, await interviewService.getInterview(req.user.id, req.valid.params.id));

module.exports = { create, answer, complete, getOne };
