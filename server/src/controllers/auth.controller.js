import { authService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created } from '../utils/respond.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const session = await authService.register(req.body);
    return created(res, session);
  }),

  login: asyncHandler(async (req, res) => {
    const session = await authService.login(req.body);
    return ok(res, session);
  }),

  me: asyncHandler(async (req, res) => {
    const session = await authService.getSession(req.user.id);
    return ok(res, session);
  }),

  logout: asyncHandler(async (req, res) => {
    // JWTs are stateless; the client discards the token. This endpoint gives the
    // client a single place to complete the flow and can later revoke refresh tokens.
    return ok(res, { message: 'Signed out.' });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const user = await authService.updateProfile(req.user.id, req.body);
    return ok(res, { user });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const result = await authService.changePassword(req.user.id, req.body);
    return ok(res, result);
  }),
};
