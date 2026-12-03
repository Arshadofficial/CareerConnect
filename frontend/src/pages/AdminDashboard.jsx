import { useEffect, useState } from 'react';
import api from '../api';

function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalJobs: 0, totalApplications: 0 });
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('');

  const loadAdminData = async () => {
    const [statsRes, usersRes, jobsRes] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/jobs'),
    ]);
    setStats(statsRes.data);
    setUsers(usersRes.data);
    setJobs(jobsRes.data);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const toggleUser = async (id) => {
    setMessage('');
    try {
      await api.patch(`/admin/users/${id}/toggle`);
      setMessage('User status updated.');
      loadAdminData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Action failed');
    }
  };

  const deleteUser = async (id) => {
    setMessage('');
    try {
      await api.delete(`/admin/users/${id}`);
      setMessage('User deleted.');
      loadAdminData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Action failed');
    }
  };

  const deleteJob = async (id) => {
    setMessage('');
    await api.delete(`/admin/jobs/${id}`);
    setMessage('Job listing removed.');
    loadAdminData();
  };

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Administrator Dashboard</h2>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="stats-row">
        <div className="stat-box">
          <h2>{stats.totalUsers}</h2>
          <p>Registered Users</p>
        </div>
        <div className="stat-box">
          <h2>{stats.totalJobs}</h2>
          <p>Total Job Listings</p>
        </div>
        <div className="stat-box">
          <h2>{stats.totalApplications}</h2>
          <p>Total Applications</p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Manage Users</h3>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-Open' : 'badge-Closed'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    {u.role !== 'admin' ? (
                      <div className="gap-sm">
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => toggleUser(u._id)}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => deleteUser(u._id)}
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span className="muted">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Manage Job Listings</h3>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Company</th>
                <th>Posted By</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j._id}>
                  <td>{j.title}</td>
                  <td>{j.company}</td>
                  <td>{j.employer?.email || 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${j.status}`}>{j.status}</span>
                  </td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteJob(j._id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
