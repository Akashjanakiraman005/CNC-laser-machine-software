export const apiResponse = (res, status, data, message = "OK") => {
  res.status(status).json({
    success: status < 400,
    message,
    data
  });
};
