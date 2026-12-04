import { asyncRoute, HttpError } from "../utils/errors.js";
export const requireAdmin = (auth) =>
  asyncRoute(async (req, _res, next) => {
    req.admin = await auth.authenticate(req.cookies.admin_session);
    next();
  });
export const requireRole =
  (...roles) =>
  (req, _res, next) =>
    roles.includes(req.admin?.role)
      ? next()
      : next(new HttpError(403, "You do not have permission for this action"));
export const checkOrigin = (env) => (req, _res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("origin") !== env.FRONTEND_URL || req.get("x-exam-guru") !== "1")
    return next(new HttpError(403, "Request origin could not be verified"));
  next();
};
