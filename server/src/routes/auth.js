// MODULE 1: Accounts and access
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { allow, endSession, startSession } from '../auth.js';
import { DEPARTMENTS, validateRegistration } from '../rules.js';

export const authRoutes = Router();

const publicUser = (user) => ({
  id: user.id,
  fullName: user.full_name,
  loginId: user.login_id,
  email: user.email,
  department: user.department,
  role: user.role,
});

// Compared when the login ID is unknown, so both failures take similar time.
const UNKNOWN_USER_HASH = bcrypt.hashSync('no-such-user', 10);

authRoutes.get('/departments', (req, res) => res.json(DEPARTMENTS));

authRoutes.post('/register', async (req, res) => {
  const { data, errors } = validateRegistration(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
  }
  const passwordHash = await bcrypt.hash(data.password, 10);
  try {
    // The role is fixed here. Nobody can register as an administrator.
    const result = await query(
      `INSERT INTO users (full_name, login_id, email, department, password_hash, role)
       VALUES (?, ?, ?, ?, ?, 'student')`,
      [data.fullName, data.loginId, data.email, data.department, passwordHash],
    );
    const [user] = await query('SELECT * FROM users WHERE id = ?', [result.insertId]);
    startSession(res, user);
    res.status(201).json(publicUser(user));
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') throw error;
    res.status(409).json({ message: 'An account with this registration number or email already exists.' });
  }
});

authRoutes.post('/login', async (req, res) => {
  const loginId = typeof req.body?.loginId === 'string' ? req.body.loginId.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!loginId || !password) {
    return res.status(400).json({ message: 'Enter your login ID and password.' });
  }
  const [user] = await query('SELECT * FROM users WHERE login_id = ?', [loginId]);
  const matches = await bcrypt.compare(password, user?.password_hash ?? UNKNOWN_USER_HASH);
  if (!user || !matches) {
    return res.status(401).json({ message: 'The login ID or password is incorrect.' });
  }
  startSession(res, user);
  res.json(publicUser(user));
});

authRoutes.post('/logout', (req, res) => {
  endSession(res);
  res.status(204).end();
});

authRoutes.get('/me', allow('student', 'admin'), async (req, res) => {
  const [user] = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(401).json({ message: 'Please log in to continue.' });
  res.json(publicUser(user));
});
