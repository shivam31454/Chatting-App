// GLOBAL ERROR HANDLING FUNCTION
const errorHandler = (error, req, res, next) => {
  let statusCode =
    error.statusCode ||
    error.status ||
    (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = error.message || "Internal Server Error";

  if (error.type === "entity.parse.failed" || error instanceof SyntaxError) {
    statusCode = 400;
    message = "Invalid JSON payload";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid identifier format";
  } else if (error.name === "MulterError") {
    statusCode = 400;
    if (error.code === "LIMIT_FILE_SIZE") {
      message = "File too large. Maximum size is 12 MB per file.";
    } else if (error.code === "LIMIT_FILE_COUNT") {
      message = "Too many files. Maximum is 5 files at once.";
    }
  }

  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "Internal Server Error";
  }

  res.status(statusCode).json({
    status: statusCode,
    message,
  });
};

// FOR UNDEFINED ROUTES
const notFound = (req, res, next) => {
  const err = new Error(`Can't find ${req.originalUrl} on the server`);
  err.status = "fail";
  err.statusCode = 404;
  next(err);
};

module.exports = { errorHandler, notFound };
