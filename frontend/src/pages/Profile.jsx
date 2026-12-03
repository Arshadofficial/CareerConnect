import { useEffect, useState } from 'react';
import api from '../api';

function Profile({ user, onUserUpdate }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    skills: '',
    education: '',
    experience: '',
    bio: '',
    companyName: '',
    companyDescription: '',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/auth/profile').then((res) => {
      setForm({
        name: res.data.name || '',
        phone: res.data.phone || '',
        skills: res.data.skills || '',
        education: res.data.education || '',
        experience: res.data.experience || '',
        bio: res.data.bio || '',
        companyName: res.data.companyName || '',
        companyDescription: res.data.companyDescription || '',
      });
    });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    const res = await api.put('/auth/profile', form);
    onUserUpdate(res.data);
    setMessage('Profile updated successfully!');
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div className="card">
        <h2 style={{ marginBottom: 6 }}>My Profile</h2>
        <p className="muted" style={{ marginBottom: 16 }}>
          Role: <strong>{user.role.toUpperCase()}</strong> &bull; {user.email}
        </p>

        {message && <div className="alert alert-success">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input name="phone" value={form.phone} onChange={handleChange} />
          </div>

          {user.role === 'seeker' && (
            <>
              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input
                  name="skills"
                  placeholder="e.g. JavaScript, React, Excel, Communication"
                  value={form.skills}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Education</label>
                <input
                  name="education"
                  placeholder="e.g. B.Sc. Computer Science"
                  value={form.education}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Experience Level</label>
                <input
                  name="experience"
                  placeholder="e.g. First Job / Fresher, 1 year"
                  value={form.experience}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Short Bio / Career Summary</label>
                <textarea rows="3" name="bio" value={form.bio} onChange={handleChange} />
              </div>
            </>
          )}

          {user.role === 'employer' && (
            <>
              <div className="form-group">
                <label>Company Name</label>
                <input name="companyName" value={form.companyName} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Company Description</label>
                <textarea
                  rows="3"
                  name="companyDescription"
                  value={form.companyDescription}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <button type="submit" className="btn">
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;
