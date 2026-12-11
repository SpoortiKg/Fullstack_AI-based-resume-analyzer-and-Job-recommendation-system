
import { useState } from 'react';
import './Login.css';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    const email = formData.get('email').trim();
    const password = formData.get('password');

    setError('');
    setSuccess('');

    try {
      setLoading(true);

      const response = await fetch(
        'https://careerai-backend-dcxu.onrender.com/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Invalid email or password.'
        );
      }

      if (!data.token) {
        throw new Error('Login token was not received.');
      }

      localStorage.setItem('token', data.token);

      setSuccess(
        data.message || 'Login successful! Welcome back.'
      );

      form.reset();
      setShowPassword(false);

      navigate('/dashboard');
      return;

    } catch (err) {
      setError(
        err.message || 'Unable to connect to the server.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">

        <h2>Welcome Back!</h2>

        <p>Login to continue your CareerAI journey.</p>

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            required
          />

          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="Enter your password"
            required
          />

          <p style={{ textAlign: 'right', margin: '5px 0 15px' }}>
            <Link
              to="/forgot-password"
              style={{
                color: '#2563eb',
                textDecoration: 'none',
                fontSize: '14px'
              }}
            >
              Forgot Password?
            </Link>
          </p>

          <label className="show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) =>
                setShowPassword(e.target.checked)
              }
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
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="register-link">
          Don't have an account?
          <a href="/register"> Register</a>
        </p>

      </div>
    </div>
  );
}

export default Login;
