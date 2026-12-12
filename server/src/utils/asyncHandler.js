'use strict';
// Express 5 forwards rejected promises automatically; this keeps intent explicit and works on v4 too.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
