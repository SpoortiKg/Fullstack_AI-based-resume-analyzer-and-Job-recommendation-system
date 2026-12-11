
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();

  const securityQuestions = [
    'What is your childhood nickname?',
    'What is the name of your first school?',
    'What is your favorite food?',
    'What is the name of your best friend?',
    'What is your favorite movie?'
  ];

  const [profile, setProfile] = useState({
    name: '',
    email: ''
  });

  const [securityData, setSecurityData] = useState({
    securityQuestion: '',
    securityAnswer: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [securityMessage, setSecurityMessage] = useState('');
  const [securityError, setSecurityError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(
        'https://careerai-backend-dcxu.onrender.com/api/auth/profile',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load profile.');
      }

      setProfile({
        name: data.user.name,
        email: data.user.email
      });

      setSecurityData((previousData) => ({
        ...previousData,
        securityQuestion: data.user.securityQuestion || ''
      }));

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((previousProfile) => ({
      ...previousProfile,
      [name]: value
    }));
  }

  function handleSecurityChange(event) {
    const { name, value } = event.target;

    setSecurityData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage('');
    setError('');

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!profile.name.trim() || !profile.email.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        'https://careerai-backend-dcxu.onrender.com/api/auth/profile',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: profile.name,
            email: profile.email
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update profile.');
      }

      setProfile({
        name: data.user.name,
        email: data.user.email
      });

      setMessage(data.message);

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSecuritySubmit(event) {
    event.preventDefault();

    setSecurityMessage('');
    setSecurityError('');

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    if (
      !securityData.securityQuestion ||
      !securityData.securityAnswer.trim()
    ) {
      setSecurityError('Please select a question and enter your answer.');
      return;
    }

    try {
      setSavingSecurity(true);

      const response = await fetch(
        'https://careerai-backend-dcxu.onrender.com/api/auth/security-question',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            securityQuestion: securityData.securityQuestion,
            securityAnswer: securityData.securityAnswer
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to save security question.'
        );
      }

      setSecurityMessage(data.message);

      setSecurityData((previousData) => ({
        ...previousData,
        securityAnswer: ''
      }));

    } catch (err) {
      setSecurityError(err.message);
    } finally {
      setSavingSecurity(false);
    }
  }

  if (loading) {
    return <div className="profile-container">Loading profile...</div>;
  }

  return (
    <div className="profile-container">

      <div className="profile-card">

        <h1>My Profile</h1>

        <p className="profile-subtitle">
          View and update your CareerAI account details.
        </p>

        {message && (
          <p className="profile-success">{message}</p>
        )}

        {error && (
          <p className="profile-error">{error}</p>
        )}

        {/* PERSONAL INFORMATION */}
        <form onSubmit={handleSubmit}>

          <div className="profile-field">
            <label htmlFor="name">Full Name</label>

            <input
              type="text"
              id="name"
              name="name"
              value={profile.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="email">Email Address</label>

            <input
              type="email"
              id="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <button
            type="submit"
            className="profile-save-btn"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

        </form>

        <hr className="profile-divider" />

        
        <hr className="profile-divider" />

        <button
          className="profile-back-btn"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>

      </div>

    </div>
  );
}

export default Profile;
