import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

/**
 * TemplateTimeline - Modern timeline-style experience with visual markers
 * Features: Timeline dots, clean layout, subtle colors, ATS-friendly
 */
const TemplateTimeline = forwardRef<HTMLDivElement, TemplateProps>(function TemplateTimeline(
  { resumeData },
  ref
) {
  const format = (s?: string) => {
    if (!s) return '';
    const raw = s.trim();
    if (/^present$/i.test(raw)) return 'Present';
    const parsed = Date.parse(raw);
    if (!isNaN(parsed)) {
      return new Date(parsed).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    return raw;
  };

  // Color scheme - Indigo professional
  const primaryColor = '#4f46e5';
  const darkColor = '#1e1b4b';
  const lightBg = '#eef2ff';
  const textDark = '#1f2937';
  const textMuted = '#6b7280';
  const borderColor = '#e5e7eb';

  const personal = resumeData.personalInfo || ({} as any);
  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    padding: '0.5in 0.6in',
    background: '#ffffff',
    fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
    fontSize: '10.5pt',
    color: textDark,
    lineHeight: 1.55,
    boxSizing: 'border-box',
    overflow: 'visible',
    position: 'relative'
  };

  const headerStyle: React.CSSProperties = {
    marginBottom: '24px',
    paddingBottom: '20px',
    borderBottom: `3px solid ${primaryColor}`
  };

  const nameStyle: React.CSSProperties = {
    fontSize: '28pt',
    fontWeight: 800,
    color: darkColor,
    margin: '0 0 4px 0',
    letterSpacing: '-0.5px'
  };

  const professionStyle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 500,
    color: primaryColor,
    margin: '0 0 12px 0',
    textTransform: 'uppercase',
    letterSpacing: '2px'
  };

  const contactStyle: React.CSSProperties = {
    fontSize: '10pt',
    color: textMuted,
    display: 'flex',
    flexWrap: 'wrap',
    gap: '16px'
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: '20px',
    pageBreakInside: 'avoid'
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '11pt',
    fontWeight: 700,
    color: darkColor,
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    marginBottom: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  };

  const sectionIcon: React.CSSProperties = {
    width: '24px',
    height: '24px',
    background: primaryColor,
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff'
  };

  const timelineContainer: React.CSSProperties = {
    position: 'relative',
    paddingLeft: '24px',
    borderLeft: `2px solid ${borderColor}`
  };

  const timelineItem: React.CSSProperties = {
    position: 'relative',
    marginBottom: '18px',
    paddingBottom: '14px',
    pageBreakInside: 'avoid',
    breakInside: 'avoid'
  };

  const timelineDot: React.CSSProperties = {
    position: 'absolute',
    left: '-31px',
    top: '4px',
    width: '12px',
    height: '12px',
    background: primaryColor,
    borderRadius: '50%',
    border: '3px solid #ffffff',
    boxShadow: `0 0 0 2px ${primaryColor}`
  };

  const skillTag: React.CSSProperties = {
    display: 'inline-block',
    background: lightBg,
    color: primaryColor,
    padding: '5px 14px',
    borderRadius: '20px',
    fontSize: '9pt',
    fontWeight: 600,
    margin: '3px 6px 3px 0'
  };

  const twoColumn: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px'
  };

  return (
    <div ref={ref} className="resume-page" style={page}>
      {/* Print styles */}
      <style>{`
        @media print {
          .resume-page {
            width: 8.5in !important;
            min-height: 11in !important;
            overflow: visible !important;
            page-break-after: always;
          }
          section { page-break-inside: avoid !important; }
        }
        @page { size: letter; margin: 0; }
      `}</style>
      {/* Header */}
      <header style={headerStyle}>
        <h1 style={nameStyle}>{personal.fullName}</h1>
        {personal.profession && <div style={professionStyle}>{personal.profession}</div>}
        <div style={contactStyle}>
          {personal.email && <span>📧 {personal.email}</span>}
          {personal.phone && <span>📱 {personal.phone}</span>}
          {personal.linkedIn && <span>🔗 LinkedIn</span>}
          {personal.github && <span>💻 GitHub</span>}
          {personal.address && <span>📍 {personal.address}</span>}
        </div>
      </header>

      {/* Summary */}
      {resumeData.summary && (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>
            <span style={sectionIcon}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </span>
            About Me
          </h2>
          <p style={{ margin: 0, textAlign: 'justify', color: textMuted, lineHeight: 1.7 }}>{resumeData.summary}</p>
        </section>
      )}

      {/* Skills */}
      {allSkills.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>
            <span style={sectionIcon}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
              </svg>
            </span>
            Skills & Expertise
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap' }}>
            {allSkills.map((skill, i) => (
              <span key={i} style={skillTag}>{skill}</span>
            ))}
          </div>
        </section>
      )}

      {/* Experience - Timeline Style */}
      {resumeData.experience?.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>
            <span style={sectionIcon}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/>
              </svg>
            </span>
            Work Experience
          </h2>
          <div style={timelineContainer}>
            {resumeData.experience.map(exp => {
              const range = [format(exp.startDate), exp.current ? 'Present' : format(exp.endDate)]
                .filter(Boolean).join(' – ');
              return (
                <div key={exp.id} style={timelineItem}>
                  <div style={timelineDot} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '2px' }}>
                    <span style={{ fontWeight: 700, fontSize: '11pt', color: darkColor }}>{exp.position}</span>
                    <span style={{ fontSize: '9pt', color: textMuted, background: lightBg, padding: '2px 8px', borderRadius: '4px' }}>{range}</span>
                  </div>
                  <div style={{ fontSize: '10pt', color: primaryColor, fontWeight: 600, marginBottom: '6px' }}>
                    {exp.company}{exp.location ? ` • ${exp.location}` : ''}
                  </div>
                  {exp.description && renderBullets(exp.description)}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Education & Certifications - Two Column */}
      <div style={twoColumn}>
        {/* Education */}
        {resumeData.education?.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>
              <span style={sectionIcon}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
                </svg>
              </span>
              Education
            </h2>
            {resumeData.education.map(edu => {
              const range = [format(edu.startDate), format(edu.endDate)].filter(Boolean).join(' – ');
              return (
                <div key={edu.id} style={{ marginBottom: '12px', pageBreakInside: 'avoid' }}>
                  <div style={{ fontWeight: 700, fontSize: '10.5pt', color: darkColor }}>{edu.degree}</div>
                  {edu.field && <div style={{ fontSize: '9.5pt', color: textMuted }}>{edu.field}</div>}
                  <div style={{ fontSize: '9.5pt', color: primaryColor }}>{edu.institution}</div>
                  <div style={{ fontSize: '9pt', color: textMuted }}>{range}</div>
                </div>
              );
            })}
          </section>
        )}

        {/* Certifications & Projects */}
        <div>
          {resumeData.certifications?.length > 0 && (
            <section style={sectionStyle}>
              <h2 style={sectionTitleStyle}>
                <span style={sectionIcon}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
                  </svg>
                </span>
                Certifications
              </h2>
              {resumeData.certifications.map((cert, i) => (
                <div key={i} style={{ marginBottom: '8px', paddingLeft: '10px', borderLeft: `3px solid ${primaryColor}` }}>
                  <div style={{ fontWeight: 600, fontSize: '10pt', color: darkColor }}>{cert.name}</div>
                  {cert.organization && <div style={{ fontSize: '9pt', color: textMuted }}>{cert.organization}</div>}
                </div>
              ))}
            </section>
          )}

          {resumeData.projects?.length > 0 && (
            <section style={sectionStyle}>
              <h2 style={sectionTitleStyle}>
                <span style={sectionIcon}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22 9V7h-2V5a2 2 0 00-2-2H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-2h2v-2h-2v-2h2v-2h-2V9h2zm-4 10H4V5h14v14zM6 13h5v4H6v-4zm6-6h4v3h-4V7zM6 7h5v5H6V7zm6 4h4v6h-4v-6z"/>
                  </svg>
                </span>
                Projects
              </h2>
              {resumeData.projects.slice(0, 2).map(project => (
                <div key={project.id} style={{ marginBottom: '10px', pageBreakInside: 'avoid' }}>
                  <div style={{ fontWeight: 600, fontSize: '10pt', color: darkColor }}>{project.name}</div>
                  {project.technologies && (
                    <div style={{ fontSize: '8.5pt', color: primaryColor }}>{project.technologies}</div>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Languages */}
          {resumeData.languages?.length > 0 && (
            <section style={sectionStyle}>
              <h2 style={sectionTitleStyle}>
                <span style={sectionIcon}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
                  </svg>
                </span>
                Languages
              </h2>
              {resumeData.languages.map((lang, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '9.5pt', color: darkColor }}>{lang.name}</span>
                  {lang.proficiency && <span style={{ fontSize: '8.5pt', color: textMuted }}>{lang.proficiency}</span>}
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
});

TemplateTimeline.displayName = 'TemplateTimeline';
export default TemplateTimeline;
