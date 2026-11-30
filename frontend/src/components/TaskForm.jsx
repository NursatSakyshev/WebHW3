import { useState } from 'react';
import useAction from '../useAction';
import Alert from './Alert';

export default function TaskForm({ initial, users, tags, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    status: initial?.status || 'todo',
    priority: initial?.priority || 'medium',
    dueDate: initial?.dueDate || '',
    assigneeId: initial?.assigneeId ? String(initial.assigneeId) : '',
    tagIds: initial?.tags?.map((t) => t.id) || [],
  });
  const { run, loading, error } = useAction();

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  function toggleTag(id) {
    const tagIds = form.tagIds.includes(id) ? form.tagIds.filter((t) => t !== id) : [...form.tagIds, id];
    setForm({ ...form, tagIds });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const body = {
      ...form,
      description: form.description.trim() || null,
      dueDate: form.dueDate || null,
      assigneeId: form.assigneeId ? Number(form.assigneeId) : null,
    };
    const saved = await run(() => onSubmit(body));
    if (saved && !initial) {
      setForm({ ...form, title: '', description: '', dueDate: '', tagIds: [] });
    }
  }

  return (
    <form className="form task-form" onSubmit={handleSubmit}>
      <Alert error={error} />
      <input placeholder="Task title" value={form.title} onChange={set('title')} required />
      <textarea placeholder="Description" value={form.description} onChange={set('description')} />
      <div className="row">
        <select value={form.status} onChange={set('status')}>
          <option value="todo">todo</option>
          <option value="in_progress">in progress</option>
          <option value="done">done</option>
        </select>
        <select value={form.priority} onChange={set('priority')}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
        <input type="date" value={form.dueDate} onChange={set('dueDate')} />
        <select value={form.assigneeId} onChange={set('assigneeId')}>
          <option value="">Unassigned</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>
      <div className="tags">
        {tags.map((t) => (
          <label key={t.id} className="tag-check">
            <input type="checkbox" checked={form.tagIds.includes(t.id)} onChange={() => toggleTag(t.id)} />
            <span className="tag" style={{ background: t.color }}>{t.name}</span>
          </label>
        ))}
      </div>
      <div className="row">
        <button disabled={loading}>{loading ? 'Saving...' : submitLabel}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
