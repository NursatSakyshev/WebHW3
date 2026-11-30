import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errorText } from '../api';
import Alert from '../components/Alert';

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to="/my-projects" replace />;
  }

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    required: true,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signup(form);
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(errorText(err));
      setLoading(false);
    }
  }

  return (
    <form className="form narrow" onSubmit={handleSubmit}>
      <h1>Sign up</h1>
      <Alert error={error} />
      <label>Name<input {...field('name')} /></label>
      <label>Username<input {...field('username')} /></label>
      <label>Email<input type="email" {...field('email')} /></label>
      <label>Password<input type="password" minLength={8} {...field('password')} /></label>
      <button disabled={loading}>{loading ? 'Creating account...' : 'Sign up'}</button>
      <p className="muted">Have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
