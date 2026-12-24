import mysql from 'mysql2/promise';
import { config } from './config.js';

export const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  // Dates come back as plain "YYYY-MM-DD HH:MM:SS" text in the computer's own
  // time, so no time-zone conversion happens between MySQL and the browser.
  dateStrings: true,
});

/** Runs a prepared statement. Values are always passed separately from the SQL. */
export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

/** Runs several statements as one unit: either all of them are saved or none. */
export async function transaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
