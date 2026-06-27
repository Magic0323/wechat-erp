import { useState, useEffect } from 'react';
import { api } from '../api';

export default function DashboardPage() {
  const [stats, setStats] = useState({ productCount: 0, totalStock: 0 });

  useEffect(() => {
    api.getProducts({ pageSize: 1 }).then(({ total }) => {
      setStats(s => ({ ...s, productCount: total }));
    });
    api.getProducts({ pageSize: 999 }).then(({ rows }) => {
      setStats(s => ({ ...s, totalStock: rows.reduce((sum, r) => sum + r.stock, 0) }));
    });
  }, []);

  return (
    <div>
      <div className="page-header"><h1>仪表盘</h1></div>
      <div className="stats">
        <div className="stat-card">
          <div className="label">商品总数</div>
          <div className="value">{stats.productCount}</div>
        </div>
        <div className="stat-card">
          <div className="label">库存总量</div>
          <div className="value">{stats.totalStock}</div>
        </div>
      </div>
    </div>
  );
}