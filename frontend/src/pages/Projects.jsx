import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorText } from '../api';
import Alert from '../components/Alert';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/projects')
      .then(setProjects)
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h1>All projects</h1>
      {loading && <p className="muted">Loading...</p>}
      <Alert error={error} />
      <div className="grid">
        {projects.map((p) => (
          <Link key={p.id} to={`/projects/${p.id}`} className="card card-link">
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <p className="muted">
              <span className={`badge ${p.status}`}>{p.status}</span> · owner @{p.owner?.username}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
