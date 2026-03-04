import { error } from '../utils/response.js';

/**
 * Role-based access control factory.
 * Usage: rbac('tpo', 'admin')
 */
export const rbac = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return error(res, 'Unauthorized', 401);
  if (!allowedRoles.includes(req.user.role)) {
    return error(res, 'Forbidden: insufficient role', 403);
  }
  next();
};

/**
 * Allow own resource or specified roles.
 * Usage: ownOrRbac('tpo', 'admin') — param must be :id matching user._id
 */
export const ownOrRbac = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return error(res, 'Unauthorized', 401);
  const isOwn = req.params.id && req.params.id === req.user._id.toString();
  if (!isOwn && !allowedRoles.includes(req.user.role)) {
    return error(res, 'Forbidden', 403);
  }
  next();
};
