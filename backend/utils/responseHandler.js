/**
 * Standardized API Response Handler with Metadata
 * Provides consistent response format across the entire API
 */

// Generate unique request ID
const generateRequestId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const sendSuccess = (res, data = null, message = 'Success', statusCode = 200, metadata = {}) => {
  const startTime = res.locals.startTime || Date.now();
  const processingTime = Date.now() - startTime;

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta: {
      requestId: res.locals.requestId || generateRequestId(),
      processingTime: `${processingTime}ms`,
      timestamp: new Date().toISOString(),
      ...metadata
    }
  });
};

const sendError = (res, message = 'Something went wrong', statusCode = 500, error = null, errorDetails = {}) => {
  const startTime = res.locals.startTime || Date.now();
  const processingTime = Date.now() - startTime;

  const response = {
    success: false,
    message,
    meta: {
      requestId: res.locals.requestId || generateRequestId(),
      processingTime: `${processingTime}ms`,
      timestamp: new Date().toISOString()
    }
  };

  // Add field-specific error details
  if (Object.keys(errorDetails).length > 0) {
    response.errors = errorDetails;
  }

  // Include error details in development
  if (process.env.NODE_ENV === 'development' && error) {
    response.debug = {
      error: error.message,
      stack: error.stack
    };
  }

  return res.status(statusCode).json(response);
};

const sendValidationError = (res, errors, errorDetails = {}) => {
  const startTime = res.locals.startTime || Date.now();
  const processingTime = Date.now() - startTime;

  const response = {
    success: false,
    message: 'Validation failed',
    errors: Array.isArray(errors) ? errors : [errors],
    meta: {
      requestId: res.locals.requestId || generateRequestId(),
      processingTime: `${processingTime}ms`,
      timestamp: new Date().toISOString()
    }
  };

  // Add detailed field information
  if (Object.keys(errorDetails).length > 0) {
    response.fieldErrors = errorDetails;
  }

  return res.status(400).json(response);
};

const sendPaginatedSuccess = (res, data, pagination = {}, message = 'Success', statusCode = 200) => {
  const startTime = res.locals.startTime || Date.now();
  const processingTime = Date.now() - startTime;

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination: {
      total: pagination.total || 0,
      page: pagination.page || 1,
      pages: pagination.pages || 1,
      limit: pagination.limit || 10,
      hasMore: (pagination.page || 1) < (pagination.pages || 1)
    },
    meta: {
      requestId: res.locals.requestId || generateRequestId(),
      processingTime: `${processingTime}ms`,
      timestamp: new Date().toISOString()
    }
  });
};

module.exports = {
  sendSuccess,
  sendError,
  sendValidationError,
  sendPaginatedSuccess,
  generateRequestId
};
