'use strict';
const AppError = require('../utils/AppError');

/**
 * Validates req[source] with a zod schema and stores the parsed result on req.valid[source].
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new AppError(400, 'VALIDATION_ERROR', details[0]?.message || 'Invalid input', details));
  }
  req.valid = { ...(req.valid || {}), [source]: result.data };
  next();
};

module.exports = { validate };
