import dotenv from 'dotenv';
import pkg from 'pg';
dotenv.config();
const { Pool } = pkg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/visicare'
});
export async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}
export async function getClient() { return await pool.connect(); }
