
import { useState } from 'react';
import './Register.css';

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = formData.get('name').trim();
    const email = formData.get('email').trim();
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    setError('');
    setSuccess('');

    const namePattern = /^[A-Za-z]+([ '-][A-Za-z]+)*$/;

    if (!namePattern.test(name)) {
      setError('Please enter a valid name using only letters.');
      return;
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        'https://careerai-backend-dcxu.onrender.com/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Registration failed. Please try again.'
        );
      }

      setSuccess(
        data.message || 'Registration successful! Welcome to CareerAI.'
      );

      form.reset();
      setShowPassword(false);

    } catch (err) {
      setError(
        err.message || 'Unable to connect to the server.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="register-container">
      <div className="register-box">

        <h2>Create Your Account</h2>

        <p>Join CareerAI and build your future.</p>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            pattern="[A-Za-z]+([ '-][A-Za-z]+)*"
            title="Name should contain only letters, spaces, hyphens or apostrophes."
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            required
          />

          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="Create password"
            minLength="8"
            required
          />

          <input
            type={showPassword ? 'text' : 'password'}
            name="confirmPassword"
            placeholder="Confirm password"
            minLength="8"
            required
          />

          <label>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show Password
          </label>

          {error && (
            <p style={{ color: 'red' }}>{error}</p>
          )}

          {success && (
            <p style={{ color: 'green' }}>{success}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>

        </form>

        <p className="login-link">
          Already have an account? <a href="/login">Login</a>
        </p>

      </div>
    </div>
  );
}

export default Register;
