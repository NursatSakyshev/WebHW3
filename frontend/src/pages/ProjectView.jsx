import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api, errorText } from '../api';
import Alert from '../components/Alert';

export default function ProjectView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([api(`/projects/${id}`), api(`/projects/${id}/tasks`)])
      .then(([p, t]) => {
        setProject(p);
        setTasks(t);
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="muted">Loading...</p>;
  }
  if (error) {
    return (
      <section>
        <Alert error={error} />
        <Link to="/">← All projects</Link>
      </section>
    );
  }

  return (
    <section>
      <Link to="/">← All projects</Link>
      <div className="card project-view">
        <div className="project-head">
          <div>
            <h1>{project.name} <span className={`badge ${project.status}`}>{project.status}</span></h1>
            <p>{project.description}</p>
            <p className="muted">Owner: {project.owner.name} (@{project.owner.username})</p>
          </div>
          {user?.id === project.ownerId && <Link to="/my-projects">Manage in My projects</Link>}
        </div>

        <h3>Tasks ({tasks.length})</h3>
        {tasks.length === 0 && <p className="muted">No tasks yet.</p>}
        <ul className="tasks">
          {tasks.map((task) => (
            <li key={task.id} className={`task ${task.status}`}>
              <div className="task-main">
                <strong>{task.title}</strong>
                {task.description && <p>{task.description}</p>}
                <p className="muted">
                  <span className={`badge ${task.priority}`}>{task.priority}</span>
                  {' · '}{task.status.replace('_', ' ')}
                  {task.dueDate && <> · due {task.dueDate}</>}
                  {' · '}{task.assignee ? task.assignee.name : 'unassigned'}
                </p>
                <div className="tags">
                  {task.tags.map((t) => <span key={t.id} className="tag" style={{ background: t.color }}>{t.name}</span>)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
