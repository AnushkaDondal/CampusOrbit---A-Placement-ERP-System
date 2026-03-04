export const success = (res, data, status = 200) =>
  res.status(status).json({ success: true, data });

export const error = (res, message, status = 500) =>
  res.status(status).json({ success: false, error: message });

export const paginated = (res, data, total, page, limit) =>
  res.status(200).json({
    success: true,
    data,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  });
