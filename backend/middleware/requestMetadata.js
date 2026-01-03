/**
 * Request Metadata Middleware
 * Adds request ID and start time for response metadata
 */

const { generateRequestId } = require('../utils/responseHandler');

const requestMetadata = (req, res, next) => {
  // Generate unique request ID
  res.locals.requestId = generateRequestId();
  
  // Record start time for processing time calculation
  res.locals.startTime = Date.now();

  next();
};

module.exports = requestMetadata;
