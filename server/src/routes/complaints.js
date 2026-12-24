// MODULE 2: Complaint submission and tracking
import { Router } from 'express';
import { query, transaction } from '../db.js';
import { allow } from '../auth.js';
import { complaintNumber, nextStatuses, validateComplaint } from '../rules.js';

export const complaintRoutes = Router();

export const COMPLAINT_COLUMNS = `
  c.id, c.user_id, c.title, c.location, c.description, c.priority, c.status,
  c.created_at, c.updated_at, k.name AS category,
  u.full_name AS student_name, u.login_id AS student_login, u.department`;

export const COMPLAINT_TABLES = `
  complaints c
  JOIN categories k ON k.id = c.category_id
  JOIN users u ON u.id = c.user_id`;

export const toComplaint = (row) => ({
  id: row.id,
  number: complaintNumber(row.id),
  title: row.title,
  category: row.category,
  location: row.location,
  description: row.description,
  priority: row.priority,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  student: { name: row.student_name, loginId: row.student_login, department: row.department },
});

complaintRoutes.get('/categories', async (req, res) => {
  res.json(await query('SELECT id, name, description FROM categories ORDER BY id'));
});

complaintRoutes.post('/', allow('student'), async (req, res) => {
  const { data, errors } = validateComplaint(req.body);
  if (!errors.categoryId) {
    const [category] = await query('SELECT id FROM categories WHERE id = ?', [data.categoryId]);
    if (!category) errors.categoryId = 'Select a category.';
  }
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
  }

  // The complaint and its first history entry must be saved together.
  const id = await transaction(async (connection) => {
    const [result] = await connection.execute(
      `INSERT INTO complaints (user_id, category_id, title, location, description, priority)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, data.categoryId, data.title, data.location, data.description, data.priority],
    );
    await connection.execute(
      `INSERT INTO status_history (complaint_id, status, remark, changed_by)
       VALUES (?, 'Pending', 'Complaint submitted.', ?)`,
      [result.insertId, req.user.id],
    );
    return result.insertId;
  });
  res.status(201).json({ id, number: complaintNumber(id) });
});

complaintRoutes.get('/mine', allow('student'), async (req, res) => {
  const rows = await query(
    `SELECT ${COMPLAINT_COLUMNS} FROM ${COMPLAINT_TABLES}
     WHERE c.user_id = ? ORDER BY c.created_at DESC, c.id DESC`,
    [req.user.id],
  );
  res.json(rows.map(toComplaint));
});

complaintRoutes.get('/:id', allow('student', 'admin'), async (req, res) => {
  const [row] = await query(
    `SELECT ${COMPLAINT_COLUMNS} FROM ${COMPLAINT_TABLES} WHERE c.id = ?`,
    [req.params.id],
  );
  // A student who opens someone else's complaint gets the same answer as for a
  // complaint that does not exist.
  if (!row || (req.user.role === 'student' && row.user_id !== req.user.id)) {
    return res.status(404).json({ message: 'This complaint was not found.' });
  }
  const history = await query(
    `SELECT h.id, h.status, h.remark, h.changed_at AS changedAt, u.full_name AS changedBy, u.role
     FROM status_history h JOIN users u ON u.id = h.changed_by
     WHERE h.complaint_id = ? ORDER BY h.changed_at, h.id`,
    [row.id],
  );
  res.json({
    ...toComplaint(row),
    history,
    nextStatuses: req.user.role === 'admin' ? nextStatuses(row.status) : [],
  });
});
