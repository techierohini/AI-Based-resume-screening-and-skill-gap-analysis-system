import React, { useState } from 'react';
import axios from 'axios';

function FormSection({ icon, title, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        marginBottom: 14, paddingBottom: 10,
        borderBottom: '2px solid #EFF6FF'
      }}>
        <span style={{
          width: 30, height: 30, borderRadius: 8,
          background: '#EFF6FF', display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontSize: 15
        }}>{icon}</span>
        <span style={{
          fontFamily: 'Space Grotesk, sans-serif',
          fontSize: 14, fontWeight: 700, color: '#0F172A'
        }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="form-group">
      <label className="form-label">
        {label} {required && <span className="required">*</span>}
      </label>
      {children}
    </div>
  );
}

export default function Builder() {
  const [templateFile, setTemplateFile] = useState(null);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', location: '',
    linkedin: '', github: '', summary: '', skills: '',
    experience: '', education: '', projects: '',
    certifications: '', languages: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleBuild = async () => {
    if (!form.name.trim()) return setError('Full name is required');
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const fd = new FormData();
      if (templateFile) fd.append('template', templateFile);
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));

      const res = await axios.post('/api/build', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.detail || 'Server error — is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!result?.pdf_filename) return;
    try {
      const res = await axios.get(`/api/download/${result.pdf_filename}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${form.name.replace(/\s+/g, '_')}_Resume.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('PDF download failed — please try again');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>✍️ Resume Builder</h1>
        <p>Fill in your details → AI will create a professional resume with preview and PDF download</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

        {/* ── LEFT: FORM ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>

          {/* Template Upload */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div className="card-icon">📁</div>
              <h3>Template Upload (Optional)</h3>
            </div>
            <div className="card-body">
              <label className={`upload-zone ${templateFile ? 'upload-success' : ''}`}
                style={{ padding: '20px 16px' }}>
                <input
                  type="file"
                  accept=".pdf,.txt"
                  onChange={e => setTemplateFile(e.target.files[0])}
                />
                {templateFile ? (
                  <>
                    <div className="upload-icon" style={{ fontSize: 24 }}>✅</div>
                    <div className="upload-file-name">{templateFile.name}</div>
                    <div className="upload-sub" style={{ marginTop: 4 }}>Click to change</div>
                  </>
                ) : (
                  <>
                    <div className="upload-icon" style={{ fontSize: 24 }}>📄</div>
                    <div className="upload-title">Upload a template (PDF/TXT)</div>
                    <div className="upload-sub">AI will generate the resume in the same structure</div>
                  </>
                )}
              </label>
              {!templateFile && (
                <div className="alert alert-info" style={{ marginTop: 10, marginBottom: 0 }}>
                  💡 It will still work without a template — a built-in clean format will be used
                </div>
              )}
            </div>
          </div>

          {/* Form Card */}
          <div className="card">
            <div className="card-body" style={{ padding: '24px' }}>

              <FormSection icon="👤" title="Personal Information">
                <div className="grid-2">
                  <Field label="Full Name" required>
                    <input className="form-input" placeholder="Rahul Sharma"
                      value={form.name} onChange={set('name')} />
                  </Field>
                  <Field label="Email" required>
                    <input className="form-input" placeholder="rahul@email.com" type="email"
                      value={form.email} onChange={set('email')} />
                  </Field>
                  <Field label="Phone">
                    <input className="form-input" placeholder="+91 98765 43210"
                      value={form.phone} onChange={set('phone')} />
                  </Field>
                  <Field label="Location">
                    <input className="form-input" placeholder="Mumbai, India"
                      value={form.location} onChange={set('location')} />
                  </Field>
                  <Field label="LinkedIn">
                    <input className="form-input" placeholder="linkedin.com/in/rahul"
                      value={form.linkedin} onChange={set('linkedin')} />
                  </Field>
                  <Field label="GitHub">
                    <input className="form-input" placeholder="github.com/rahul"
                      value={form.github} onChange={set('github')} />
                  </Field>
                </div>
              </FormSection>

              <FormSection icon="📝" title="Professional Summary">
                <Field label="Write 2–3 lines about yourself">
                  <textarea className="form-textarea" rows={3}
                    placeholder="Experienced Full Stack Developer with 3+ years in Python, Django, React. Passionate about building scalable web applications and solving complex problems..."
                    value={form.summary} onChange={set('summary')} />
                </Field>
              </FormSection>

              <FormSection icon="🛠️" title="Skills">
                <Field label="Enter skills separated by commas">
                  <textarea className="form-textarea" rows={2}
                    placeholder="Python, Django, React, Node.js, PostgreSQL, Docker, AWS, Git, REST API, Machine Learning"
                    value={form.skills} onChange={set('skills')} />
                </Field>
              </FormSection>

              <FormSection icon="💼" title="Work Experience">
                <Field label="Add each job in a separate section — use bullet points">
                  <textarea className="form-textarea" rows={7}
                    placeholder={`Software Developer — TechCorp Pvt Ltd (2022 - Present)\n- Built REST APIs using Django and FastAPI\n- Reduced page load time by 40%\n- Led team of 3 developers\n\nJunior Developer — StartupXYZ (2021 - 2022)\n- Developed React frontend components\n- Integrated third-party payment APIs`}
                    value={form.experience} onChange={set('experience')} />
                </Field>
              </FormSection>

              <FormSection icon="🎓" title="Education">
                <Field label="Degree, College, Year, CGPA">
                  <textarea className="form-textarea" rows={3}
                    placeholder={`B.Tech Computer Science — Mumbai University (2017-2021)\nCGPA: 8.2/10\n\n12th — XYZ School (2017) — 85%`}
                    value={form.education} onChange={set('education')} />
                </Field>
              </FormSection>

              <FormSection icon="🚀" title="Projects">
                <Field label="Project name, description, and tech stack">
                  <textarea className="form-textarea" rows={7}
                    placeholder={`E-Commerce Platform (2023)\n- Full-stack app using Django + React\n- Razorpay payment gateway integrated\n- 500+ active users\nTech: Python, Django, React, PostgreSQL\n\nResume Screener AI (2024)\n- AI-powered resume analysis tool\nTech: Python, HuggingFace, FastAPI`}
                    value={form.projects} onChange={set('projects')} />
                </Field>
              </FormSection>

              <FormSection icon="🏆" title="Certifications & Languages">
                <div className="grid-2">
                  <Field label="Certifications">
                    <textarea className="form-textarea" rows={2}
                      placeholder="AWS Certified Developer&#10;Google Python Certificate"
                      value={form.certifications} onChange={set('certifications')} />
                  </Field>
                  <Field label="Languages">
                    <textarea className="form-textarea" rows={2}
                      placeholder="Hindi (Native)&#10;English (Fluent)"
                      value={form.languages} onChange={set('languages')} />
                  </Field>
                </div>
              </FormSection>

              {error && <div className="alert alert-error">⚠️ {error}</div>}

              <button
                className="btn btn-primary btn-lg btn-full"
                onClick={handleBuild}
                disabled={loading}
              >
                {loading ? (
                  <><span className="spinner" /> Creating your resume...</>
                ) : (
                  <>✨ Create Resume with AI</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ── RIGHT: PREVIEW + DOWNLOAD ── */}
        <div style={{ position: 'sticky', top: 80 }}>

          {/* Download Button — result aane ke baad */}
          {result?.pdf_filename && (
            <div className="card" style={{ marginBottom: 16, border: '2px solid #10B981' }}>
              <div className="card-body" style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', gap: 12
              }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#065F46', fontSize: 15 }}>
                    ✅ Resume Ready!
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    {form.name}_Resume.pdf
                  </div>
                </div>
                <button className="btn btn-success" onClick={handleDownload}>
                  ⬇️ Download PDF
                </button>
              </div>
            </div>
          )}

          {/* Preview Card */}
          <div className="card">
            <div className="card-header">
              <div className="card-icon">📋</div>
              <h3>Resume Preview</h3>
              {result && (
                <span style={{
                  marginLeft: 'auto', fontSize: 11, fontWeight: 700,
                  color: '#10B981', background: '#ECFDF5',
                  padding: '2px 8px', borderRadius: 20, border: '1px solid #A7F3D0'
                }}>GENERATED</span>
              )}
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {loading && (
                <div style={{ textAlign: 'center', padding: '60px 24px' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🤖</div>
                  <div style={{ fontWeight: 600, color: '#1E293B', marginBottom: 6 }}>
                    AI is generating your resume...
                  </div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>
                    Using the HuggingFace Mistral model
                  </div>
                </div>
              )}

              {!result && !loading && (
                <div className="empty-state" style={{ padding: '60px 24px' }}>
                  <div className="empty-state-icon">📄</div>
                  <p style={{ fontWeight: 600, color: '#1E293B', marginBottom: 6 }}>
                    Your resume preview will appear here
                  </p>
                  <p>Fill out the form and click "Create Resume with AI"</p>
                </div>
              )}

              {result && !loading && (
                <pre style={{
                  padding: '20px 24px',
                  fontFamily: "'Courier New', monospace",
                  fontSize: 12,
                  lineHeight: 1.7,
                  color: '#1E293B',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  maxHeight: '70vh',
                  overflowY: 'auto',
                  background: '#FAFAFA',
                  margin: 0
                }}>
                  {result.resume_text}
                </pre>
              )}
            </div>
          </div>

          {/* Tips Card */}
          {!result && (
            <div className="card" style={{ marginTop: 16 }}>
              <div className="card-body">
                <div className="section-label">💡 Tips</div>
                {[
                  'Upload a template for a custom style',
                  'Separate skills with commas',
                  'Use bullet points in the experience section',
                  'Make sure to include the tech stack in projects',
                  'Keep the summary impactful — 2–3 lines are enough'
                ].map((tip, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 8, padding: '6px 0',
                    borderBottom: i < 4 ? '1px solid #F1F5F9' : 'none'
                  }}>
                    <span style={{ color: '#2563EB', fontWeight: 700, fontSize: 13 }}>→</span>
                    <span style={{ fontSize: 13, color: '#64748B' }}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
