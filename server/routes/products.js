const router = require('express').Router();
const { v4: uuid } = require('uuid');
const { getDb } = require('../db');
const { requireAuth } = require('../auth');

// GET /api/products — list with pagination + search
router.get('/', requireAuth, async (req, res) => {
  const db = await getDb();
  const { page = 1, pageSize = 50, search = '' } = req.query;
  const offset = (Number(page) - 1) * Number(pageSize);
  const limit = Number(pageSize);
  const { tenantId } = req.user;

  let where = 'WHERE tenant_id = ?';
  const params = [tenantId];
  if (search) {
    where += ' AND (code LIKE ? OR name LIKE ? OR color LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  const total = db.get(`SELECT COUNT(*) as count FROM products ${where}`, params).count;
  const rows = db.all(`SELECT * FROM products ${where} ORDER BY code LIMIT ? OFFSET ?`, [...params, limit, offset]);

  res.json({ rows, total, page: Number(page), pageSize: limit });
});

// GET /api/products/lookup?code=xxx — public endpoint for order parser
router.get('/lookup', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.json(null);

  const db = await getDb();
  const row = db.get('SELECT code, name, color, unit_price FROM products WHERE code = ?', [code]);
  res.json(row || null);
});

// POST /api/products — create
router.post('/', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;
  const { code, name, color, unit_price, stock } = req.body;

  if (!code) return res.status(400).json({ error: '货号必填' });

  const existing = db.get('SELECT id FROM products WHERE tenant_id = ? AND code = ?', [tenantId, code]);
  if (existing) return res.status(409).json({ error: '货号已存在' });

  const id = uuid();
  const now = new Date().toISOString();
  db.run('INSERT INTO products (id, tenant_id, code, name, color, unit_price, stock, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, tenantId, code, name || '', color || '', unit_price || 0, stock || 0, now, now]);

  const row = db.get('SELECT * FROM products WHERE id = ?', [id]);
  res.status(201).json(row);
});

// PUT /api/products/:id — update
router.put('/:id', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;
  const { code, name, color, unit_price } = req.body;

  const row = db.get('SELECT * FROM products WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  if (!row) return res.status(404).json({ error: '商品不存在' });

  const now = new Date().toISOString();
  db.run('UPDATE products SET code = ?, name = ?, color = ?, unit_price = ?, updated_at = ? WHERE id = ?',
    [code || row.code, name ?? row.name, color ?? row.color, unit_price ?? row.unit_price, now, req.params.id]);

  const updated = db.get('SELECT * FROM products WHERE id = ?', [req.params.id]);
  res.json(updated);
});

// DELETE /api/products/:id
router.delete('/:id', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;

  const row = db.get('SELECT * FROM products WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  if (!row) return res.status(404).json({ error: '商品不存在' });

  db.run('DELETE FROM stock_logs WHERE product_id = ?', [req.params.id]);
  db.run('DELETE FROM customer_prices WHERE product_id = ?', [req.params.id]);
  db.run('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// POST /api/products/import — batch import CSV/Excel
router.post('/import', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;
  const { rows } = req.body; // array of { code, name, color, unit_price, stock }

  if (!Array.isArray(rows) || rows.length === 0) {
    return res.status(400).json({ error: '没有数据' });
  }

  const now = new Date().toISOString();
  let added = 0, skipped = 0;

  for (const r of rows) {
    if (!r.code) continue;
    const existing = db.get('SELECT id FROM products WHERE tenant_id = ? AND code = ?', [tenantId, r.code]);
    if (existing) { skipped++; continue; }

    const id = uuid();
    db.run('INSERT INTO products (id, tenant_id, code, name, color, unit_price, stock, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, tenantId, r.code, r.name || '', r.color || '', r.unit_price || 0, r.stock || 0, now, now]);
    added++;
  }

  res.json({ added, skipped });
});

module.exports = router;