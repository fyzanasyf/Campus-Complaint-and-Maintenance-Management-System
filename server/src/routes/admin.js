// MODULE 3: Complaint administration and summary
import { Router } from 'express';
import { query, transaction } from '../db.js';
import { allow } from '../auth.js';
import { STATUSES, checkStatusChange, complaintNumber, readDate } from '../rules.js';
import { COMPLAINT_COLUMNS, COMPLAINT_TABLES, toComplaint } from './complaints.js';

export const adminRoutes = Router();
adminRoutes.use(allow('admin'));

adminRoutes.get('/complaints', async (req, res) => {
  const { status = '', category = '', search = '' } = req.query;
  const where = [];
  const params = [];
  if (STATUSES.includes(status)) {
    where.push('c.status = ?');
    params.push(status);
  }
  if (/^\d+$/.test(category)) {
    where.push('c.category_id = ?');
    params.push(category);
  }
  const words = String(search).trim();
  if (words) {
    // % and _ have a special meaning in LIKE, so they are escaped first.
    const like = `%${words.replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(c.title LIKE ? OR c.location LIKE ? OR u.full_name LIKE ? OR u.login_id LIKE ? OR c.id = ?)');
    params.push(like, like, like, like, Number(words.replace(/^SWL-/i, '')) || 0);
  }
  const rows = await query(
    `SELECT ${COMPLAINT_COLUMNS} FROM ${COMPLAINT_TABLES}
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY FIELD(c.status, 'Pending', 'In Progress', 'Resolved', 'Rejected'),
              FIELD(c.priority, 'High', 'Medium', 'Low'), c.created_at, c.id`,
    params,
  );
  res.json(rows.map(toComplaint));
});

adminRoutes.patch('/complaints/:id/status', async (req, res) => {
  const next = String(req.body?.status ?? '');
  const remark = typeof req.body?.remark === 'string' ? req.body.remark.trim() : '';

  const problem = await transaction(async (connection) => {
    // FOR UPDATE locks the row, so two administrators cannot change it at once.
    const [[complaint]] = await connection.execute(
      'SELECT id, status FROM complaints WHERE id = ? FOR UPDATE',
      [req.params.id],
    );
    if (!complaint) return { code: 404, message: 'This complaint was not found.' };
    const message = checkStatusChange(complaint.status, next, remark);
    if (message) return { code: 400, message };

    await connection.execute('UPDATE complaints SET status = ? WHERE id = ?', [next, complaint.id]);
    await connection.execute(
      'INSERT INTO status_history (complaint_id, status, remark, changed_by) VALUES (?, ?, ?, ?)',
      [complaint.id, next, remark || null, req.user.id],
    );
    return null;
  });
  if (problem) return res.status(problem.code).json({ message: problem.message });
  res.json({ status: next });
});

/** Turns ?from=&to= into a WHERE clause that both reports share. */
function readPeriod(req) {
  const from = readDate(req.query.from);
  const to = readDate(req.query.to);
  const error = from.error || to.error
    || (from.date && to.date && from.date > to.date ? 'The "from" date must be before the "to" date.' : null);
  const where = [];
  const params = [];
  if (from.date) {
    where.push('c.created_at >= ?');
    params.push(from.date);
  }
  if (to.date) {
    where.push('c.created_at < DATE_ADD(?, INTERVAL 1 DAY)');
    params.push(to.date);
  }
  return { error, clause: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

adminRoutes.get('/summary', async (req, res) => {
  const { error, clause, params } = readPeriod(req);
  if (error) return res.status(400).json({ message: error });

  const counts = await query(
    `SELECT k.name AS category, c.status, COUNT(*) AS total
     FROM complaints c JOIN categories k ON k.id = c.category_id
     ${clause} GROUP BY k.id, k.name, c.status`,
    params,
  );
  const categories = await query('SELECT name FROM categories ORDER BY id');
  const [resolution] = await query(
    `SELECT AVG(TIMESTAMPDIFF(MINUTE, c.created_at, h.resolved_at)) / 60 AS hours
     FROM complaints c
     JOIN (SELECT complaint_id, MAX(changed_at) AS resolved_at FROM status_history
           WHERE status = 'Resolved' GROUP BY complaint_id) h ON h.complaint_id = c.id
     ${clause ? `${clause} AND` : 'WHERE'} c.status = 'Resolved'`,
    params,
  );

  const empty = () => Object.fromEntries(STATUSES.map((status) => [status, 0]));
  const byStatus = empty();
  const byCategory = categories.map(({ name }) => ({ category: name, total: 0, ...empty() }));
  let total = 0;
  for (const row of counts) {
    const line = byCategory.find((item) => item.category === row.category);
    line[row.status] += row.total;
    line.total += row.total;
    byStatus[row.status] += row.total;
    total += row.total;
  }
  res.json({
    total,
    byStatus,
    byCategory,
    averageHoursToResolve: resolution.hours === null ? null : Number(resolution.hours),
  });
});

/** Quotes a CSV value and stops Excel from running text that looks like a formula. */
const csvCell = (value) => {
  const safe = String(value ?? '').replace(/^([=+\-@\t\r])/, "'$1");
  return `"${safe.replace(/"/g, '""')}"`;
};

adminRoutes.get('/summary.csv', async (req, res) => {
  const { error, clause, params } = readPeriod(req);
  if (error) return res.status(400).json({ message: error });
  const rows = await query(
    `SELECT ${COMPLAINT_COLUMNS} FROM ${COMPLAINT_TABLES} ${clause} ORDER BY c.id`,
    params,
  );
  const lines = [
    ['Complaint No', 'Title', 'Category', 'Location', 'Priority', 'Status', 'Student', 'Registration No', 'Submitted', 'Last update'],
    ...rows.map((row) => [complaintNumber(row.id), row.title, row.category, row.location, row.priority,
      row.status, row.student_name, row.student_login, row.created_at, row.updated_at]),
  ];
  res.attachment('complaint-summary.csv').type('text/csv');
  // The first character tells Excel that the file is UTF-8.
  res.send(`\uFEFF${lines.map((line) => line.map(csvCell).join(',')).join('\r\n')}\r\n`);
});
