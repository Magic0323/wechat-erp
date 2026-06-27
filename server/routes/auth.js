const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');
const { getDb } = require('../db');
const { signToken, requireAuth } = require('../auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { username, password, tenantName } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码必填' });
  }

  const db = await getDb();

  // Check username uniqueness
  const existing = db.get('SELECT id FROM users WHERE username = ?', [username]);
  if (existing) {
    return res.status(409).json({ error: '用户名已存在' });
  }

  const tenantId = uuid();
  const userId = uuid();
  const hash = bcrypt.hashSync(password, 10);

  db.run('INSERT INTO tenants (id, name) VALUES (?, ?)', [tenantId, tenantName || username]);
  db.run('INSERT INTO users (id, tenant_id, username, password_hash) VALUES (?, ?, ?, ?)',
    [userId, tenantId, username, hash]);

  const token = signToken({ userId, tenantId, username });
  res.json({ token, tenantId, tenantName: tenantName || username, username });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码必填' });
  }

  const db = await getDb();
  const user = db.get('SELECT u.*, t.name as tenant_name FROM users u JOIN tenants t ON t.id = u.tenant_id WHERE u.username = ?', [username]);
  if (!user) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  if (!bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  const token = signToken({ userId: user.id, tenantId: user.tenant_id, username: user.username });
  res.json({ token, tenantId: user.tenant_id, tenantName: user.tenant_name, username: user.username });
});

// GET /api/auth/me — current user info
router.get('/me', requireAuth, async (req, res) => {
  const db = await getDb();
  const user = db.get('SELECT u.*, t.name as tenant_name FROM users u JOIN tenants t ON t.id = u.tenant_id WHERE u.id = ?', [req.user.userId]);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  res.json({ username: user.username, tenantId: user.tenant_id, tenantName: user.tenant_name });
});

module.exports = router;