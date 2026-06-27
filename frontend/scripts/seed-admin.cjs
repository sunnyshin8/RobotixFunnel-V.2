const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({ connectionString: 'postgresql://robotix:robotix@localhost:5432/robotixfunnel' });

async function seedAdmin() {
  const email = 'admin@example.com';
  const password = 'supersecret';
  const passwordHash = await bcrypt.hash(password, 12);
  const id = 'admin_' + Date.now().toString(36);

  // Check if admin already exists
  const existing = await pool.query("SELECT id FROM admin_users WHERE email = $1", [email]);
  if (existing.rows.length > 0) {
    console.log('Admin user already exists, updating password...');
    await pool.query("UPDATE admin_users SET password_hash = $1 WHERE email = $2", [passwordHash, email]);
    console.log('Password updated.');
  } else {
    await pool.query(
      `INSERT INTO admin_users (id, email, password_hash, first_name, last_name, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())`,
      [id, email, passwordHash, 'Admin', 'User', 'admin']
    );
    console.log('Admin user created successfully.');
  }

  console.log(`  Email: ${email}`);
  console.log(`  Password: ${password}`);
  await pool.end();
}

seedAdmin().catch(err => { console.error(err); pool.end(); process.exit(1); });
