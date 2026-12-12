'use strict';
const router = require('express').Router();
const ctrl = require('../controllers/interviewController');
const history = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { aiLimiter } = require('../middleware/rateLimitMiddleware');
const { createInterviewSchema, answerSchema, idParamSchema } = require('../utils/validators');

router.use(protect);

router.get('/', history.listInterviews);
router.post('/', aiLimiter, validate(createInterviewSchema), ctrl.create);
router.get('/:id', validate(idParamSchema, 'params'), ctrl.getOne);
router.post('/:id/answers', aiLimiter, validate(idParamSchema, 'params'), validate(answerSchema), ctrl.answer);
router.post('/:id/complete', aiLimiter, validate(idParamSchema, 'params'), ctrl.complete);
router.delete('/:id', validate(idParamSchema, 'params'), history.deleteInterview);

module.exports = router;
