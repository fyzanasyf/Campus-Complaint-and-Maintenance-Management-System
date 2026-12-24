import jwt from 'jsonwebtoken';
import { config } from './config.js';

const COOKIE = 'ccms_session';
const EIGHT_HOURS = 8 * 60 * 60;

/** Logs the user in by placing a signed token in a cookie scripts cannot read. */
export function startSession(res, user) {
  const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, { expiresIn: EIGHT_HOURS });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', maxAge: EIGHT_HOURS * 1000 });
}

export const endSession = (res) => res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'strict' });

/** Middleware: allows the request only for a logged-in user with one of the roles. */
export const allow = (...roles) => (req, res, next) => {
  let session;
  try {
    session = jwt.verify(req.cookies[COOKIE] ?? '', config.jwtSecret);
  } catch {
    return res.status(401).json({ message: 'Please log in to continue.' });
  }
  if (!roles.includes(session.role)) {
    return res.status(403).json({ message: 'You do not have permission to do this.' });
  }
  req.user = { id: session.id, role: session.role };
  next();
};
