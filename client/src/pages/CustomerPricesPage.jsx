import { useState, useEffect } from 'react';
import { api } from '../api';

export default function CustomerPricesPage() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [prices, setPrices] = useState([]);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    api.getProducts({ pageSize: 999 }).then(({ rows }) => setProducts(rows));
  }, []);

  const selectProduct = async (p) => {
    setSelected(p);
    const rows = await api.getCustomerPrices(p.id);
    setPrices(rows);
  };

  const openAdd = () => setModal({ customer_name: '', price: '' });

  const save = async (e) => {
    e.preventDefault();
    await api.addCustomerPrice({ product_id: selected.id, customer_name: modal.customer_name, price: Number(modal.price) });
    setModal(null);
    const rows = await api.getCustomerPrices(selected.id);
    setPrices(rows);
  };

  const del = async (id) => {
    if (!confirm('确认删除？')) return;
    await api.deleteCustomerPrice(id);
    const rows = await api.getCustomerPrices(selected.id);
    setPrices(rows);
  };

  return (
    <div>
      <div className="page-header"><h1>客户价格</h1></div>

      <div style={{display:'flex',gap:24}}>
        <div style={{width:300,flexShrink:0}}>
          <div style={{fontSize:13,color:'#888',marginBottom:8}}>选择商品</div>
          <div style={{maxHeight:'60vh',overflowY:'auto',border:'1px solid #16213e',borderRadius:6}}>
            {products.map(p => (
              <div key={p.id} onClick={() => selectProduct(p)}
                style={{padding:'8px 14px',cursor:'pointer',fontSize:14,borderBottom:'1px solid #16213e',
                  background: selected?.id === p.id ? 'rgba(233,69,96,.1)' : 'transparent'}}>
                {p.code} {p.name} <span style={{color:'#888',float:'right'}}>{p.unit_price}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{flex:1}}>
          {selected ? (
            <>
              <div style={{marginBottom:16}}>
                <span style={{fontSize:18,color:'#e94560'}}>{selected.code} {selected.name}</span>
                <span style={{color:'#888',marginLeft:12}}>默认单价: {selected.unit_price}</span>
                <button className="btn btn-primary btn-sm" style={{marginLeft:16}} onClick={openAdd}>+ 添加</button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>客户</th><th className="num">专属价格</th><th>操作</th></tr></thead>
                  <tbody>
                    {prices.length === 0 && <tr><td colSpan="3" style={{textAlign:'center',color:'#555',padding:'40px 0'}}>无客户价格</td></tr>}
                    {prices.map(p => (
                      <tr key={p.id}>
                        <td>{p.customer_name}</td>
                        <td className="num">{p.price}</td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => del(p.id)}>删除</button></td>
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
          <form className="modal" onClick={e => e.stopPropagation()} onSubmit={save}>
            <h3>添加客户价格</h3>
            <label>客户名 *</label>
            <input value={modal.customer_name} onChange={e => setModal({ ...modal, customer_name: e.target.value })} required autoFocus />
            <label>专属价格 *</label>
            <input type="number" step="0.01" value={modal.price} onChange={e => setModal({ ...modal, price: e.target.value })} required />
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>取消</button>
              <button type="submit" className="btn btn-primary">保存</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}