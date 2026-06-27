import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const emptyForm = { code: '', name: '', color: '', unit_price: '', stock: '' };

export default function ProductsPage() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | { title, data }
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { rows, total: t } = await api.getProducts({ page, pageSize: 30, search });
    setRows(rows);
    setTotal(t);
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetch(); }, [fetch]);

  const openCreate = () => setModal({ title: '新增商品', data: { ...emptyForm } });
  const openEdit = (r) => setModal({ title: '编辑商品', data: { ...r } });
  const closeModal = () => setModal(null);

  const save = async (e) => {
    e.preventDefault();
    const d = modal.data;
    const body = { code: d.code, name: d.name, color: d.color, unit_price: Number(d.unit_price) || 0, stock: Number(d.stock) || 0 };
    if (d.id) {
      await api.updateProduct(d.id, body);
    } else {
      await api.createProduct(body);
    }
    closeModal();
    fetch();
  };

  const del = async (id) => {
    if (!confirm('确认删除？')) return;
    await api.deleteProduct(id);
    fetch();
  };

  const pages = Math.ceil(total / 30);

  return (
    <div>
      <div className="page-header">
        <h1>商品管理</h1>
        <div className="actions">
          <button className="btn btn-primary" onClick={openCreate}>+ 新增</button>
        </div>
      </div>
      <div className="search-bar">
        <input placeholder="搜索货号/名称/颜色..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>货号</th><th>名称</th><th>颜色</th><th className="num">单价</th><th className="num">库存</th><th>操作</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="6" style={{textAlign:'center',color:'#555',padding:'40px 0'}}>{loading ? '加载中...' : '暂无数据'}</td></tr>}
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.code}</td><td>{r.name}</td><td>{r.color}</td>
                <td className="num">{r.unit_price}</td><td className="num">{r.stock}</td>
                <td>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>编辑</button>
                  <button className="btn btn-danger btn-sm" style={{marginLeft:4}} onClick={() => del(r.id)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</button>
          <span>{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)}>下一页</button>
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <form className="modal" onClick={e => e.stopPropagation()} onSubmit={save}>
            <h3>{modal.title}</h3>
            <label>货号 *</label>
            <input value={modal.data.code} onChange={e => setModal({ ...modal, data: { ...modal.data, code: e.target.value } })} required />
            <label>名称</label>
            <input value={modal.data.name} onChange={e => setModal({ ...modal, data: { ...modal.data, name: e.target.value } })} />
            <label>颜色</label>
            <input value={modal.data.color} onChange={e => setModal({ ...modal, data: { ...modal.data, color: e.target.value } })} />
            <label>单价</label>
            <input type="number" step="0.01" value={modal.data.unit_price} onChange={e => setModal({ ...modal, data: { ...modal.data, unit_price: e.target.value } })} />
            <label>库存</label>
            <input type="number" value={modal.data.stock} onChange={e => setModal({ ...modal, data: { ...modal.data, stock: e.target.value } })} />
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>取消</button>
              <button type="submit" className="btn btn-primary">保存</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}