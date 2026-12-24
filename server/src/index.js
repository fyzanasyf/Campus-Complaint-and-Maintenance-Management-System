import { app } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';

const server = app.listen(config.port, '127.0.0.1', async (error) => {
  if (error) return; // reported by the handler below
  console.log(`Campus Complaint System: http://localhost:${config.port}`);
  try {
    await pool.query('SELECT 1 FROM users LIMIT 1');
    console.log(`Connected to MySQL database "${config.db.database}".`);
  } catch (problem) {
    console.error(`\nMySQL is not ready (${problem.code}).`);
    console.error('1. Start MySQL in the XAMPP Control Panel.');
    console.error('2. Import database/campus_complaints.sql in phpMyAdmin, or run "npm run setup-db".\n');
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${config.port} is already in use. Close the other program or set PORT in server/.env.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});
