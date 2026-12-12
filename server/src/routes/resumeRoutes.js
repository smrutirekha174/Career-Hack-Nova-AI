'use strict';
const router = require('express').Router();
const ctrl = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const { aiLimiter } = require('../middleware/rateLimitMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');
const { analyzeSchema, tailorSchema, exportPdfSchema, idParamSchema } = require('../utils/validators');

router.use(protect);

router.post('/parse', uploadResume, ctrl.parse);
router.post('/analyze', aiLimiter, validate(analyzeSchema), ctrl.analyze);
router.post('/tailor', aiLimiter, validate(tailorSchema), ctrl.tailor);
router.post('/export-pdf', validate(exportPdfSchema), ctrl.exportPdf);
router.get('/analyses', ctrl.list);
router.get('/analyses/:id', validate(idParamSchema, 'params'), ctrl.getOne);
router.delete('/analyses/:id', validate(idParamSchema, 'params'), ctrl.remove);

module.exports = router;
