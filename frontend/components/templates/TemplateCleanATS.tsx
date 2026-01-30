import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

/**
 * TemplateCleanATS - Ultra-clean, maximally ATS-friendly template
 * Features: No graphics, simple fonts, clear hierarchy, maximum parsability
 */
const TemplateCleanATS = forwardRef<HTMLDivElement, TemplateProps>(function TemplateCleanATS(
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

  const personal = resumeData.personalInfo || ({} as any);
  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  // === Ultra-clean styles ===
  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    padding: '0.6in 0.7in',
    background: '#ffffff',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: '11pt',
    color: '#000000',
    lineHeight: 1.5,
    boxSizing: 'border-box',
    overflow: 'visible',
    position: 'relative'
  };

  const headerStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '2px solid #000000'
  };

  const nameStyle: React.CSSProperties = {
    fontSize: '22pt',
    fontWeight: 'bold',
    color: '#000000',
    margin: '0 0 6px 0',
    textTransform: 'uppercase',
    letterSpacing: '2px'
  };

  const contactStyle: React.CSSProperties = {
    fontSize: '10pt',
    color: '#333333'
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: '16px',
    pageBreakInside: 'avoid'
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 'bold',
    color: '#000000',
    textTransform: 'uppercase',
    borderBottom: '1px solid #000000',
    paddingBottom: '4px',
    marginBottom: '10px',
    letterSpacing: '1px'
  };

  const itemStyle: React.CSSProperties = {
    marginBottom: '12px',
    pageBreakInside: 'avoid',
    breakInside: 'avoid'
  };

  const flexBetween: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline'
  };

  const titleStyle: React.CSSProperties = {
    fontWeight: 'bold',
    fontSize: '11pt'
  };

  const subtitleStyle: React.CSSProperties = {
    fontStyle: 'italic',
    fontSize: '10.5pt',
    color: '#333333'
  };

  const dateStyle: React.CSSProperties = {
    fontSize: '10pt',
    color: '#555555'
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
        <div style={contactStyle}>
          {[personal.email, personal.phone, personal.address, personal.linkedIn, personal.github]
            .filter(Boolean)
            .join(' | ')}
        </div>
      </header>

      {/* Summary */}
      {resumeData.summary && (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Professional Summary</h2>
          <p style={{ margin: 0, textAlign: 'justify' }}>{resumeData.summary}</p>
        </section>
      )}

      {/* Skills */}
      {allSkills.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Skills</h2>
          <p style={{ margin: 0 }}>{allSkills.join(' • ')}</p>
        </section>
      )}

      {/* Experience */}
      {resumeData.experience?.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Professional Experience</h2>
          {resumeData.experience.map(exp => {
            const range = [format(exp.startDate), exp.current ? 'Present' : format(exp.endDate)]
              .filter(Boolean).join(' - ');
            return (
              <div key={exp.id} style={itemStyle}>
                <div style={flexBetween}>
                  <span style={titleStyle}>{exp.position}</span>
                  <span style={dateStyle}>{range}</span>
                </div>
                <div style={subtitleStyle}>{exp.company}{exp.location ? `, ${exp.location}` : ''}</div>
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
            const range = [format(edu.startDate), format(edu.endDate)].filter(Boolean).join(' - ');
            return (
              <div key={edu.id} style={itemStyle}>
                <div style={flexBetween}>
                  <span style={titleStyle}>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</span>
                  <span style={dateStyle}>{range}</span>
                </div>
                <div style={subtitleStyle}>{edu.institution}</div>
                {edu.gpa && <div style={{ fontSize: '10pt' }}>GPA: {edu.gpa}</div>}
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
              <div style={titleStyle}>{project.name}</div>
              {project.technologies && (
                <div style={{ fontSize: '10pt', color: '#555' }}>Technologies: {project.technologies}</div>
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
          {resumeData.certifications.map((cert, i) => (
            <div key={i} style={{ marginBottom: '4px' }}>
              <span style={{ fontWeight: 'bold' }}>{cert.name}</span>
              {cert.organization && <span> - {cert.organization}</span>}
              {cert.year && <span> ({cert.year})</span>}
            </div>
          ))}
        </section>
      )}

      {/* Languages */}
      {resumeData.languages?.length > 0 && (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Languages</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {resumeData.languages.map((lang, i) => (
              <span key={i} style={{ fontSize: '10pt' }}>
                {lang.name}{lang.proficiency && ` (${lang.proficiency})`}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});

TemplateCleanATS.displayName = 'TemplateCleanATS';
export default TemplateCleanATS;
