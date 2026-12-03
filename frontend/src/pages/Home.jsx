import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Home({ user }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');

  // Quick apply state
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (location) params.location = location;
      if (jobType) params.jobType = jobType;
      if (experienceLevel) params.experienceLevel = experienceLevel;

      const res = await api.get('/jobs', { params });
      setJobs(res.data);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load jobs' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleApply = async (e, jobId) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await api.post('/applications', { jobId, coverNote, resumeLink });
      setMessage({ type: 'success', text: 'Application submitted successfully!' });
      setApplyingJobId(null);
      setCoverNote('');
      setResumeLink('');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit application',
      });
    }
  };

  return (
    <div>
      <div className="hero">
        <h1>Find Your Next Opportunity on Career Connect</h1>
        <p>
          Connecting first-time job seekers and experienced candidates directly with employers.
        </p>
      </div>

      <form onSubmit={handleSearch} className="card search-bar">
        <input
          type="text"
          placeholder="Search job title, company, or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="text"
          placeholder="Location (e.g. Remote, New York)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
          <option value="">All Job Types</option>
          <option value="Full-Time">Full-Time</option>
          <option value="Part-Time">Part-Time</option>
          <option value="Internship">Internship</option>
          <option value="Remote">Remote</option>
        </select>
        <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
          <option value="">All Levels</option>
          <option value="Entry Level">Entry Level</option>
          <option value="Mid Level">Mid Level</option>
          <option value="Senior Level">Senior Level</option>
        </select>
        <button type="submit" className="btn">
          Search
        </button>
      </form>

      {message.text && (
        <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <p className="muted">Loading available jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="card">
          <p className="muted">No matching job vacancies found.</p>
        </div>
      ) : (
        jobs.map((job) => (
          <div key={job._id} className="card">
            <div className="row-between">
              <div>
                <h3>{job.title}</h3>
                <p className="muted">
                  {job.company} &bull; {job.location} &bull; {job.salary}
                </p>
              </div>
              <div className="gap-sm">
                <span className="badge">{job.jobType}</span>
                <span className="badge">{job.experienceLevel}</span>
              </div>
            </div>

            <p style={{ marginTop: 12 }}>{job.description}</p>
            {job.requirements && (
              <p className="muted" style={{ marginTop: 6 }}>
                <strong>Requirements:</strong> {job.requirements}
              </p>
            )}

            <div style={{ marginTop: 14 }}>
              {!user && (
                <Link to="/login" className="btn btn-outline btn-sm">
                  Login as Job Seeker to Apply
                </Link>
              )}

              {user && user.role === 'seeker' && applyingJobId !== job._id && (
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    setApplyingJobId(job._id);
                    setMessage({ type: '', text: '' });
                  }}
                >
                  Apply Now
                </button>
              )}

              {user && user.role === 'seeker' && applyingJobId === job._id && (
                <form
                  onSubmit={(e) => handleApply(e, job._id)}
                  style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}
                >
                  <div className="form-group">
                    <label>Short Cover Note</label>
                    <textarea
                      rows="2"
                      placeholder="Why are you a good fit for this role?"
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Resume / Portfolio Link (optional)</label>
                    <input
                      type="text"
                      placeholder="https://drive.google.com/..."
                      value={resumeLink}
                      onChange={(e) => setResumeLink(e.target.value)}
                    />
                  </div>
                  <div className="gap-sm">
                    <button type="submit" className="btn btn-sm">
                      Submit Application
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setApplyingJobId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Home;
