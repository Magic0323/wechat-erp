import { useState, useEffect } from 'react';
import { api } from '../api';

export default function StockPage() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState([]);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    api.getProducts({ pageSize: 999 }).then(({ rows }) => setProducts(rows));
  }, []);

  const selectProduct = async (p) => {
    setSelected(p);
    const rows = await api.getStockLogs(p.id);
    setLogs(rows);
  };

  const openStock = () => setModal({ change_qty: '', reason: '' });

  const saveStock = async (e) => {
    e.preventDefault();
    await api.addStockLog({ product_id: selected.id, change_qty: Number(modal.change_qty), reason: modal.reason });
    setModal(null);
    const rows = await api.getStockLogs(selected.id);
    setLogs(rows);
    // Refresh product list
    const { rows: prods } = await api.getProducts({ pageSize: 999 });
    setProducts(prods);
    if (selected) {
      const updated = prods.find(p => p.id === selected.id);
      if (updated) setSelected(updated);
    }
  };

  return (
    <div>
      <div className="page-header"><h1>库存管理</h1></div>

      <div style={{display:'flex',gap:24}}>
        <div style={{width:300,flexShrink:0}}>
          <div style={{fontSize:13,color:'#888',marginBottom:8}}>选择商品</div>
          <div style={{maxHeight:'60vh',overflowY:'auto',border:'1px solid #16213e',borderRadius:6}}>
            {products.map(p => (
              <div key={p.id} onClick={() => selectProduct(p)}
                style={{padding:'8px 14px',cursor:'pointer',fontSize:14,borderBottom:'1px solid #16213e',
                  background: selected?.id === p.id ? 'rgba(233,69,96,.1)' : 'transparent'}}>
                {p.code} {p.name} <span style={{color:'#888',float:'right'}}>{p.stock}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{flex:1}}>
          {selected ? (
            <>
              <div style={{marginBottom:16}}>
                <span style={{fontSize:18,color:'#e94560'}}>{selected.code} {selected.name}</span>
                <span style={{color:'#888',marginLeft:12}}>当前库存: {selected.stock}</span>
                <button className="btn btn-primary btn-sm" style={{marginLeft:16}} onClick={openStock}>入库/出库</button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>时间</th><th className="num">变动</th><th>原因</th></tr></thead>
                  <tbody>
                    {logs.length === 0 && <tr><td colSpan="3" style={{textAlign:'center',color:'#555',padding:'40px 0'}}>无记录</td></tr>}
                    {logs.map(l => (
                      <tr key={l.id}>
                        <td>{new Date(l.created_at).toLocaleString('zh-CN')}</td>
                        <td className="num" style={{color: l.change_qty > 0 ? '#4caf50' : '#e94560'}}>
                          {l.change_qty > 0 ? '+' : ''}{l.change_qty}
                        </td>
                        <td>{l.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div style={{color:'#555',textAlign:'center',padding:60}}>请从左侧选择一个商品</div>
          )}
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <form className="modal" onClick={e => e.stopPropagation()} onSubmit={saveStock}>
            <h3>库存变动</h3>
            <label>数量（正=入库，负=出库）*</label>
            <input type="number" value={modal.change_qty} onChange={e => setModal({ ...modal, change_qty: e.target.value })} required autoFocus />
            <label>原因</label>
            <input value={modal.reason} onChange={e => setModal({ ...modal, reason: e.target.value })} />
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>取消</button>
              <button type="submit" className="btn btn-primary">确认</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}