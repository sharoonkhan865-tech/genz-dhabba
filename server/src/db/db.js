import 'dotenv/config';
import Database from 'better-sqlite3';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const databasePath = path.resolve(process.cwd(), process.env.DB_PATH || './src/db/genz_dhabba.db');

mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);
db.pragma('foreign_keys = ON');

const schema = readFileSync(path.join(currentDirectory, 'schema.sql'), 'utf8');
db.exec(schema);

const userColumns = db.pragma('table_info(users)');
if (!userColumns.some((column) => column.name === 'is_verified')) {
  db.exec('ALTER TABLE users ADD COLUMN is_verified INTEGER NOT NULL DEFAULT 1 CHECK (is_verified IN (0, 1))');
}

const otpColumns = db.pragma('table_info(email_otps)');
if (!otpColumns.some((column) => column.name === 'purpose')) {
  db.exec("ALTER TABLE email_otps ADD COLUMN purpose TEXT NOT NULL DEFAULT 'verification' CHECK (purpose IN ('verification', 'password_reset'))");
}

export default db;
