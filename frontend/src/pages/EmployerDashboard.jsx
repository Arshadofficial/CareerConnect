import { useEffect, useState } from 'react';
import api from '../api';

function EmployerDashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    title: '',
    company: user.companyName || '',
    location: '',
    jobType: 'Full-Time',
    experienceLevel: 'Entry Level',
    salary: '',
    description: '',
    requirements: '',
  });

  const loadJobs = async () => {
    const res = await api.get('/jobs/employer/mine');
    setJobs(res.data);
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setMessage('');
    await api.post('/jobs', form);
    setForm({
      title: '',
      company: user.companyName || '',
      location: '',
      jobType: 'Full-Time',
      experienceLevel: 'Entry Level',
      salary: '',
      description: '',
      requirements: '',
    });
    setMessage('Job advertisement published!');
    loadJobs();
  };

  const toggleJobStatus = async (job) => {
    const newStatus = job.status === 'Open' ? 'Closed' : 'Open';
    await api.patch(`/jobs/${job._id}`, { status: newStatus });
    loadJobs();
  };

  const deleteJob = async (jobId) => {
    await api.delete(`/jobs/${jobId}`);
    if (selectedJobId === jobId) {
      setSelectedJobId(null);
      setApplicants([]);
    }
    loadJobs();
  };

  const viewApplicants = async (jobId) => {
    setSelectedJobId(jobId);
    const res = await api.get(`/applications/job/${jobId}`);
    setApplicants(res.data);
  };

  const updateAppStatus = async (appId, status) => {
    await api.patch(`/applications/${appId}/status`, { status });
    viewApplicants(selectedJobId);
  };

  return (
    <div className="grid-2">
      {/* Left column: Publish a job */}
      <div>
        <div className="card">
          <h2 style={{ marginBottom: 14 }}>Publish a Job Vacancy</h2>
          {message && <div className="alert alert-success">{message}</div>}

          <form onSubmit={handleCreateJob}>
            <div className="form-group">
              <label>Job Title</label>
              <input name="title" value={form.title} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Company</label>
              <input name="company" value={form.company} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                name="location"
                placeholder="e.g. Remote, Chicago, IL"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Job Type</label>
                <select name="jobType" value={form.jobType} onChange={handleChange}>
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
              <div className="form-group">
                <label>Experience Level</label>
                <select
                  name="experienceLevel"
                  value={form.experienceLevel}
                  onChange={handleChange}
                >
                  <option value="Entry Level">Entry Level</option>
                  <option value="Mid Level">Mid Level</option>
                  <option value="Senior Level">Senior Level</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Salary / Compensation</label>
              <input
                name="salary"
                placeholder="e.g. $45,000 / year"
                value={form.salary}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Job Description</label>
              <textarea
                rows="3"
                name="description"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Requirements</label>
              <textarea
                rows="2"
                name="requirements"
                value={form.requirements}
                onChange={handleChange}
              />
            </div>
            <button type="submit" className="btn">
              Publish Job
            </button>
          </form>
        </div>
      </div>

      {/* Right column: My posted jobs & applicants */}
      <div>
        <h2 style={{ marginBottom: 12 }}>My Posted Jobs ({jobs.length})</h2>
        {jobs.length === 0 ? (
          <div className="card">
            <p className="muted">You haven't posted any jobs yet.</p>
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="card">
              <div className="row-between">
                <div>
                  <h3>{job.title}</h3>
                  <p className="muted">
                    {job.location} &bull; {job.jobType}
                  </p>
                </div>
                <span className={`badge badge-${job.status}`}>{job.status}</span>
              </div>

              <div className="gap-sm" style={{ marginTop: 12 }}>
                <button className="btn btn-sm" onClick={() => viewApplicants(job._id)}>
                  Review Applicants
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => toggleJobStatus(job)}
                >
                  {job.status === 'Open' ? 'Close Job' : 'Reopen Job'}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteJob(job._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}

        {selectedJobId && (
          <div className="card" style={{ borderColor: '#2563eb' }}>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <h3>Applicants ({applicants.length})</h3>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setSelectedJobId(null)}
              >
                Close
              </button>
            </div>

            {applicants.length === 0 ? (
              <p className="muted">No applications received for this job yet.</p>
            ) : (
              applicants.map((app) => (
                <div
                  key={app._id}
                  style={{ padding: '12px 0', borderTop: '1px solid #e2e8f0' }}
                >
                  <div className="row-between">
                    <strong>{app.seeker?.name}</strong>
                    <span className={`badge badge-${app.status}`}>{app.status}</span>
                  </div>
                  <p className="muted">
                    {app.seeker?.email} &bull; {app.seeker?.phone || 'No phone'}
                  </p>
                  {app.seeker?.skills && (
                    <p style={{ fontSize: '0.9rem', marginTop: 4 }}>
                      <strong>Skills:</strong> {app.seeker.skills}
                    </p>
                  )}
                  {app.seeker?.education && (
                    <p style={{ fontSize: '0.9rem' }}>
                      <strong>Education:</strong> {app.seeker.education}
                    </p>
                  )}
                  {app.coverNote && (
                    <p style={{ fontSize: '0.9rem', marginTop: 4 }}>
                      <strong>Note:</strong> {app.coverNote}
                    </p>
                  )}
                  {app.resumeLink && (
                    <p style={{ fontSize: '0.9rem' }}>
                      <strong>Resume:</strong>{' '}
                      <a href={app.resumeLink} target="_blank" rel="noreferrer">
                        View Link
                      </a>
                    </p>
                  )}

                  <div className="gap-sm" style={{ marginTop: 8 }}>
                    {['Reviewed', 'Accepted', 'Rejected'].map((st) => (
                      <button
                        key={st}
                        className="btn btn-outline btn-sm"
                        onClick={() => updateAppStatus(app._id, st)}
                      >
                        Mark {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployerDashboard;
