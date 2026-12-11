
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [extractedText, setExtractedText] = useState('');
  const [extractedSkills, setExtractedSkills] = useState(null);
  const [resumeScore, setResumeScore] = useState(null);
  const [scoreBreakdown, setScoreBreakdown] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [jobRecommendations, setJobRecommendations] = useState([]);

  // Resume History States
  const [resumeHistory, setResumeHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  // Clear current analysis results
  function clearResults() {
    setExtractedText('');
    setExtractedSkills(null);
    setResumeScore(null);
    setScoreBreakdown(null);
    setAnalysis(null);
    setJobRecommendations([]);
  }

  // Fetch Resume History from MongoDB
  async function loadResumeHistory() {
    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    try {
      setHistoryLoading(true);
      setHistoryError('');

      const response = await fetch(
        'https://careerai-backend-dcxu.onrender.com/api/resume/history',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load resume history.'
        );
      }

      setResumeHistory(data.history || []);

    } catch (err) {
      setHistoryError(
        err.message || 'Unable to load resume history.'
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  // Automatically load history when Dashboard opens
  useEffect(() => {
    loadResumeHistory();
  }, []);

  // Display a previously saved analysis
  function viewPreviousAnalysis(item) {
    setExtractedText('');
    setExtractedSkills(item.extractedSkills || null);
    setResumeScore(item.resumeScore ?? null);
    setScoreBreakdown(item.scoreBreakdown || null);
    setAnalysis(item.analysis || null);
    setJobRecommendations(item.jobRecommendations || []);

    setMessage(`Showing saved analysis for ${item.originalName}`);
    setError('');

    document.getElementById('analysis-results')?.scrollIntoView({
      behavior: 'smooth'
    });
  }

  // Delete individual resume history
  async function deleteResumeHistory(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this resume analysis? This action cannot be undone.'
    );

    if (!confirmDelete) {
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    try {
      setDeletingId(id);
      setHistoryError('');

      const response = await fetch(
        `https://careerai-backend-dcxu.onrender.com/api/resume/history/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to delete resume history.'
        );
      }

      setResumeHistory((previousHistory) =>
        previousHistory.filter((item) => item._id !== id)
      );

      setMessage(data.message || 'Resume history deleted successfully.');

    } catch (err) {
      setHistoryError(
        err.message || 'Unable to delete resume history.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  // Generate PDF report for current or previous analysis
  function handleDownloadReport(reportData = null) {
    const report = reportData || {
      originalName: 'Current Resume',
      resumeScore,
      scoreBreakdown,
      extractedSkills,
      analysis,
      jobRecommendations
    };

    if (report.resumeScore === null || report.resumeScore === undefined) {
      setError('No resume analysis available for downloading.');
      return;
    }

    try {
      const doc = new jsPDF();

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      let y = 20;
      const margin = 15;
      const contentWidth = pageWidth - margin * 2;

      // Add text with automatic page handling
      function addText(text, fontSize = 11, isBold = false) {
        doc.setFont('helvetica', isBold ? 'bold' : 'normal');
        doc.setFontSize(fontSize);

        const lines = doc.splitTextToSize(
          String(text ?? ''),
          contentWidth
        );

        const lineHeight = fontSize * 0.45;

        if (y + lines.length * lineHeight > pageHeight - 15) {
          doc.addPage();
          y = 20;
        }

        doc.text(lines, margin, y);
        y += lines.length * lineHeight + 3;
      }

      // Add section heading
      function addHeading(heading) {
        y += 4;

        if (y > pageHeight - 25) {
          doc.addPage();
          y = 20;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text(heading, margin, y);

        y += 8;
      }

      // Report title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);

      doc.text('CareerAI', pageWidth / 2, y, {
        align: 'center'
      });

      y += 9;

      doc.setFontSize(15);

      doc.text('Resume Analysis Report', pageWidth / 2, y, {
        align: 'center'
      });

      y += 12;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      doc.text(
        `Resume: ${report.originalName || 'Resume'}`,
        margin,
        y
      );

      y += 7;

      doc.text(
        `Generated on: ${new Date().toLocaleString()}`,
        margin,
        y
      );

      y += 12;

      // Resume score
      addHeading('1. Resume Score');

      addText(
        `Overall Resume Score: ${report.resumeScore}/100`,
        13,
        true
      );

      // Score Breakdown
      if (report.scoreBreakdown) {
        addHeading('2. Score Breakdown');

        Object.entries(report.scoreBreakdown).forEach(
          ([category, score]) => {
            addText(
              `${category.replace(/([A-Z])/g, ' $1')}: ${score} marks`
            );
          }
        );
      }

      // Extracted Skills
      if (report.extractedSkills) {
        addHeading('3. Extracted Skills');

        Object.entries(report.extractedSkills)
          .filter(([category]) => category !== 'allSkills')
          .forEach(([category, skills]) => {
            addText(
              category.replace(/([A-Z])/g, ' $1'),
              11,
              true
            );

            addText(
              Array.isArray(skills) && skills.length > 0
                ? skills.join(', ')
                : 'None detected'
            );
          });
      }

      // Resume Strengths
      if (report.analysis) {
        addHeading('4. Resume Strengths');

        (report.analysis.strengths || []).forEach((item, index) => {
          addText(`${index + 1}. ${item}`);
        });

        if (!report.analysis.strengths?.length) {
          addText('No strengths identified.');
        }

        // Weaknesses
        addHeading('5. Areas to Improve');

        (report.analysis.weaknesses || []).forEach((item, index) => {
          addText(`${index + 1}. ${item}`);
        });

        if (!report.analysis.weaknesses?.length) {
          addText('No major weaknesses identified.');
        }

        // Missing Skills
        addHeading('6. Suggested Skills to Explore');

        addText(
          (report.analysis.missingSkills || []).join(', ') ||
          'No suggested skills available.'
        );

        // Suggestions
        addHeading('7. Suggestions for Improvement');

        (report.analysis.suggestions || []).forEach((item, index) => {
          addText(`${index + 1}. ${item}`);
        });

        if (!report.analysis.suggestions?.length) {
          addText('No additional suggestions.');
        }
      }

      // Job Recommendations
      if (report.jobRecommendations?.length > 0) {
        addHeading('8. Recommended Jobs');

        report.jobRecommendations.forEach((job, index) => {
          addText(`${index + 1}. ${job.title}`, 12, true);
          addText(`Company: ${job.company}`);
          addText(`Location: ${job.location}`);
          addText(`Experience: ${job.experience}`);
          addText(`Skill Match: ${job.matchPercentage}%`);

          addText(
            `Matched Skills: ${(job.matchedSkills || []).join(', ') || 'None'}`
          );

          addText(
            `Skills to Explore: ${(job.missingSkills || []).join(', ') || 'None'}`
          );

          y += 3;
        });
      }

      // Footer note
      addText(
        'Note: Job recommendations are generated from the project database and are not verified live vacancies.'
      );

      // Create a safe PDF filename
      const safeName = (report.originalName || 'Resume')
        .replace(/\.pdf$/i, '')
        .replace(/[^a-z0-9_-]/gi, '_');

      doc.save(`CareerAI_${safeName}_Analysis_Report.pdf`);

      setMessage('Your PDF report has been downloaded successfully!');
      setError('');

    } catch (err) {
      console.error('PDF Generation Error:', err);
      setError('Unable to generate the PDF report. Please try again.');
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  // Upload and analyze resume
  async function handleUpload() {
    if (!resume) {
      setError('Please select a PDF resume first.');
      setMessage('');
      return;
    }

    setError('');
    setMessage('');
    clearResults();

    const formData = new FormData();
    formData.append('resume', resume);

    try {
      setLoading(true);

      const response = await fetch(
        'https://careerai-backend-dcxu.onrender.com/api/resume/upload',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Resume upload failed.');
      }

      setMessage(data.message);
      setExtractedText(data.extractedText || '');
      setExtractedSkills(data.extractedSkills || null);
      setResumeScore(data.resumeScore ?? null);
      setScoreBreakdown(data.scoreBreakdown || null);
      setAnalysis(data.analysis || null);
      setJobRecommendations(data.jobRecommendations || []);

      setResume(null);

      await loadResumeHistory();

    } catch (err) {
      setError(err.message || 'Unable to upload resume.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard">

      {/* Navigation Bar */}
      <nav className="dashboard-navbar">
        <h2>CareerAI</h2>

        <div>
          <a href="/dashboard">Dashboard</a>

          <button onClick={() => navigate('/profile')}>
            My Profile
          </button>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">

        <h1>Welcome to CareerAI!</h1>

        <p>
          Your personal Resume Analyzer
          and Job Recommendation System.
        </p>

        {/* Dashboard Cards */}
        <div className="dashboard-cards">

          <div className="dashboard-card">
            <h2>Upload Resume</h2>

            <p>Select your resume in PDF format.</p>

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                setResume(e.target.files[0] || null);
                setError('');
                setMessage('');
                clearResults();
              }}
            />

            {resume && (
              <p>Selected: {resume.name}</p>
            )}

            <button
              onClick={handleUpload}
              disabled={loading}
            >
              {loading ? 'Analyzing...' : 'Upload & Analyze Resume'}
            </button>

            {message && (
              <p style={{ color: 'green' }}>{message}</p>
            )}

            {error && (
              <p style={{ color: 'red' }}>{error}</p>
            )}
          </div>

          <div className="dashboard-card">
            <h2>Analyze Resume</h2>

            <p>
              View your skills, resume score and improvement suggestions.
            </p>

            <button
              disabled={!analysis}
              onClick={() => {
                document.getElementById('analysis-results')?.scrollIntoView({
                  behavior: 'smooth'
                });
              }}
            >
              View Analysis
            </button>
          </div>

          <div className="dashboard-card">
            <h2>Job Recommendations</h2>

            <p>Find jobs that match your skills.</p>

            <button
              disabled={jobRecommendations.length === 0}
              onClick={() => {
                document.getElementById('job-results')?.scrollIntoView({
                  behavior: 'smooth'
                });
              }}
            >
              Explore Jobs
            </button>
          </div>

        </div>

        {/* RESUME HISTORY */}
        <div className="result-section" id="resume-history">

          <h2>Resume Analysis History</h2>

          <p>
            View your previously uploaded and analyzed resumes.
          </p>

          {/* Refresh History Button */}
          <button
            onClick={loadResumeHistory}
            disabled={historyLoading}
          >
            {historyLoading ? 'Refreshing...' : '🔄 Refresh History'}
          </button>

          {historyError && (
            <p style={{ color: 'red' }}>
              {historyError}
            </p>
          )}

          {historyLoading && resumeHistory.length === 0 && (
            <p>Loading your resume history...</p>
          )}

          {!historyLoading && resumeHistory.length === 0 && !historyError && (
            <p>
              No resume history found. Upload your first resume to get started!
            </p>
          )}

          {/* Individual History Records */}
          {resumeHistory.map((item) => (
            <div className="result-card" key={item._id}>

              <h3>{item.originalName}</h3>

              <p>
                <strong>Resume Score:</strong>{' '}
                {item.resumeScore}/100
              </p>

              <p>
                <strong>Upload Date:</strong>{' '}
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleString()
                  : 'Date unavailable'}
              </p>

              <div className="history-buttons">

                {/* View Previous Analysis */}
                <button
                  onClick={() => viewPreviousAnalysis(item)}
                >
                  📊 View Previous Analysis
                </button>

                {/* Download Previous Analysis PDF */}
                <button
                  onClick={() => handleDownloadReport(item)}
                >
                  📄 Download PDF Report
                </button>

                {/* Delete History */}
                <button
                  onClick={() => deleteResumeHistory(item._id)}
                  disabled={deletingId === item._id}
                  style={{
                    backgroundColor: '#dc2626',
                    color: 'white'
                  }}
                >
                  {deletingId === item._id ? 'Deleting...' : '🗑 Delete'}
                </button>

              </div>

            </div>
          ))}

        </div>

        {/* RESUME ANALYSIS RESULTS */}
        {resumeScore !== null && (
          <div className="result-section" id="analysis-results">

            <h2>Resume Analysis Results</h2>

            <button
              onClick={() => handleDownloadReport()}
              style={{
                backgroundColor: '#2563eb',
                color: 'white',
                marginBottom: '20px'
              }}
            >
              📄 Download PDF Report
            </button>

            <div className="score-card">
              <h3>Your Resume Score</h3>

              <div className="score-number">
                {resumeScore}/100
              </div>

              <p>
                {resumeScore >= 80
                  ? 'Excellent resume!'
                  : resumeScore >= 60
                  ? 'Good resume. There is room for improvement.'
                  : resumeScore >= 40
                  ? 'Your resume needs some improvements.'
                  : 'Your resume needs significant improvement.'}
              </p>
            </div>

            {/* Score Breakdown */}
            {scoreBreakdown && (
              <div className="result-card">
                <h3>Score Breakdown</h3>

                {Object.entries(scoreBreakdown).map(([category, score]) => (
                  <div className="breakdown-item" key={category}>
                    <span>
                      {category.replace(/([A-Z])/g, ' $1')}
                    </span>

                    <strong>{score} marks</strong>
                  </div>
                ))}
              </div>
            )}

            {/* Extracted Skills */}
            {extractedSkills && (
              <div className="result-card">
                <h3>Extracted Skills</h3>

                {Object.entries(extractedSkills)
                  .filter(([category]) => category !== 'allSkills')
                  .map(([category, skills]) => (
                    <div key={category} className="skill-category">
                      <h4>
                        {category.replace(/([A-Z])/g, ' $1')}
                      </h4>

                      {skills.length > 0 ? (
                        <div className="skill-list">
                          {skills.map((skill) => (
                            <span className="skill-tag" key={skill}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p>No skills detected in this category.</p>
                      )}
                    </div>
                  ))}

              </div>
            )}

            {/* Strengths */}
            {analysis && (
              <div className="result-card">
                <h3>Resume Strengths</h3>

                {analysis.strengths?.length > 0 ? (
                  <ul>
                    {analysis.strengths.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No strengths identified.</p>
                )}
              </div>
            )}

            {/* Weaknesses */}
            {analysis && (
              <div className="result-card">
                <h3>Areas to Improve</h3>

                {analysis.weaknesses?.length > 0 ? (
                  <ul>
                    {analysis.weaknesses.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No major weaknesses identified.</p>
                )}
              </div>
            )}

            {/* Missing Skills */}
            {analysis && (
              <div className="result-card">
                <h3>Suggested Skills to Explore</h3>

                <p>
                  These are skills from our predefined database
                  that were not detected in your resume.
                  They are suggestions, not confirmed skill gaps.
                </p>

                <div className="skill-list">
                  {analysis.missingSkills?.map((skill) => (
                    <span className="missing-skill-tag" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {analysis && (
              <div className="result-card">
                <h3>Suggestions for Improvement</h3>

                {analysis.suggestions?.length > 0 ? (
                  <ul>
                    {analysis.suggestions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Keep up the good work!</p>
                )}
              </div>
            )}

          </div>
        )}

        {/* JOB RECOMMENDATIONS */}
        {jobRecommendations.length > 0 && (
          <div className="result-section" id="job-results">

            <h2>Recommended Jobs</h2>

            {jobRecommendations.map((job, index) => (
              <div
                className="job-card"
                key={`${job.title}-${job.company}-${index}`}
              >

                <h3>{job.title}</h3>

                <p><strong>Company:</strong> {job.company}</p>

                <p><strong>Location:</strong> {job.location}</p>

                <p><strong>Experience:</strong> {job.experience}</p>

                <p>{job.description}</p>

                <div className="job-match">
                  <strong>Skill Match: {job.matchPercentage}%</strong>

                  <div className="match-progress">
                    <div
                      className="match-progress-fill"
                      style={{ width: `${job.matchPercentage}%` }}
                    ></div>
                  </div>
                </div>

                <h4>Matched Skills</h4>

                <div className="skill-list">
                  {job.matchedSkills?.length > 0 ? (
                    job.matchedSkills.map((skill) => (
                      <span className="skill-tag" key={skill}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p>No matching skills found.</p>
                  )}
                </div>

                <h4>Skills to Explore</h4>

                <div className="skill-list">
                  {job.missingSkills?.length > 0 ? (
                    job.missingSkills.map((skill) => (
                      <span className="missing-skill-tag" key={skill}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p>You have all the listed required skills!</p>
                  )}
                </div>

              </div>
            ))}

            <p className="job-note">
              Note: These are sample job listings from the project's
              predefined database, not verified live vacancies.
            </p>

          </div>
        )}

        {/* Extracted Resume Text */}
        {extractedText && (
          <div className="extracted-resume">

            <h2>Extracted Resume Text</h2>

            <p>
              Your resume text has been successfully extracted.
            </p>

            <pre>
              {extractedText}
            </pre>

          </div>
        )}

      </div>
    </div>
  );
}

export default Dashboard;
