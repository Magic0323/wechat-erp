import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav('/login');
  };

  return (
    <div className="layout">
      <nav className="sidebar">
        <h2>微信 ERP</h2>
        <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>仪表盘</NavLink>
        <NavLink to="/products" className={({ isActive }) => isActive ? 'active' : ''}>商品管理</NavLink>
        <NavLink to="/stock" className={({ isActive }) => isActive ? 'active' : ''}>库存管理</NavLink>
        <NavLink to="/customer-prices" className={({ isActive }) => isActive ? 'active' : ''}>客户价格</NavLink>
      </nav>
      <div className="main">
        <header className="header">
          <span className="info">{user?.tenantName} / {user?.username}</span>
          <button onClick={handleLogout}>退出</button>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}