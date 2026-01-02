import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { buildCategorizedSentence } from '../../utils/skillTaxonomy';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateClassic = forwardRef<HTMLDivElement, TemplateProps>(function TemplateClassic(
  { resumeData },
  ref
) {
  // === Helpers (unchanged) ===
  const formatDate = (input: string | undefined | null): string => {
    if (!input) return '';
    const raw = String(input).trim();
    if (!raw) return '';
    if (/^present$/i.test(raw)) return 'Present';
    if (/^\d{4}$/.test(raw)) return raw;
    let m = raw.match(/^(\d{1,2})[\/\-](\d{4})$/);
    if (m) {
      const mm = +m[1] - 1;
      const yy = +m[2];
      return new Date(yy, mm, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    m = raw.match(/^(\d{4})-(\d{2})/);
    if (m) {
      const yy = +m[1];
      const mm = +m[2] - 1;
      return new Date(yy, mm, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    const p = Date.parse(raw);
    if (!isNaN(p)) {
      return new Date(p).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    return raw;
  };

  const splitBullets = (text?: string) => {
    if (!text) return [];
    if (text.includes('\n')) {
      return text.split('\n').map(l => l.trim()).filter(Boolean);
    }
    const parts = text
      .split(/(?<=[.!?])\s+/)
      .map(p => p.trim())
      .filter(Boolean);
    return parts.length > 1 ? parts.map(p => p.replace(/[.!?]+$/, '')) : parts;
  };

  const allSkills = [
    ...(resumeData.skills || []).map(s => typeof s === 'string' ? s : s?.name || ''),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  const personal = resumeData.personalInfo || ({} as any);

  // === Page Style ===
  const pageStyle: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    maxHeight: '11in',
    background: '#ffffff',
    padding: '0.7in',
    fontFamily: '"Georgia", "Times New Roman", serif',
    color: '#111',
    fontSize: '10.8pt',
    lineHeight: 1.55,
    boxSizing: 'border-box',
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact',
    overflow: 'hidden',
    position: 'relative'
  };

  // === Header ===
  const headerStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: '26px',
    borderBottom: '2pt solid #1a1a40',
    paddingBottom: '10pt'
  };

  const nameStyle: React.CSSProperties = {
    fontSize: '22pt',
    fontWeight: 700,
    letterSpacing: '0.6px',
    textTransform: 'uppercase',
    color: '#1a1a40',
    margin: 0
  };

  const roleStyle: React.CSSProperties = {
    fontSize: '12.5pt',
    color: '#333',
    margin: '4px 0 6px 0',
    fontStyle: 'italic'
  };

  const metaStyle: React.CSSProperties = {
    fontSize: '10pt',
    color: '#444',
    marginTop: '6px'
  };

  // === Section Title ===
  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 700,
    color: '#1a1a40',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    borderBottom: '1pt solid #d4d4d4',
    paddingBottom: '4px',
    margin: '22px 0 12px 0'
  };

  // === Paragraphs and Lists ===
  const paragraphStyle: React.CSSProperties = {
    textAlign: 'justify',
    margin: '0 0 12px 0',
    fontSize: '10.8pt',
    lineHeight: 1.55
  };

  const bulletListStyle: React.CSSProperties = {
    listStyleType: 'circle',
    paddingLeft: '18px',
    margin: '4px 0 6px 0',
    lineHeight: 1.5
  };

  // === Experience Section ===
  const experienceItem: React.CSSProperties = {
    marginBottom: '14px',
    pageBreakInside: 'avoid',
    breakInside: 'avoid'
  };

  const jobTitle: React.CSSProperties = {
    fontWeight: 600,
    fontSize: '11pt',
    color: '#000'
  };

  const companyText: React.CSSProperties = {
    fontSize: '10pt',
    fontStyle: 'italic',
    color: '#444'
  };

  const dateText: React.CSSProperties = {
    fontSize: '9.8pt',
    color: '#555',
    textAlign: 'right' as const
  };

  const educationItem: React.CSSProperties = {
    marginBottom: '12px'
  };

  const degreeText: React.CSSProperties = {
    fontWeight: 600,
    fontSize: '10.8pt',
    color: '#000'
  };

  const institutionText: React.CSSProperties = {
    fontSize: '10pt',
    color: '#333'
  };

  const sectionContainer: React.CSSProperties = {
    marginBottom: '20px',
    pageBreakInside: 'avoid'
  };

  const Section: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) => {
    if (hide) return null;
    return (
      <section style={sectionContainer}>
        <h2 style={sectionTitleStyle}>{title}</h2>
        {children}
      </section>
    );
  };

  return (
    <div ref={ref} className="resume-page" style={pageStyle}>
      {/* Print styles for proper page breaks */}
      <style>{`
        @media print {
          .resume-page {
            width: 8.5in !important;
            height: 11in !important;
            max-height: 11in !important;
            overflow: hidden !important;
            page-break-after: always;
            break-after: page;
          }
          section {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
        @page {
          size: letter;
          margin: 0;
        }
      `}</style>
      {/* Header */}
      <header style={headerStyle}>
        <h1 style={nameStyle}>{personal.fullName}</h1>
        {personal.profession && <div style={roleStyle}>{personal.profession}</div>}
        <div style={metaStyle}>
          {[personal.email, personal.phone, personal.linkedIn, personal.github].filter(Boolean).join(' | ')}
        </div>
      </header>

      {/* Summary */}
      <Section title="Professional Summary" hide={!resumeData.summary}>
        <p style={paragraphStyle}>{resumeData.summary}</p>
      </Section>

      {/* Core Competencies */}
      <Section title="Core Competencies" hide={!allSkills.length}>
        <p style={paragraphStyle}>{allSkills.join(' • ')}</p>
      </Section>

      {/* Experience */}
      <Section title="Professional Experience" hide={!(resumeData.experience && resumeData.experience.length)}>
        {(resumeData.experience || []).map(exp => {
          const range = [
            formatDate(exp.startDate),
            exp.current ? 'Present' : formatDate(exp.endDate)
          ].filter(Boolean).join(' – ');
          const location = exp.location || '';
          return (
            <div key={exp.id} style={experienceItem}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={jobTitle}>{exp.position}</div>
                <div style={dateText}>{range}</div>
              </div>
              <div style={companyText}>{exp.company}{location && ` | ${location}`}</div>
              {!!exp.description && renderBullets(exp.description)}
            </div>
          );
        })}
      </Section>

      {/* Education */}
      <Section title="Education" hide={!(resumeData.education && resumeData.education.length)}>
        {(resumeData.education || []).map(edu => {
          const range = [formatDate(edu.startDate), formatDate(edu.endDate)].filter(Boolean).join(' – ');
          return (
            <div key={edu.id} style={educationItem}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={degreeText}>
                  {edu.degree}
                  {edu.field && <span style={{ fontWeight: 300 }}> in {edu.field}</span>}
                </div>
                <div style={dateText}>{range}</div>
              </div>
              <div style={institutionText}>{edu.institution}</div>
              {edu.gpa && <div style={{ fontSize: '9pt', color: '#555' }}>GPA: {edu.gpa}</div>}
            </div>
          );
        })}
      </Section>

      {/* Projects */}
      <Section title="Projects" hide={!(resumeData.projects && resumeData.projects.length)}>
        {(resumeData.projects || []).map(pr => {
          const bullets = splitBullets(pr.description);
          return (
            <div key={pr.id} style={{ marginBottom: '10px' }}>
              <div style={{ fontWeight: 600, fontSize: '10.5pt', color: '#000' }}>{pr.name}</div>
              {pr.technologies && (
                <div style={{ fontSize: '9.8pt', marginTop: '2px' }}>
                  <strong>Tech:</strong> {pr.technologies}
                </div>
              )}
              {!!bullets.length && (
                <ul style={bulletListStyle}>
                  {bullets.map((b, i) => (
                    <li key={i} style={{ marginBottom: '2px' }}>{b.replace(/^[•\-–]\s*/, '')}</li>
                  ))}
                </ul>
              )}
              {pr.link && (
                <div style={{ fontSize: '9pt', color: '#1a1a40', marginTop: '3px', wordBreak: 'break-all' }}>
                  {pr.link}
                </div>
              )}
            </div>
          );
        })}
      </Section>

      {/* Certifications */}
      <Section title="Certifications" hide={!(resumeData.certifications && resumeData.certifications.length)}>
        <ul style={bulletListStyle}>
          {(resumeData.certifications || []).map((c, i) => (
            <li key={i}>
              <strong>{c.name}</strong>
              {c.organization && <span> – {c.organization}</span>}
              {c.year && <span> ({c.year})</span>}
            </li>
          ))}
        </ul>
      </Section>

      {/* Languages */}
      <Section title="Languages" hide={!(resumeData.languages && resumeData.languages.length)}>
        <ul style={bulletListStyle}>
          {(resumeData.languages || []).map((l, i) => (
            <li key={i}>
              {l.name}
              {l.proficiency && <span> – {l.proficiency}</span>}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
});

TemplateClassic.displayName = 'TemplateClassic';
export default TemplateClassic;
