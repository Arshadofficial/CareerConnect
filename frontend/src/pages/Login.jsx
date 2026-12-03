import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      onLogin(res.data.token, res.data.user);

      if (res.data.user.role === 'employer') navigate('/employer');
      else if (res.data.user.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('123456');
  };

  return (
    <div style={{ maxWidth: 440, margin: '20px auto' }}>
      <div className="card">
        <h2 style={{ marginBottom: 14 }}>Login to Career Connect</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn" style={{ width: '100%' }}>
            Login
          </button>
        </form>

        <p className="muted" style={{ marginTop: 14, textAlign: 'center' }}>
          New here? <Link to="/register">Create an account</Link>
        </p>

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
          <p className="muted" style={{ marginBottom: 8 }}>
            <strong>Quick Demo Accounts</strong> (password: <code>123456</code>):
          </p>
          <div className="gap-sm">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo('seeker@careerconnect.com')}
            >
              Job Seeker
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo('employer@careerconnect.com')}
            >
              Employer
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo('admin@careerconnect.com')}
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
