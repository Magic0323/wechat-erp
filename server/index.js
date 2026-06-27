const express = require('express');
const cors = require('cors');
const { getDb } = require('./db');

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes (no DB dependency at load time)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/stock', require('./routes/stock'));
app.use('/api/customer-prices', require('./routes/customer-prices'));

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

(async () => {
  await getDb();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ERP server: http://0.0.0.0:${PORT}`);
  });
})();