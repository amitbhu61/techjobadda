import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

/**
 * TemplateCompact - High-density professional template
 * Features: Compact layout, maximum content fit, clean typography, ATS-friendly
 */
const TemplateCompact = forwardRef<HTMLDivElement, TemplateProps>(function TemplateCompact(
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

  // Color scheme - Slate professional
  const accentColor = '#0f172a';
  const secondaryColor = '#475569';
  const borderColor = '#cbd5e1';
  const bgLight = '#f8fafc';

  const personal = resumeData.personalInfo || ({} as any);
  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    padding: '0.4in 0.5in',
    background: '#ffffff',
    fontFamily: '"Roboto", "Segoe UI", Arial, sans-serif',
    fontSize: '9.5pt',
    color: accentColor,
    lineHeight: 1.45,
    boxSizing: 'border-box',
    overflow: 'visible',
    position: 'relative'
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: `2px solid ${accentColor}`
  };

  const nameStyle: React.CSSProperties = {
    fontSize: '24pt',
    fontWeight: 700,
    color: accentColor,
    margin: 0,
    letterSpacing: '-0.3px'
  };

  const professionStyle: React.CSSProperties = {
    fontSize: '10pt',
    color: secondaryColor,
    margin: '4px 0 0 0'
  };

  const contactGrid: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, auto)',
    gap: '4px 16px',
    fontSize: '8.5pt',
    color: secondaryColor,
    textAlign: 'right'
  };

  const section: React.CSSProperties = {
    marginBottom: '14px',
    pageBreakInside: 'avoid'
  };

  const sectionTitle: React.CSSProperties = {
    fontSize: '9.5pt',
    fontWeight: 700,
    color: '#ffffff',
    background: accentColor,
    padding: '4px 10px',
    marginBottom: '10px',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  };

  const entryStyle: React.CSSProperties = {
    marginBottom: '10px',
    paddingBottom: '8px',
    borderBottom: `1px dashed ${borderColor}`,
    pageBreakInside: 'avoid',
    breakInside: 'avoid'
  };

  const entryHeader: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: '2px'
  };

  const entryTitle: React.CSSProperties = {
    fontWeight: 700,
    fontSize: '10pt',
    color: accentColor
  };

  const entryMeta: React.CSSProperties = {
    fontSize: '8.5pt',
    color: secondaryColor,
    fontStyle: 'italic'
  };

  const entrySubtitle: React.CSSProperties = {
    fontSize: '9pt',
    color: secondaryColor,
    marginBottom: '4px'
  };

  const skillsGrid: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '6px'
  };

  const skillItem: React.CSSProperties = {
    background: bgLight,
    padding: '4px 8px',
    fontSize: '8.5pt',
    color: accentColor,
    border: `1px solid ${borderColor}`,
    textAlign: 'center'
  };

  const twoColumn: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1.1fr 0.9fr',
    gap: '16px'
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
      {/* Compact Header */}
      <header style={headerStyle}>
        <div>
          <h1 style={nameStyle}>{personal.fullName}</h1>
          {personal.profession && <p style={professionStyle}>{personal.profession}</p>}
        </div>
        <div style={contactGrid}>
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.linkedIn && <span>LinkedIn</span>}
          {personal.github && <span>GitHub</span>}
          {personal.address && <span style={{ gridColumn: 'span 2' }}>{personal.address}</span>}
        </div>
      </header>

      {/* Summary - Compact */}
      {resumeData.summary && (
        <section style={{ ...section, marginBottom: '12px' }}>
          <p style={{ margin: 0, color: secondaryColor, fontSize: '9.5pt', lineHeight: 1.5, textAlign: 'justify' }}>
            {resumeData.summary}
          </p>
        </section>
      )}

      {/* Skills - Grid Layout */}
      {allSkills.length > 0 && (
        <section style={section}>
          <h2 style={sectionTitle}>Core Competencies</h2>
          <div style={skillsGrid}>
            {allSkills.slice(0, 12).map((skill, i) => (
              <span key={i} style={skillItem}>{skill}</span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {resumeData.experience?.length > 0 && (
        <section style={section}>
          <h2 style={sectionTitle}>Professional Experience</h2>
          {resumeData.experience.map((exp, idx) => {
            const range = [format(exp.startDate), exp.current ? 'Present' : format(exp.endDate)]
              .filter(Boolean).join(' – ');
            return (
              <div 
                key={exp.id} 
                style={{
                  ...entryStyle,
                  borderBottom: idx === resumeData.experience.length - 1 ? 'none' : entryStyle.borderBottom
                }}
              >
                <div style={entryHeader}>
                  <span style={entryTitle}>{exp.position}</span>
                  <span style={entryMeta}>{range}</span>
                </div>
                <div style={entrySubtitle}>
                  {exp.company}{exp.location ? `, ${exp.location}` : ''}
                </div>
                {exp.description && (
                  <div style={{ fontSize: '9pt' }}>{renderBullets(exp.description)}</div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Two Column: Education + Certifications/Projects */}
      <div style={twoColumn}>
        {/* Education */}
        {resumeData.education?.length > 0 && (
          <section style={section}>
            <h2 style={sectionTitle}>Education</h2>
            {resumeData.education.map(edu => {
              const range = [format(edu.startDate), format(edu.endDate)].filter(Boolean).join(' – ');
              return (
                <div key={edu.id} style={{ marginBottom: '10px', pageBreakInside: 'avoid' }}>
                  <div style={entryHeader}>
                    <span style={{ fontWeight: 700, fontSize: '9.5pt' }}>{edu.degree}</span>
                    <span style={{ ...entryMeta, fontSize: '8pt' }}>{range}</span>
                  </div>
                  {edu.field && <div style={{ fontSize: '9pt', color: secondaryColor }}>{edu.field}</div>}
                  <div style={{ fontSize: '9pt', color: secondaryColor }}>{edu.institution}</div>
                  {edu.gpa && <div style={{ fontSize: '8.5pt', color: secondaryColor }}>GPA: {edu.gpa}</div>}
                </div>
              );
            })}
          </section>
        )}

        {/* Right Column */}
        <div>
          {/* Certifications */}
          {resumeData.certifications?.length > 0 && (
            <section style={section}>
              <h2 style={sectionTitle}>Certifications</h2>
              {resumeData.certifications.map((cert, i) => (
                <div key={i} style={{ marginBottom: '6px', fontSize: '9pt' }}>
                  <span style={{ fontWeight: 600 }}>{cert.name}</span>
                  {cert.organization && (
                    <span style={{ color: secondaryColor }}> — {cert.organization}</span>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Projects */}
          {resumeData.projects?.length > 0 && (
            <section style={section}>
              <h2 style={sectionTitle}>Key Projects</h2>
              {resumeData.projects.slice(0, 3).map(project => (
                <div key={project.id} style={{ marginBottom: '8px', pageBreakInside: 'avoid' }}>
                  <div style={{ fontWeight: 600, fontSize: '9.5pt' }}>{project.name}</div>
                  {project.technologies && (
                    <div style={{ fontSize: '8pt', color: secondaryColor, fontStyle: 'italic' }}>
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
                  <span style={{ fontSize: '9pt', fontWeight: 500 }}>{lang.name}</span>
                  {lang.proficiency && <span style={{ fontSize: '8.5pt', color: secondaryColor }}>{lang.proficiency}</span>}
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
});

TemplateCompact.displayName = 'TemplateCompact';
export default TemplateCompact;
