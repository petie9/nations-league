export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  const status = Number(error.status ?? error.statusCode);
  const isClientError = Number.isInteger(status) && status >= 400 && status < 500;
  const body = {
    error: {
      code: isClientError ? error.code || "REQUEST_ERROR" : "INTERNAL_ERROR",
      message: isClientError ? error.message : "An unexpected error occurred.",
    },
  };
  if (isClientError && Array.isArray(error.details) && error.details.length > 0) {
    body.error.details = error.details;
  }

  if (!isClientError) {
    console.error(`Unhandled API error for ${request.method} ${request.originalUrl}:`, error);
  }
  response.status(isClientError ? status : 500).json(body);
}
