'use strict';
const router = require('express').Router();
const history = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, history.dashboard);

module.exports = router;
