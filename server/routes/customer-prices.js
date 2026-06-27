const router = require('express').Router();
const { v4: uuid } = require('uuid');
const { getDb } = require('../db');
const { requireAuth } = require('../auth');

// GET /api/customer-prices?product_id=xxx
router.get('/', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;
  const { product_id } = req.query;

  if (!product_id) return res.status(400).json({ error: 'product_id required' });

  const rows = db.all(
    'SELECT * FROM customer_prices WHERE tenant_id = ? AND product_id = ? ORDER BY customer_name',
    [tenantId, product_id]
  );
  res.json(rows);
});

// POST /api/customer-prices
router.post('/', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;
  const { product_id, customer_name, price } = req.body;

  if (!product_id || !customer_name || price == null) {
    return res.status(400).json({ error: 'product_id, customer_name, price 必填' });
  }

  const existing = db.get(
    'SELECT id FROM customer_prices WHERE tenant_id = ? AND product_id = ? AND customer_name = ?',
    [tenantId, product_id, customer_name]
  );
  if (existing) return res.status(409).json({ error: '该客户价格已存在' });

  const id = uuid();
  db.run('INSERT INTO customer_prices (id, tenant_id, product_id, customer_name, price) VALUES (?, ?, ?, ?, ?)',
    [id, tenantId, product_id, customer_name, price]);

  const row = db.get('SELECT * FROM customer_prices WHERE id = ?', [id]);
  res.status(201).json(row);
});

// DELETE /api/customer-prices/:id
router.delete('/:id', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;

  const row = db.get('SELECT * FROM customer_prices WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  if (!row) return res.status(404).json({ error: '记录不存在' });

  db.run('DELETE FROM customer_prices WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;