
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Register from './Register';
import Login from './Login';
import Dashboard from './Dashboard';
import Profile from './Profile';
import ForgotPassword from './ForgotPassword';
import ProtectedRoute from './ProtectedRoute';
import './App.css';

function Home() {
  return (
    <div>
      {/* Navigation Bar */}
      <nav className="navbar">
        <h2 className="logo">CareerAI</h2>

        <div className="nav-links">
          <a href="/#home">Home</a>
          <a href="/#about">About</a>
          <a href="/#features">Features</a>
        </div>

        <div className="nav-buttons">
          <a href="/login" className="login-btn">
            Login
          </a>

          <a href="/register" className="register-btn">
            Register
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="hero-content">
          <p className="tagline">YOUR CAREER, OUR INTELLIGENCE</p>

          <h1>
            Build Your Career With
            <span> AI-Powered Guidance</span>
          </h1>

          <p className="hero-description">
            Analyze your resume, discover skill gaps,
            find suitable jobs and prepare for interviews
            with CareerAI.
          </p>

          <div className="hero-buttons">
            <a href="/register" className="register-btn">
              Register
            </a>

            <a href="/#features" className="explore-btn">
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about" id="about">
        <div className="about-container">
          <p className="about-tagline">ABOUT OUR PLATFORM</p>

          <h2>About CareerAI</h2>

          <h3>
            Making Career Development
            <span> Smarter and Easier</span>
          </h3>

          <p className="about-description">
            CareerAI is an intelligent career development
            platform designed to help job seekers improve
            their professional skills and career readiness.

            Our platform analyzes resumes, identifies skill
            gaps, recommends suitable job opportunities and
            provides personalized learning guidance.
          </p>

          <div className="about-highlights">
            <div className="highlight-card">
              <h4>Resume Analysis</h4>
              <p>
                Understand your resume strengths
                and areas for improvement.
              </p>
            </div>

            <div className="highlight-card">
              <h4>Career Matching</h4>
              <p>
                Discover career opportunities
                based on your skills.
              </p>
            </div>

            <div className="highlight-card">
              <h4>Skill Development</h4>
              <p>
                Identify missing skills and
                follow a learning roadmap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <div className="features-container">
          <p className="features-tagline">WHAT WE OFFER</p>

          <h2>Explore Our Features</h2>

          <p className="features-description">
            Everything you need to take the next
            step in your career.
          </p>

          <div className="feature-cards">
            <div className="feature-card">
              <div className="feature-icon">📄</div>
              <h3>Resume Analysis</h3>
              <p>
                Analyze your resume and identify
                strengths and areas for improvement.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">💼</div>
              <h3>Job Recommendations</h3>
              <p>
                Discover job opportunities that match
                your skills and qualifications.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Skill Gap Analysis</h3>
              <p>
                Identify missing skills required
                for your desired career role.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🎓</div>
              <h3>Learning Roadmap</h3>
              <p>
                Get a personalized learning plan
                to improve your technical skills.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🎤</div>
              <h3>AI Mock Interview</h3>
              <p>
                Practice interview questions and
                improve your interview preparation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="cta" id="get-started">
        <div className="cta-container">
          <h2>Ready to Build Your Future?</h2>

          <p>
            Take the next step in your career journey
            with intelligent career guidance.
          </p>

          <a href="/register" className="register-btn">
            Register
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-about">
            <h2>CareerAI</h2>

            <p>
              Your AI-powered career development
              platform. Analyze your resume, discover
              opportunities and build your future.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="/#home">Home</a>
            <a href="/#about">About</a>
            <a href="/#features">Features</a>
            <a href="/#get-started">Get Started</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 CareerAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
