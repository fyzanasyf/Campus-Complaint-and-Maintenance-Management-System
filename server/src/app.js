import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authRoutes } from './routes/auth.js';
import { complaintRoutes } from './routes/complaints.js';
import { adminRoutes } from './routes/admin.js';

const PUBLIC_FOLDER = fileURLToPath(new URL('../public', import.meta.url));

// Problems that mean "MySQL is not ready", as opposed to a bug in the program.
const DATABASE_PROBLEMS = {
  ECONNREFUSED: 'The database is not running. Start MySQL in the XAMPP Control Panel.',
  ER_BAD_DB_ERROR: 'The database "campus_complaints" was not found. Import database/campus_complaints.sql in phpMyAdmin.',
  ER_NO_SUCH_TABLE: 'The database tables are missing. Import database/campus_complaints.sql in phpMyAdmin.',
  ER_ACCESS_DENIED_ERROR: 'MySQL refused the user name or password. Check server/.env.',
};

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'This address does not exist.' }));

// The built React app. Unknown addresses return index.html so that refreshing a
// page such as /complaints/3 works.
app.use(express.static(PUBLIC_FOLDER));
app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: PUBLIC_FOLDER }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type?.startsWith('entity.')) {
    return res.status(400).json({ message: 'The request could not be read.' });
  }
  const databaseMessage = DATABASE_PROBLEMS[error.code];
  if (databaseMessage) {
    console.error(databaseMessage);
    return res.status(503).json({ message: databaseMessage });
  }
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server. Please try again.' });
});
