import { useState } from 'react';
import useAction from '../useAction';
import Alert from './Alert';

export default function ProjectForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    description: initial?.description || '',
    status: initial?.status || 'active',
  });
  const { run, loading, error } = useAction();

  async function handleSubmit(e) {
    e.preventDefault();
    const body = { ...form, description: form.description.trim() || null };
    const saved = await run(() => onSubmit(body));
    if (saved && !initial) {
      setForm({ name: '', description: '', status: 'active' });
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <Alert error={error} />
      <input placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
        <option value="active">active</option>
        <option value="archived">archived</option>
      </select>
      <div className="row">
        <button disabled={loading}>{loading ? 'Saving...' : submitLabel}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
