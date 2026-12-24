const successResponse = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data: data
  });
};

const successListResponse = (res, data, meta = {}) => {
  return res.json({
    success: true,
    data: data,
    meta: meta
  });
};

const errorResponse = (res, message, code = 'INTERNAL_ERROR', statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    message: message,
    code: code
  });
};

module.exports = {
  successResponse,
  successListResponse,
  errorResponse
};
