const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.db');

let dbInstance = null;

class Database {
  constructor(sqlDb, saveFn) {
    this._db = sqlDb;
    this._save = saveFn;
  }

  run(sql, params = []) {
    this._db.run(this._bind(sql, params));
    this._save();
    return this;
  }

  all(sql, params = []) {
    const results = this._db.exec(this._bind(sql, params));
    if (!results.length) return [];
    const { columns, values } = results[0];
    return values.map(row => {
      const obj = {};
      columns.forEach((col, j) => { obj[col] = row[j]; });
      return obj;
    });
  }

  get(sql, params = []) {
    return this.all(sql, params)[0] || null;
  }

  exec(sql) {
    this._db.run(sql);
    this._save();
  }

  _bind(sql, params) {
    let i = 0;
    return sql.replace(/\?/g, () => {
      const val = params[i++];
      if (val === null || val === undefined) return 'NULL';
      if (typeof val === 'number') return String(val);
      return `'${String(val).replace(/'/g, "''")}'`;
    });
  }
}

async function getDb() {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  let buffer;
  try {
    buffer = fs.readFileSync(DB_PATH);
  } catch (_) {
    buffer = null;
  }

  const sqlDb = buffer ? new SQL.Database(buffer) : new SQL.Database();
  const saveFn = () => {
    const data = sqlDb.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  };

  const db = new Database(sqlDb, saveFn);

  // Enable WAL-like behavior via pragma
  db.exec('PRAGMA foreign_keys = ON');

  // Migrations
  db.exec(`
    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id),
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id),
      code TEXT NOT NULL,
      name TEXT DEFAULT '',
      color TEXT DEFAULT '',
      unit_price REAL DEFAULT 0,
      stock INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(tenant_id, code)
    );

    CREATE TABLE IF NOT EXISTS stock_logs (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id),
      product_id TEXT NOT NULL REFERENCES products(id),
      change_qty INTEGER NOT NULL,
      reason TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customer_prices (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES tenants(id),
      product_id TEXT NOT NULL REFERENCES products(id),
      customer_name TEXT NOT NULL,
      price REAL NOT NULL,
      UNIQUE(tenant_id, product_id, customer_name)
    );
  `);

  dbInstance = db;
  return db;
}

module.exports = { getDb };