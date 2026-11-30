import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import useAction from '../useAction';
import Alert from '../components/Alert';

function UsernameForm() {
  const { user, setUser } = useAuth();
  const [username, setUsername] = useState(user.username);
  const { run, loading, error, success } = useAction();

  async function handleSubmit(e) {
    e.preventDefault();
    const updated = await run(() => api('/me/username', { method: 'PATCH', body: { username } }), 'Username updated');
    if (updated) {
      setUser({ ...user, username: updated.username });
    }
  }

  return (
    <form className="form card" onSubmit={handleSubmit}>
      <h2>Change username</h2>
      <Alert error={error} success={success} />
      <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
      <button disabled={loading || username === user.username}>{loading ? 'Saving...' : 'Save'}</button>
    </form>
  );
}

function PasswordForm() {
  const empty = { currentPassword: '', newPassword: '', confirm: '' };
  const [form, setForm] = useState(empty);
  const [mismatch, setMismatch] = useState('');
  const { run, loading, error, success } = useAction();

  const field = (name) => ({
    type: 'password',
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    required: true,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      setMismatch('Passwords do not match');
      return;
    }
    setMismatch('');
    const { currentPassword, newPassword } = form;
    const result = await run(
      () => api('/me/password', { method: 'PATCH', body: { currentPassword, newPassword } }),
      'Password changed'
    );
    if (result) {
      setForm(empty);
    }
  }

  return (
    <form className="form card" onSubmit={handleSubmit}>
      <h2>Change password</h2>
      <Alert error={mismatch || error} success={success} />
      <label>Current password<input {...field('currentPassword')} /></label>
      <label>New password<input minLength={8} {...field('newPassword')} /></label>
      <label>Repeat new password<input {...field('confirm')} /></label>
      <button disabled={loading}>{loading ? 'Saving...' : 'Change password'}</button>
    </form>
  );
}

function AboutForm() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    position: user.profile?.position || '',
    location: user.profile?.location || '',
    bio: user.profile?.bio || '',
  });
  const { run, loading, error, success } = useAction();

  async function handleSubmit(e) {
    e.preventDefault();
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() || null]));
    const profile = await run(() => api('/me/profile', { method: 'PUT', body }), 'Profile saved');
    if (profile) {
      setUser({ ...user, profile });
    }
  }

  return (
    <form className="form card" onSubmit={handleSubmit}>
      <h2>About me</h2>
      <Alert error={error} success={success} />
      <label>Position<input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} /></label>
      <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
      <label>Bio<textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
      <button disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
    </form>
  );
}

export default function Profile() {
  const { user } = useAuth();

  return (
    <section>
      <h1>Profile</h1>
      <div className="card">
        <dl className="info">
          <dt>Name</dt><dd>{user.name}</dd>
          <dt>Username</dt><dd>@{user.username}</dd>
          <dt>Email</dt><dd>{user.email}</dd>
          <dt>Role</dt><dd>{user.role}</dd>
          <dt>Position</dt><dd>{user.profile?.position || '—'}</dd>
          <dt>Location</dt><dd>{user.profile?.location || '—'}</dd>
          <dt>Bio</dt><dd>{user.profile?.bio || '—'}</dd>
          <dt>Member since</dt><dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
        </dl>
      </div>
      <div className="grid">
        <UsernameForm />
        <PasswordForm />
        <AboutForm />
      </div>
    </section>
  );
}
