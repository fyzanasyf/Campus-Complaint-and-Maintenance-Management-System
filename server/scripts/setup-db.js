// Creates the database from database/campus_complaints.sql without phpMyAdmin.
// It replaces existing data, so it asks for --reset if the database is there.
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { config } from '../src/config.js';

const { database, ...server } = config.db;

try {
  const connection = await mysql.createConnection({ ...server, multipleStatements: true });
  const [existing] = await connection.query('SHOW DATABASES LIKE ?', [database]);
  if (existing.length && !process.argv.includes('--reset')) {
    console.log(`Database "${database}" already exists, so nothing was changed.`);
    console.log('To delete it and start again with sample data: npm run setup-db -- --reset');
  } else {
    const file = await readFile(new URL('../../database/campus_complaints.sql', import.meta.url), 'utf8');
    await connection.query(file.replaceAll('`campus_complaints`', `\`${database}\``));
    console.log(`Database "${database}" is ready.`);
  }
  await connection.end();
} catch (error) {
  console.error(`Could not set up the database: ${error.message || error.code}`);
  if (error.code === 'ECONNREFUSED') console.error('Start MySQL in the XAMPP Control Panel and try again.');
  process.exit(1);
}
