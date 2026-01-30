import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

/**
 * TemplateBoldHeader - Modern bold header with accent color bar
 * Features: Large name, colored accent bar, clean sections, ATS-friendly
 */
const TemplateBoldHeader = forwardRef<HTMLDivElement, TemplateProps>(function TemplateBoldHeader(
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

  // Color scheme - Professional teal
  const primaryColor = '#0d9488';
  const darkColor = '#134e4a';
  const lightBg = '#f0fdfa';
  const textDark = '#1f2937';
  const textMuted = '#6b7280';

  const personal = resumeData.personalInfo || ({} as any);
  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    background: '#ffffff',
    fontFamily: '"Segoe UI", Roboto, Arial, sans-serif',
    fontSize: '10.5pt',
    color: textDark,
    lineHeight: 1.55,
    boxSizing: 'border-box',
    overflow: 'visible',
    position: 'relative'
  };

  const headerStyle: React.CSSProperties = {
    background: lightBg,
    padding: '32px 40px 28px',
    borderBottom: `4px solid ${primaryColor}`
  };

  const nameStyle: React.CSSProperties = {
    fontSize: '32pt',
    fontWeight: 800,
    color: darkColor,
    margin: '0 0 4px 0',
    letterSpacing: '-0.5px',
    lineHeight: 1.1
  };

  const professionStyle: React.CSSProperties = {
    fontSize: '14pt',
    fontWeight: 500,
    color: primaryColor,
    margin: '0 0 16px 0'
  };

  const contactRow: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    fontSize: '10pt',
    color: textMuted
  };

  const contactItem: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  };

  const mainContent: React.CSSProperties = {
    padding: '28px 40px'
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: '22px',
    pageBreakInside: 'avoid'
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '11pt',
    fontWeight: 700,
    color: primaryColor,
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    marginBottom: '12px',
    paddingBottom: '6px',
    borderBottom: `2px solid ${lightBg}`
  };

  const itemStyle: React.CSSProperties = {
    marginBottom: '14px',
    pageBreakInside: 'avoid',
    breakInside: 'avoid'
  };

  const skillChip: React.CSSProperties = {
    display: 'inline-block',
    background: lightBg,
    color: darkColor,
    padding: '4px 12px',
    borderRadius: '4px',
    fontSize: '9.5pt',
    fontWeight: 500,
    margin: '3px 6px 3px 0',
    border: `1px solid ${primaryColor}20`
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
      {/* Bold Header */}
      <header style={headerStyle}>
        <h1 style={nameStyle}>{personal.fullName}</h1>
        {personal.profession && <div style={professionStyle}>{personal.profession}</div>}
        <div style={contactRow}>
          {personal.email && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={primaryColor} strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <path d="M22 6l-10 7L2 6"/>
              </svg>
              {personal.email}
            </span>
          )}
          {personal.phone && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={primaryColor} strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
              </svg>
              {personal.phone}
            </span>
          )}
          {personal.linkedIn && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={primaryColor} strokeWidth="2">
                <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/>
                <rect x="2" y="9" width="4" height="12"/>
                <circle cx="4" cy="4" r="2"/>
              </svg>
              LinkedIn
            </span>
          )}
          {personal.github && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={primaryColor} strokeWidth="2">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/>
              </svg>
              GitHub
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div style={mainContent}>
        {/* Summary */}
        {resumeData.summary && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Profile</h2>
            <p style={{ margin: 0, textAlign: 'justify', color: textMuted }}>{resumeData.summary}</p>
          </section>
        )}

        {/* Skills */}
        {allSkills.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Core Skills</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap' }}>
              {allSkills.map((skill, i) => (
                <span key={i} style={skillChip}>{skill}</span>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {resumeData.experience?.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Experience</h2>
            {resumeData.experience.map(exp => {
              const range = [format(exp.startDate), exp.current ? 'Present' : format(exp.endDate)]
                .filter(Boolean).join(' – ');
              return (
                <div key={exp.id} style={itemStyle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontWeight: 700, fontSize: '11pt', color: darkColor }}>{exp.position}</span>
                    <span style={{ fontSize: '9.5pt', color: textMuted }}>{range}</span>
                  </div>
                  <div style={{ fontSize: '10pt', color: primaryColor, fontWeight: 500, marginBottom: '4px' }}>
                    {exp.company}{exp.location ? ` • ${exp.location}` : ''}
                  </div>
                  {exp.description && renderBullets(exp.description)}
                </div>
              );
            })}
          </section>
        )}

        {/* Education */}
        {resumeData.education?.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Education</h2>
            {resumeData.education.map(edu => {
              const range = [format(edu.startDate), format(edu.endDate)].filter(Boolean).join(' – ');
              return (
                <div key={edu.id} style={itemStyle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontWeight: 700, fontSize: '10.5pt' }}>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</span>
                    <span style={{ fontSize: '9.5pt', color: textMuted }}>{range}</span>
                  </div>
                  <div style={{ fontSize: '10pt', color: primaryColor }}>{edu.institution}</div>
                  {edu.gpa && <div style={{ fontSize: '9pt', color: textMuted }}>GPA: {edu.gpa}</div>}
                </div>
              );
            })}
          </section>
        )}

        {/* Projects */}
        {resumeData.projects?.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Projects</h2>
            {resumeData.projects.map(project => (
              <div key={project.id} style={itemStyle}>
                <div style={{ fontWeight: 700, fontSize: '10.5pt', color: darkColor }}>{project.name}</div>
                {project.technologies && (
                  <div style={{ fontSize: '9pt', color: primaryColor, marginBottom: '2px' }}>
                    {project.technologies}
                  </div>
                )}
                {project.description && renderBullets(project.description)}
              </div>
            ))}
          </section>
        )}

        {/* Certifications */}
        {resumeData.certifications?.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Certifications</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {resumeData.certifications.map((cert, i) => (
                <span key={i} style={skillChip}>
                  {cert.name}{cert.year ? ` (${cert.year})` : ''}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Languages */}
        {resumeData.languages?.length > 0 && (
          <section style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Languages</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {resumeData.languages.map((lang, i) => (
                <span key={i} style={skillChip}>
                  {lang.name}{lang.proficiency ? ` - ${lang.proficiency}` : ''}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
});

TemplateBoldHeader.displayName = 'TemplateBoldHeader';
export default TemplateBoldHeader;
