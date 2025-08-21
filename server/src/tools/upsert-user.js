// Usage examples:
//   node src/tools/upsert-user.js --username admin --password admin123 --role admin --phone 9999999999
//   node src/tools/upsert-user.js --username staff1 --password staff123 --role staff --phone 9000000001
//
// Requires DATABASE_URL env.
// This tool will upsert a user by LOWER(username). If not found, it creates one.
// If found, it updates username (case-insensitive), password, phone, role, is_active=true.

import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const args = process.argv.slice(2);
const arg = (name, def = undefined) => {
  const i = args.findIndex(a => a === `--${name}`);
  return i >= 0 ? args[i + 1] : def;
};

const username = arg('username');
const password = arg('password');
const role = arg('role', 'admin'); // admin or staff
const phone = arg('phone', '9999999999');
const isActive = true;

if (!username || !password) {
  console.error('Usage: node src/tools/upsert-user.js --username <u> --password <p> [--role admin|staff] [--phone <digits>]');
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
async function main() {
  const hash = await bcrypt.hash(password, 10);

  // find by LOWER(username)
  const sel = await pool.query(
    `SELECT id FROM users WHERE LOWER(username)=LOWER($1) LIMIT 1`,
    [username]
  );

  if (sel.rowCount === 0) {
    const ins = await pool.query(
      `INSERT INTO users (username, phone, password_hash, name, role, is_active)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, username, phone, role, is_active, created_at`,
      [username, phone, hash, username, role, isActive]
    );
    console.log('✅ Created user:', ins.rows[0]);
  } else {
    const id = sel.rows[0].id;
    const upd = await pool.query(
      `UPDATE users
          SET username=$2,
              phone=$3,
              password_hash=$4,
              role=$5,
              is_active=$6
        WHERE id=$1
        RETURNING id, username, phone, role, is_active, created_at`,
      [id, username, phone, hash, role, isActive]
    );
    console.log('✅ Updated user:', upd.rows[0]);
  }
}

main()
  .catch(e => { console.error('❌ Failed:', e); process.exit(1); })
  .finally(async ()=>{ await pool.end(); });
