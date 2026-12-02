import React, { useState } from 'react';
import axios from 'axios';

// Score Ring SVG component
function ScoreRing({ score, color }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;

  return (
    <div className="score-ring">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E2E8F0" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="score-ring-text">
        <span className="score-number">{score}<span style={{fontSize:14}}>%</span></span>
        <span className="score-label">Match</span>
      </div>
    </div>
  );
}

// Skill tag
function SkillTag({ skill, type }) {
  return <span className={`skill-tag ${type}`}>{skill}</span>;
}

// Course card
function CourseCard({ skill, course }) {
  return (
    <div style={{
      padding: '12px 14px',
      background: '#FAFAFA',
      border: '1px solid #E2E8F0',
      borderRadius: 8,
      marginBottom: 8
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <span style={{
          fontSize: 13, fontWeight: 600, color: '#1E293B',
          background: '#EFF6FF', padding: '2px 8px',
          borderRadius: 12, border: '1px solid #BFDBFE'
        }}>
          {skill}
        </span>
      </div>
      <p style={{ fontSize: 12, color: '#64748B', marginTop: 6, lineHeight: 1.5 }}>{course}</p>
    </div>
  );
}

export default function Screener() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const getScoreColor = (score) => {
    if (score >= 75) return '#10B981';
    if (score >= 55) return '#F59E0B';
    if (score >= 35) return '#F97316';
    return '#EF4444';
  };

  const handleSubmit = async () => {
    if (!resumeFile) return setError('Please upload a resume PDF');
    if (!jd.trim()) return setError('Please paste the Job Description');

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const fd = new FormData();
      fd.append('resume', resumeFile);
      fd.append('job_description', jd);

      const res = await axios.post('/api/screen', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.detail || 'Server error — is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1>🔍 AI-Based Resume Screening and Skill Gap Analysis</h1>
        <p>Upload your Resume and Job Description — get AI-powered match score, skill gap analysis, and course suggestions.</p>
      </div>

      {/* Input Section */}
      <div className="grid-2" style={{ marginBottom: 24 }}>

        {/* Left: Upload + JD */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Resume Upload */}
          <div className="card">
            <div className="card-header">
              <div className="card-icon">📄</div>
              <h3>Resume Upload</h3>
            </div>
            <div className="card-body">
              <label
                className={`upload-zone ${resumeFile ? 'upload-success' : ''}`}
                onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('dragover'); }}
                onDragLeave={e => e.currentTarget.classList.remove('dragover')}
                onDrop={e => {
                  e.preventDefault();
                  e.currentTarget.classList.remove('dragover');
                  const f = e.dataTransfer.files[0];
                  if (f?.type === 'application/pdf') setResumeFile(f);
                }}
              >
                <input
                  type="file"
                  accept=".pdf"
                  onChange={e => setResumeFile(e.target.files[0])}
                />
                {resumeFile ? (
                  <>
                    <div className="upload-icon">✅</div>
                    <div className="upload-file-name">{resumeFile.name}</div>
                    <div className="upload-sub" style={{ marginTop: 4 }}>
                      {(resumeFile.size / 1024).toFixed(1)} KB — Click to change
                    </div>
                  </>
                ) : (
                  <>
                    <div className="upload-icon">📎</div>
                    <div className="upload-title">Drag & drop your Resume PDF or click to upload</div>
                    <div className="upload-sub">Only PDF • Max 10MB • Must be text-based</div>
                  </>
                )}
              </label>
            </div>
          </div>

          {/* Analyze Button */}
          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <button
            className="btn btn-primary btn-lg btn-full"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner" /> Analyzing...</>
            ) : (
              <> 🔍 Analyze Resume</>
            )}
          </button>
        </div>

        {/* Right: JD */}
        <div className="card">
          <div className="card-header">
            <div className="card-icon">📋</div>
            <h3>Job Description</h3>
          </div>
          <div className="card-body">
            <textarea
              className="form-textarea"
              style={{ minHeight: 220 }}
              placeholder={`Example:\nWe are looking for a Python Developer with:\n- 3+ years Python, Django, FastAPI\n- React, AWS, Docker\n- PostgreSQL, MongoDB\n- Machine Learning preferred`}
              value={jd}
              onChange={e => setJd(e.target.value)}
            />
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 6 }}>
              {jd.split(/\s+/).filter(Boolean).length} words
            </div>
          </div>
        </div>
      </div>

      {/* ── RESULTS ── */}
      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
          <div style={{ fontWeight: 600, color: '#1E293B', marginBottom: 8 }}>
            AI analysis is in progress...
          </div>
          <div style={{ fontSize: 13, color: '#64748B' }}>
            BERT models may be slow on the first run (~30–60s) — faster afterward
          </div>
        </div>
      )}

      {result && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Score Row */}
          <div className="grid-3">

            {/* Overall Score */}
            <div className="card">
              <div className="card-header">
                <div className="card-icon">🎯</div>
                <h3>Overall Match</h3>
              </div>
              <div className="card-body" style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                  <ScoreRing
                    score={result.overall_score}
                    color={getScoreColor(result.overall_score)}
                  />
                </div>
                <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>
                  {result.interpretation.replace(/[🟢🟡🟠🔴]/g, '').trim()}
                </div>
              </div>
            </div>

            {/* Skill Match */}
            <div className="card">
              <div className="card-header">
                <div className="card-icon">📊</div>
                <h3>Skill Match</h3>
              </div>
              <div className="card-body">
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                  <div style={{
                    fontFamily: 'Space Grotesk, sans-serif',
                    fontSize: 36,
                    fontWeight: 700,
                    color: getScoreColor(result.skill_match_pct)
                  }}>
                    {result.skill_match_pct}%
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>
                    {result.matched_skills.length} / {result.matched_skills.length + result.missing_skills.length} skills matched
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${result.skill_match_pct}%`,
                      background: getScoreColor(result.skill_match_pct)
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="card">
              <div className="card-header">
                <div className="card-icon">📈</div>
                <h3>Quick Stats</h3>
              </div>
              <div className="card-body">
                {[
                  { label: 'Resume Skills', val: result.resume_skills.length, color: '#2563EB', bg: '#EFF6FF' },
                  { label: 'JD Requirements', val: result.jd_skills.length, color: '#06B6D4', bg: '#ECFEFF' },
                  { label: 'Matched', val: result.matched_skills.length, color: '#10B981', bg: '#ECFDF5' },
                  { label: 'Missing', val: result.missing_skills.length, color: '#EF4444', bg: '#FEF2F2' },
                ].map(s => (
                  <div key={s.label} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '8px 0', borderBottom: '1px solid #F1F5F9'
                  }}>
                    <span style={{ fontSize: 13, color: '#64748B' }}>{s.label}</span>
                    <span style={{
                      fontSize: 14, fontWeight: 700, color: s.color,
                      background: s.bg, padding: '2px 10px', borderRadius: 12
                    }}>{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skills Grid */}
          <div className="grid-2">

            {/* Matched Skills */}
            <div className="card">
              <div className="card-header">
                <div className="card-icon" style={{ background: '#ECFDF5' }}>✅</div>
                <h3>Matched Skills ({result.matched_skills.length})</h3>
              </div>
              <div className="card-body">
                {result.matched_skills.length > 0 ? (
                  <div className="skill-tags">
                    {result.matched_skills.map(s => (
                      <SkillTag key={s} skill={s} type="matched" />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon">😔</div>
                    <p>No matching skills found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="card">
              <div className="card-header">
                <div className="card-icon" style={{ background: '#FEF2F2' }}>❌</div>
                <h3>Skill Gap — Missing ({result.missing_skills.length})</h3>
              </div>
              <div className="card-body">
                {result.missing_skills.length > 0 ? (
                  <div className="skill-tags">
                    {result.missing_skills.map(s => (
                      <SkillTag key={s} skill={s} type="missing" />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon">🎉</div>
                    <p>No skill gaps found! Perfect match.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Resume + JD Skills */}
          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div className="card-icon">👤</div>
                <h3>Resume Skills ({result.resume_skills.length})</h3>
              </div>
              <div className="card-body">
                <div className="skill-tags">
                  {result.resume_skills.map(s => (
                    <SkillTag key={s} skill={s} type="neutral" />
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-icon">📋</div>
                <h3>JD Required Skills ({result.jd_skills.length})</h3>
              </div>
              <div className="card-body">
                <div className="skill-tags">
                  {result.jd_skills.map(s => (
                    <SkillTag key={s} skill={s} type="neutral" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Course Recommendations */}
          {Object.keys(result.courses).length > 0 && (
            <div className="card">
              <div className="card-header">
                <div className="card-icon" style={{ background: '#FFFBEB' }}>📚</div>
                <h3>Course Recommendations for Missing Skills</h3>
              </div>
              <div className="card-body">
                <div className="grid-2">
                  {Object.entries(result.courses).map(([skill, course]) => (
                    <CourseCard key={skill} skill={skill} course={course} />
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
