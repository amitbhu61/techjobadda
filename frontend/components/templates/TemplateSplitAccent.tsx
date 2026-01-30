import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

/**
 * TemplateSplitAccent - Split-header design with accent stripe
 * Features: Diagonal split header, accent color strip, modern layout, ATS-friendly
 */
const TemplateSplitAccent = forwardRef<HTMLDivElement, TemplateProps>(function TemplateSplitAccent(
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

  // Color scheme - Orange/Coral accent
  const accentColor = '#ea580c';
  const accentLight = '#fff7ed';
  const darkText = '#1c1917';
  const mutedText = '#57534e';
  const borderColor = '#e7e5e4';

  const personal = resumeData.personalInfo || ({} as any);
  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    padding: 0,
    background: '#ffffff',
    fontFamily: '"Poppins", "Segoe UI", Arial, sans-serif',
    fontSize: '10pt',
    color: darkText,
    lineHeight: 1.5,
    boxSizing: 'border-box',
    overflow: 'visible',
    position: 'relative'
  };

  const header: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor} 50%, #ffffff 50%)`,
    padding: '28px 40px',
    marginBottom: '20px'
  };

  const nameSection: React.CSSProperties = {
    color: '#ffffff'
  };

  const nameStyle: React.CSSProperties = {
    fontSize: '30pt',
    fontWeight: 700,
    margin: 0,
    lineHeight: 1.1
  };

  const professionStyle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 400,
    margin: '6px 0 0 0',
    opacity: 0.95
  };

  const contactSection: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    alignItems: 'flex-end',
    justifyContent: 'center',
    fontSize: '9.5pt',
    color: mutedText,
    paddingLeft: '40px'
  };

  const contactItem: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  };

  const mainContent: React.CSSProperties = {
    padding: '0 40px 30px 40px'
  };

  const section: React.CSSProperties = {
    marginBottom: '18px',
    pageBreakInside: 'avoid'
  };

  const sectionTitle: React.CSSProperties = {
    fontSize: '11pt',
    fontWeight: 700,
    color: accentColor,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '12px',
    paddingBottom: '6px',
    borderBottom: `2px solid ${accentColor}`,
    display: 'inline-block'
  };

  const entryItem: React.CSSProperties = {
    marginBottom: '14px',
    paddingLeft: '16px',
    borderLeft: `3px solid ${accentColor}`,
    pageBreakInside: 'avoid',
    breakInside: 'avoid'
  };

  const entryTitle: React.CSSProperties = {
    fontWeight: 700,
    fontSize: '11pt',
    color: darkText,
    margin: 0
  };

  const entryCompany: React.CSSProperties = {
    fontSize: '10pt',
    color: accentColor,
    fontWeight: 600
  };

  const entryDate: React.CSSProperties = {
    fontSize: '9pt',
    color: mutedText,
    marginTop: '2px'
  };

  const skillsContainer: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  };

  const skillChip: React.CSSProperties = {
    background: accentLight,
    color: accentColor,
    padding: '6px 14px',
    borderRadius: '4px',
    fontSize: '9pt',
    fontWeight: 600,
    border: `1px solid ${accentColor}33`
  };

  const twoColumn: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px'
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
      {/* Split Diagonal Header */}
      <header style={header}>
        <div style={nameSection}>
          <h1 style={nameStyle}>{personal.fullName}</h1>
          {personal.profession && <p style={professionStyle}>{personal.profession}</p>}
        </div>
        <div style={contactSection}>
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

      <div style={mainContent}>
        {/* Summary */}
        {resumeData.summary && (
          <section style={{ ...section, marginBottom: '20px' }}>
            <p style={{ margin: 0, fontSize: '10.5pt', color: mutedText, lineHeight: 1.65, textAlign: 'justify' }}>
              {resumeData.summary}
            </p>
          </section>
        )}

        {/* Skills */}
        {allSkills.length > 0 && (
          <section style={section}>
            <h2 style={sectionTitle}>Technical Skills</h2>
            <div style={skillsContainer}>
              {allSkills.map((skill, i) => (
                <span key={i} style={skillChip}>{skill}</span>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {resumeData.experience?.length > 0 && (
          <section style={section}>
            <h2 style={sectionTitle}>Work Experience</h2>
            {resumeData.experience.map(exp => {
              const range = [format(exp.startDate), exp.current ? 'Present' : format(exp.endDate)]
                .filter(Boolean).join(' – ');
              return (
                <div key={exp.id} style={entryItem}>
                  <h3 style={entryTitle}>{exp.position}</h3>
                  <div style={entryCompany}>{exp.company}{exp.location ? ` • ${exp.location}` : ''}</div>
                  <div style={entryDate}>{range}</div>
                  {exp.description && (
                    <div style={{ marginTop: '6px', fontSize: '9.5pt' }}>
                      {renderBullets(exp.description)}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Two Column - Education & Certs/Projects */}
        <div style={twoColumn}>
          {/* Education */}
          {resumeData.education?.length > 0 && (
            <section style={section}>
              <h2 style={sectionTitle}>Education</h2>
              {resumeData.education.map(edu => {
                const range = [format(edu.startDate), format(edu.endDate)].filter(Boolean).join(' – ');
                return (
                  <div key={edu.id} style={{ marginBottom: '12px', paddingLeft: '12px', borderLeft: `2px solid ${borderColor}`, pageBreakInside: 'avoid' }}>
                    <div style={{ fontWeight: 700, fontSize: '10pt' }}>{edu.degree}</div>
                    {edu.field && <div style={{ fontSize: '9.5pt', color: mutedText }}>{edu.field}</div>}
                    <div style={{ fontSize: '9.5pt', color: accentColor }}>{edu.institution}</div>
                    <div style={{ fontSize: '9pt', color: mutedText }}>{range}</div>
                  </div>
                );
              })}
            </section>
          )}

          {/* Certifications & Projects */}
          <div>
            {resumeData.certifications?.length > 0 && (
              <section style={section}>
                <h2 style={sectionTitle}>Certifications</h2>
                {resumeData.certifications.map((cert, i) => (
                  <div key={i} style={{ marginBottom: '8px' }}>
                    <div style={{ fontWeight: 600, fontSize: '10pt', color: darkText }}>{cert.name}</div>
                    {cert.organization && (
                      <div style={{ fontSize: '9pt', color: mutedText }}>{cert.organization}</div>
                    )}
                  </div>
                ))}
              </section>
            )}

            {resumeData.projects?.length > 0 && (
              <section style={section}>
                <h2 style={sectionTitle}>Projects</h2>
                {resumeData.projects.slice(0, 3).map(project => (
                  <div key={project.id} style={{ marginBottom: '10px', pageBreakInside: 'avoid' }}>
                    <div style={{ fontWeight: 600, fontSize: '10pt', color: darkText }}>{project.name}</div>
                    {project.technologies && (
                      <div style={{ fontSize: '8.5pt', color: accentColor, marginTop: '2px' }}>
                        {project.technologies}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            )}

            {/* Languages */}
            {resumeData.languages?.length > 0 && (
              <section style={section}>
                <h2 style={sectionTitle}>Languages</h2>
                {resumeData.languages.map((lang, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '9.5pt', color: darkText }}>{lang.name}</span>
                    {lang.proficiency && <span style={{ fontSize: '8.5pt', color: mutedText }}>{lang.proficiency}</span>}
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

TemplateSplitAccent.displayName = 'TemplateSplitAccent';
export default TemplateSplitAccent;
