import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api, errorText } from '../api';
import useAction from '../useAction';
import Alert from '../components/Alert';
import ProjectForm from '../components/ProjectForm';
import TaskForm from '../components/TaskForm';

function TaskItem({ task, users, tags, onChanged, onDeleted }) {
  const [editing, setEditing] = useState(false);
  const { run, loading, error } = useAction();

  async function changeStatus(status) {
    const updated = await run(() => api(`/tasks/${task.id}`, { method: 'PATCH', body: { status } }));
    if (updated) {
      onChanged(updated);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete task "${task.title}"?`)) {
      return;
    }
    const ok = await run(() => api(`/tasks/${task.id}`, { method: 'DELETE' }).then(() => true));
    if (ok) {
      onDeleted(task.id);
    }
  }

  async function save(body) {
    const updated = await api(`/tasks/${task.id}`, { method: 'PUT', body: { ...body, projectId: task.projectId } });
    onChanged(updated);
    setEditing(false);
    return updated;
  }

  if (editing) {
    return (
      <li className="task">
        <TaskForm initial={task} users={users} tags={tags} submitLabel="Save" onSubmit={save} onCancel={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className={`task ${task.status}`}>
      <div className="task-main">
        <strong>{task.title}</strong>
        {task.description && <p>{task.description}</p>}
        <p className="muted">
          <span className={`badge ${task.priority}`}>{task.priority}</span>
          {task.dueDate && <> · due {task.dueDate}</>}
          {' · '}{task.assignee ? task.assignee.name : 'unassigned'}
        </p>
        <div className="tags">
          {task.tags.map((t) => <span key={t.id} className="tag" style={{ background: t.color }}>{t.name}</span>)}
        </div>
        <Alert error={error} />
      </div>
      <div className="task-actions">
        <select value={task.status} disabled={loading} onChange={(e) => changeStatus(e.target.value)}>
          <option value="todo">todo</option>
          <option value="in_progress">in progress</option>
          <option value="done">done</option>
        </select>
        <button className="secondary" onClick={() => setEditing(true)}>Edit</button>
        <button className="danger" disabled={loading} onClick={remove}>Delete</button>
      </div>
    </li>
  );
}

function AssignedTask({ task, onChanged }) {
  const { run, loading, error } = useAction();

  async function changeStatus(status) {
    const updated = await run(() => api(`/tasks/${task.id}`, { method: 'PATCH', body: { status } }));
    if (updated) {
      onChanged(updated);
    }
  }

  return (
    <li className={`task ${task.status}`}>
      <div className="task-main">
        <strong>{task.title}</strong>
        <p className="muted">
          <Link to={`/projects/${task.project.id}`}>{task.project.name}</Link>
          {' · '}<span className={`badge ${task.priority}`}>{task.priority}</span>
          {task.dueDate && <> · due {task.dueDate}</>}
        </p>
        <div className="tags">
          {task.tags.map((t) => <span key={t.id} className="tag" style={{ background: t.color }}>{t.name}</span>)}
        </div>
        <Alert error={error} />
      </div>
      <div className="task-actions">
        <select value={task.status} disabled={loading} onChange={(e) => changeStatus(e.target.value)}>
          <option value="todo">todo</option>
          <option value="in_progress">in progress</option>
          <option value="done">done</option>
        </select>
      </div>
    </li>
  );
}

function AssignedTasks({ userId }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/users/${userId}/tasks`)
      .then(setTasks)
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [userId]);

  function replaceTask(updated) {
    setTasks((list) => list.map((t) => (t.id === updated.id ? { ...t, status: updated.status } : t)));
  }

  return (
    <div className="card assigned">
      <h2>Assigned to me</h2>
      {loading && <p className="muted">Loading...</p>}
      <Alert error={error} />
      {!loading && !error && tasks.length === 0 && <p className="muted">No tasks are assigned to you.</p>}
      <ul className="tasks">
        {tasks.map((task) => <AssignedTask key={task.id} task={task} onChanged={replaceTask} />)}
      </ul>
    </div>
  );
}

