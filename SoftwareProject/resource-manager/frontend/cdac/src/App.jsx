import { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [userid, setUserid] = useState(localStorage.getItem('userid') || '');

  const handleLoginSuccess = (newToken, newUserid) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('userid', newUserid);
    setToken(newToken);
    setUserid(newUserid);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userid');
    setToken('');
    setUserid('');
  };

  return (
    <div>
      {!token ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : (
        <Dashboard token={token} userid={userid} onLogout={handleLogout} />
      )}
    </div>
  );
}
