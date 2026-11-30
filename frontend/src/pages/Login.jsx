import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errorText } from '../api';
import Alert from '../components/Alert';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/my-projects" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.username, form.password);
      navigate(location.state?.from || '/my-projects', { replace: true });
    } catch (err) {
      setError(errorText(err));
      setLoading(false);
    }
  }

  return (
    <form className="form narrow" onSubmit={handleSubmit}>
      <h1>Log in</h1>
      <Alert error={error} />
      <label>
        Username
        <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
      </label>
      <label>
        Password
        <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      </label>
      <button disabled={loading}>{loading ? 'Logging in...' : 'Log in'}</button>
      <p className="muted">No account? <Link to="/signup">Sign up</Link></p>
    </form>
  );
}