function ProjectDetails({ project, users, tags, onUpdated, onDeleted }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const deleteAction = useAction();

  useEffect(() => {
    setLoading(true);
    setError('');
    setEditing(false);
    api(`/projects/${project.id}/tasks`)
      .then(setTasks)
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [project.id]);

  async function saveProject(body) {
    const updated = await api(`/projects/${project.id}`, { method: 'PUT', body });
    onUpdated(updated);
    setEditing(false);
    return updated;
  }

  async function removeProject() {
    if (!window.confirm(`Delete project "${project.name}" and all its tasks?`)) {
      return;
    }
    const ok = await deleteAction.run(() => api(`/projects/${project.id}`, { method: 'DELETE' }).then(() => true));
    if (ok) {
      onDeleted(project.id);
    }
  }

  async function createTask(body) {
    const task = await api('/tasks', { method: 'POST', body: { ...body, projectId: project.id } });
    setTasks((list) => [...list, task]);
    return task;
  }

  const replaceTask = (task) => setTasks((list) => list.map((t) => (t.id === task.id ? task : t)));
  const removeTask = (id) => setTasks((list) => list.filter((t) => t.id !== id));

  return (
    <div className="card">
      {editing ? (
        <ProjectForm initial={project} submitLabel="Save" onSubmit={saveProject} onCancel={() => setEditing(false)} />
      ) : (
        <div className="project-head">
          <div>
            <h2>{project.name} <span className={`badge ${project.status}`}>{project.status}</span></h2>
            <p>{project.description}</p>
          </div>
          <div className="row">
            <button className="secondary" onClick={() => setEditing(true)}>Edit</button>
            <button className="danger" disabled={deleteAction.loading} onClick={removeProject}>Delete</button>
          </div>
        </div>
      )}
      <Alert error={deleteAction.error} />

      <h3>Tasks</h3>
      {loading && <p className="muted">Loading tasks...</p>}
      <Alert error={error} />
      {!loading && !error && tasks.length === 0 && <p className="muted">No tasks yet.</p>}
      <ul className="tasks">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} users={users} tags={tags} onChanged={replaceTask} onDeleted={removeTask} />
        ))}
      </ul>

      <h3>New task</h3>
      <TaskForm users={users} tags={tags} submitLabel="Add task" onSubmit={createTask} />
    </div>
  );
}

export default function MyProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ownProjects, allUsers, allTags] = await Promise.all([
        api(`/users/${user.id}/projects`),
        api('/users'),
        api('/tags'),
      ]);
      setProjects(ownProjects);
      setUsers(allUsers);
      setTags(allTags);
      setSelectedId((id) => id ?? ownProjects[0]?.id ?? null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function createProject(body) {
    const project = await api('/projects', { method: 'POST', body });
    setProjects((list) => [...list, project]);
    setSelectedId(project.id);
    return project;
  }

  function handleUpdated(project) {
    setProjects((list) => list.map((p) => (p.id === project.id ? project : p)));
  }

  function handleDeleted(id) {
    const rest = projects.filter((p) => p.id !== id);
    setProjects(rest);
    setSelectedId(rest[0]?.id ?? null);
  }

  if (loading) {
    return <p className="muted">Loading...</p>;
  }
  if (error) {
    return (
      <section>
        <Alert error={error} />
        <button onClick={load}>Retry</button>
      </section>
    );
  }

  const selected = projects.find((p) => p.id === selectedId);

  return (
    <>
    <AssignedTasks userId={user.id} />
    <section className="layout">
      <aside>
        <h2>My projects</h2>
        <ul className="project-list">
          {projects.map((p) => (
            <li key={p.id}>
              <button className={p.id === selectedId ? 'item active' : 'item'} onClick={() => setSelectedId(p.id)}>
                {p.name}
              </button>
            </li>
          ))}
        </ul>
        {projects.length === 0 && <p className="muted">You have no projects yet.</p>}
        <h3>New project</h3>
        <ProjectForm submitLabel="Create" onSubmit={createProject} />
      </aside>
      <div>
        {selected ? (
          <ProjectDetails
            key={selected.id}
            project={selected}
            users={users}
            tags={tags}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
          />
        ) : (
          <p className="muted">Select or create a project.</p>
        )}
      </div>
    </section>
    </>
  );
}
