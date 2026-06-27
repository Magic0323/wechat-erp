const router = require('express').Router();
const { v4: uuid } = require('uuid');
const { getDb } = require('../db');
const { requireAuth } = require('../auth');

// GET /api/stock — all stock logs for a product
router.get('/', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;
  const { product_id } = req.query;

  if (!product_id) return res.status(400).json({ error: 'product_id required' });

  const rows = db.all(
    'SELECT * FROM stock_logs WHERE tenant_id = ? AND product_id = ? ORDER BY created_at DESC',
    [tenantId, product_id]
  );
  res.json(rows);
});

// POST /api/stock — add stock log (入库/出库)
router.post('/', requireAuth, async (req, res) => {
  const db = await getDb();
  const { tenantId } = req.user;
  const { product_id, change_qty, reason } = req.body;

  if (!product_id || change_qty == null) {
    return res.status(400).json({ error: 'product_id 和 change_qty 必填' });
  }

  const product = db.get('SELECT * FROM products WHERE id = ? AND tenant_id = ?', [product_id, tenantId]);
  if (!product) return res.status(404).json({ error: '商品不存在' });

  const id = uuid();
  const now = new Date().toISOString();
  db.run('INSERT INTO stock_logs (id, tenant_id, product_id, change_qty, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [id, tenantId, product_id, change_qty, reason || '', now]);

  db.run('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?',
    [change_qty, now, product_id]);

  const updated = db.get('SELECT * FROM products WHERE id = ?', [product_id]);
  res.status(201).json({ product: updated });
});

module.exports = router;