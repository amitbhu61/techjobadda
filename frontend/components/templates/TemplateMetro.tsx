import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

/**
 * TemplateMetro - Material/Metro design inspired template
 * Features: Card-based sections, subtle shadows, clean typography, ATS-friendly
 */
const TemplateMetro = forwardRef<HTMLDivElement, TemplateProps>(function TemplateMetro(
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

  // Color scheme - Deep purple/violet
  const primaryColor = '#7c3aed';
  const primaryDark = '#5b21b6';
  const primaryLight = '#f5f3ff';
  const textDark = '#18181b';
  const textMuted = '#71717a';
  const cardBg = '#fafafa';
  const borderColor = '#e4e4e7';

  const personal = resumeData.personalInfo || ({} as any);
  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    padding: '0.5in 0.55in',
    background: '#ffffff',
    fontFamily: '"Nunito Sans", "Segoe UI", Arial, sans-serif',
    fontSize: '10pt',
    color: textDark,
    lineHeight: 1.55,
    boxSizing: 'border-box',
    overflow: 'visible',
    position: 'relative'
  };

  const headerStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: '20px',
    paddingBottom: '18px',
    background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryDark} 100%)`,
    margin: '-0.5in -0.55in 20px -0.55in',
    padding: '28px 40px',
    color: '#ffffff'
  };

  const nameStyle: React.CSSProperties = {
    fontSize: '28pt',
    fontWeight: 800,
    margin: '0 0 6px 0',
    letterSpacing: '1px'
  };

  const professionStyle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 400,
    margin: '0 0 14px 0',
    opacity: 0.9
  };

  const contactRow: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: '18px',
    fontSize: '9.5pt'
  };

  const contactItem: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    opacity: 0.95
  };

  const card: React.CSSProperties = {
    background: cardBg,
    border: `1px solid ${borderColor}`,
    borderRadius: '8px',
    padding: '16px 18px',
    marginBottom: '14px',
    pageBreakInside: 'avoid'
  };

  const sectionTitle: React.CSSProperties = {
    fontSize: '11pt',
    fontWeight: 700,
    color: primaryColor,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: `2px solid ${primaryLight}`
  };

  const entryStyle: React.CSSProperties = {
    marginBottom: '14px',
    paddingBottom: '12px',
    borderBottom: `1px solid ${borderColor}`,
    pageBreakInside: 'avoid',
    breakInside: 'avoid'
  };

  const entryHeader: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '4px'
  };

  const entryTitle: React.CSSProperties = {
    fontWeight: 700,
    fontSize: '11pt',
    color: textDark
  };

  const dateBadge: React.CSSProperties = {
    background: primaryLight,
    color: primaryColor,
    fontSize: '8.5pt',
    fontWeight: 600,
    padding: '3px 10px',
    borderRadius: '12px'
  };

  const entryCompany: React.CSSProperties = {
    fontSize: '10pt',
    color: primaryDark,
    fontWeight: 600
  };

  const skillsGrid: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  };

  const skillPill: React.CSSProperties = {
    background: '#ffffff',
    color: primaryColor,
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '9pt',
    fontWeight: 600,
    border: `1.5px solid ${primaryColor}`,
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  };

  const gridTwo: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '14px'
  };

  return (
    <div ref={ref} className="resume-page" style={page}>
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
      {/* Metro Header - Full Width Gradient */}
      <header style={headerStyle}>
        <h1 style={nameStyle}>{personal.fullName}</h1>
        {personal.profession && <p style={professionStyle}>{personal.profession}</p>}
        <div style={contactRow}>
          {personal.email && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
              {personal.email}
            </span>
          )}
          {personal.phone && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
              </svg>
              {personal.phone}
            </span>
          )}
          {personal.linkedIn && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
              </svg>
              LinkedIn
            </span>
          )}
          {personal.github && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </span>
          )}
          {personal.address && (
            <span style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
              </svg>
              {personal.address}
            </span>
          )}
        </div>
      </header>

      {/* Summary Card */}
      {resumeData.summary && (
        <div style={card}>
          <p style={{ margin: 0, fontSize: '10pt', color: textMuted, lineHeight: 1.65, textAlign: 'justify' }}>
            {resumeData.summary}
          </p>
        </div>
      )}

      {/* Skills Card */}
      {allSkills.length > 0 && (
        <div style={card}>
          <h2 style={sectionTitle}>Skills & Technologies</h2>
          <div style={skillsGrid}>
            {allSkills.map((skill, i) => (
              <span key={i} style={skillPill}>{skill}</span>
            ))}
          </div>
        </div>
      )}

      {/* Experience Card */}
      {resumeData.experience?.length > 0 && (
        <div style={card}>
          <h2 style={sectionTitle}>Professional Experience</h2>
          {resumeData.experience.map((exp, idx) => {
            const range = [format(exp.startDate), exp.current ? 'Present' : format(exp.endDate)]
              .filter(Boolean).join(' – ');
            const isLast = idx === resumeData.experience.length - 1;
            return (
              <div key={exp.id} style={{ ...entryStyle, borderBottom: isLast ? 'none' : entryStyle.borderBottom, marginBottom: isLast ? 0 : entryStyle.marginBottom }}>
                <div style={entryHeader}>
                  <span style={entryTitle}>{exp.position}</span>
                  <span style={dateBadge}>{range}</span>
                </div>
                <div style={entryCompany}>{exp.company}{exp.location ? ` • ${exp.location}` : ''}</div>
                {exp.description && (
                  <div style={{ marginTop: '8px', fontSize: '9.5pt' }}>
                    {renderBullets(exp.description)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Two Column: Education & Others */}
      <div style={gridTwo}>
        {/* Education Card */}
        {resumeData.education?.length > 0 && (
          <div style={card}>
            <h2 style={sectionTitle}>Education</h2>
            {resumeData.education.map(edu => {
              const range = [format(edu.startDate), format(edu.endDate)].filter(Boolean).join(' – ');
              return (
                <div key={edu.id} style={{ marginBottom: '12px', pageBreakInside: 'avoid' }}>
                  <div style={{ fontWeight: 700, fontSize: '10pt', color: textDark }}>{edu.degree}</div>
                  {edu.field && <div style={{ fontSize: '9pt', color: textMuted }}>{edu.field}</div>}
                  <div style={{ fontSize: '9pt', color: primaryDark }}>{edu.institution}</div>
                  <div style={{ fontSize: '8.5pt', color: textMuted }}>{range}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Certs & Projects Card */}
        <div>
          {resumeData.certifications?.length > 0 && (
            <div style={{ ...card, marginBottom: '14px' }}>
              <h2 style={sectionTitle}>Certifications</h2>
              {resumeData.certifications.map((cert, i) => (
                <div key={i} style={{ marginBottom: '8px' }}>
                  <div style={{ fontWeight: 600, fontSize: '9.5pt', color: textDark }}>{cert.name}</div>
                  {cert.organization && <div style={{ fontSize: '8.5pt', color: textMuted }}>{cert.organization}</div>}
                </div>
              ))}
            </div>
          )}

          {resumeData.projects?.length > 0 && (
            <div style={card}>
              <h2 style={sectionTitle}>Projects</h2>
              {resumeData.projects.slice(0, 2).map(project => (
                <div key={project.id} style={{ marginBottom: '10px', pageBreakInside: 'avoid' }}>
                  <div style={{ fontWeight: 600, fontSize: '9.5pt', color: textDark }}>{project.name}</div>
                  {project.technologies && (
                    <div style={{ fontSize: '8.5pt', color: primaryColor }}>{project.technologies}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Languages */}
          {resumeData.languages?.length > 0 && (
            <div style={{ ...card, marginTop: '14px' }}>
              <h2 style={sectionTitle}>Languages</h2>
              {resumeData.languages.map((lang, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '9pt', color: textDark }}>{lang.name}</span>
                  {lang.proficiency && <span style={{ fontSize: '8.5pt', color: textMuted }}>{lang.proficiency}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

TemplateMetro.displayName = 'TemplateMetro';
export default TemplateMetro;
