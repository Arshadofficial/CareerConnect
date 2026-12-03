import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function SeekerDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/applications/mine')
      .then((res) => setApplications(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 16 }}>
        <h2>My Job Applications</h2>
        <Link to="/" className="btn btn-sm">
          Find More Jobs
        </Link>
      </div>

      {loading ? (
        <p className="muted">Loading applications...</p>
      ) : applications.length === 0 ? (
        <div className="card">
          <p className="muted">
            You have not applied to any jobs yet. <Link to="/">Browse open jobs</Link>.
          </p>
        </div>
      ) : (
        applications.map((app) => (
          <div key={app._id} className="card">
            <div className="row-between">
              <div>
                <h3>{app.job ? app.job.title : 'Job Removed'}</h3>
                {app.job && (
                  <p className="muted">
                    {app.job.company} &bull; {app.job.location} &bull; {app.job.jobType}
                  </p>
                )}
              </div>
              <span className={`badge badge-${app.status}`}>{app.status}</span>
            </div>
            {app.coverNote && (
              <p style={{ marginTop: 10 }}>
                <strong>Your Cover Note:</strong> {app.coverNote}
              </p>
            )}
            <p className="muted" style={{ marginTop: 6 }}>
              Applied on {new Date(app.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default SeekerDashboard;
