import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function LoginPage() {
  const { login, register, user } = useAuth();
  const nav = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) { nav('/', { replace: true }); return null; }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await register(username, password, tenantName || username);
      } else {
        await login(username, password);
      }
      nav('/');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={submit}>
        <h2>{isRegister ? '注册' : '登录'}</h2>
        <label>用户名</label>
        <input value={username} onChange={e => setUsername(e.target.value)} required autoFocus />
        <label>密码</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        {isRegister && (
          <>
            <label>店铺名称</label>
            <input value={tenantName} onChange={e => setTenantName(e.target.value)} placeholder="选填，默认同用户名" />
          </>
        )}
        {error && <div className="error">{error}</div>}
        <button type="submit" disabled={loading}>{loading ? '处理中...' : (isRegister ? '注册' : '登录')}</button>
        <div className="toggle">
          {isRegister ? '已有账号？' : '没有账号？'}
          <a onClick={() => { setIsRegister(!isRegister); setError(''); }}>{isRegister ? '登录' : '注册'}</a>
        </div>
      </form>
    </div>
  );
}