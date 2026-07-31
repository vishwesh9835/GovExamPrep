/**
 * asyncHandler – wraps an async Express route handler so that any
 * thrown error or rejected promise is forwarded to next() (and then
 * caught by the global error handler in server.js) instead of crashing
 * the process with an UnhandledPromiseRejectionWarning.
 *
 * Usage:
 *   router.get('/path', asyncHandler(async (req, res) => { ... }));
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
