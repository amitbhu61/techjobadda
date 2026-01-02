import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { buildCategorizedSentence } from '../../utils/skillTaxonomy';
import { renderBullets } from './atsStyleHelpers';

const executivePageStyle: React.CSSProperties = {
  width: '8.5in',
  minHeight: '11in',
  maxHeight: '11in',
  background: '#ffffffff',
  padding: '0.55in',
  fontFamily: '"Times New Roman", Georgia, serif',
  fontSize: '12pt',
  lineHeight: 1.55,
  color: '#2E2E2E',
  boxSizing: 'border-box',
  printColorAdjust: 'exact',
  WebkitPrintColorAdjust: 'exact',
  overflow: 'hidden',
  position: 'relative'
};

const executiveHeaderName: React.CSSProperties = {
  margin: '0 0 6px 0',
  fontSize: '28pt',
  fontWeight: 'bold',
  letterSpacing: '1px',
  lineHeight: 1.1,
  color: '#2C3E50',
  textAlign: 'center',
  textTransform: 'uppercase',
  borderBottom: '2pt solid #2C3E50',
  paddingBottom: '11pt'
};

const executiveHeaderRole: React.CSSProperties = {
  margin: '2px 0 2px 0',
  fontWeight: 400,
  fontSize: '13pt',
  lineHeight: 1.3,
  color: '#0c0c0dfe',
  textAlign: 'center',
  fontStyle: 'italic'
};

const executiveHeaderMeta: React.CSSProperties = {
  fontSize: '13pt',
  margin: '0 0 0px 0',
  lineHeight: 1.4,
  color: '#0c6dc1fe',
  textAlign: 'center',
  borderTop: '1pt solid #E0E0E0',
  borderBottom: '3pt solid #E0E0E0',
  padding: '3pt 0'
};

const executiveSectionTitle: React.CSSProperties = {
  fontSize: '15pt',
  fontWeight: 'bold',
  margin: '20px 0 12px 0',
  paddingBottom: '4pt',
  borderBottom: '1pt solid #2C3E50',
  letterSpacing: '1px',
  lineHeight: 1.2,
  color: '#2C3E50',
  textTransform: 'uppercase',
  backgroundColor: '#F8F8F8',
  padding: '7pt 1pt'
};

const executiveParagraph: React.CSSProperties = {
  margin: '0 0 12px 0',
  textAlign: 'justify',
  lineHeight: 1.5,
  fontSize: '11pt',
  color: '#2E2E2E'
};

const executiveSkillStyle: React.CSSProperties = {
  margin: '0 0 12px 0',
  lineHeight: 1.4,
  textAlign: 'justify',
  fontSize: '11pt',
  fontWeight: 500,
  color: '#3C3C3C'
};

const bulletListStyle: React.CSSProperties = {
  listStyleType: 'disc',
  paddingLeft: '18px',
  margin: '0 0 12px 0'
};

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateExecutive = forwardRef<HTMLDivElement, TemplateProps>(function TemplateExecutive(
  { resumeData },
  ref
) {
  const formatDate = (d?: string) =>
    d
      ? /^present$/i.test(d)
        ? 'Present'
        : new Date(d).toString() === 'Invalid Date'
        ? d
        : new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : '';

  const bullets = (txt?: string) => {
    if (!txt) return [];
    if (txt.includes('\n')) return txt.split('\n').map(t => t.trim()).filter(Boolean);
    const p = txt.split(/(?<=[.!?])\s+/).map(t => t.trim()).filter(Boolean);
    return p.length > 1 ? p.map(x => x.replace(/[.!?]+$/, '')) : p;
  };

  const Section: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) =>
    hide ? null : (
      <section style={{ marginBottom: '24px', pageBreakInside: 'avoid' }}>
        <h2 style={executiveSectionTitle}>{title}</h2>
        <div style={{ marginTop: '12px' }}>{children}</div>
      </section>
    );

  const allSkills = [
    ...(resumeData.skills || []).map(s => typeof s === 'string' ? s : s?.name || ''),
    ...(resumeData.softSkills || [])
  ].map(s => s.trim()).filter(Boolean);

  return (
    <div ref={ref} className="resume-page" style={executivePageStyle}>
      {/* Print styles for proper page breaks */}
      <style>{`
        @media print {
          .resume-page {
            width: 8.5in !important;
            height: 11in !important;
            max-height: 11in !important;
            overflow: hidden !important;
            page-break-after: always;
          }
          section {
            page-break-inside: avoid !important;
          }
        }
        @page {
          size: letter;
          margin: 0;
        }
      `}</style>
      <header style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h1 style={executiveHeaderName}>{resumeData.personalInfo?.fullName}</h1>
        {resumeData.personalInfo?.profession && (
          <div style={executiveHeaderRole}>{resumeData.personalInfo.profession}</div>
        )}
        <div style={executiveHeaderMeta}>
          {[resumeData.personalInfo?.email, resumeData.personalInfo?.phone, resumeData.personalInfo?.linkedIn, resumeData.personalInfo?.github]
            .filter(Boolean)
            .join(' | ')}
        </div>
      </header>

      <Section title="Executive Summary" hide={!resumeData.summary}>
        <p style={executiveParagraph}>{resumeData.summary}</p>
      </Section>

      <Section title="Core Competencies" hide={!allSkills.length}>
        <p style={executiveSkillStyle}>{allSkills.join(' • ')}</p>
      </Section>

      <Section title="Experience" hide={!(resumeData.experience && resumeData.experience.length)}>
        {(resumeData.experience || []).map(exp => {
          const range = [
            formatDate(exp.startDate),
            exp.current ? 'Present' : formatDate(exp.endDate)
          ].filter(Boolean).join(' – ');
          const bl = bullets(exp.description);
          return (
            <div key={exp.id} style={{ marginBottom: '10px', paddingBottom: '4px', borderBottom: '1px solid #E0E0E0', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', columnGap: '14px', alignItems: 'baseline' }}>
                <div style={{ fontWeight: 700 }}>{exp.position}</div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap' }}>{range}</div>
              </div>
              <div style={{ fontStyle: 'italic', fontSize: '10pt', marginBottom: bl.length ? '3px' : 0 }}>
                {exp.company}
              </div>
              {!!exp.description && renderBullets(exp.description, bulletListStyle)}
            </div>
          );
        })}
      </Section>

      <Section title="Education" hide={!(resumeData.education && resumeData.education.length)}>
        {(resumeData.education || []).map(ed => {
          const rg = [formatDate(ed.startDate), formatDate(ed.endDate)].filter(Boolean).join(' – ');
          return (
            <div key={ed.id} style={{ marginBottom: '7px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', columnGap: '14px' }}>
                <div style={{ fontWeight: 700 }}>
                  {ed.degree}
                  {ed.field && <span style={{ fontWeight: 400 }}> in {ed.field}</span>}
                </div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap' }}>{rg}</div>
              </div>
              <div style={{ fontStyle: 'italic', fontSize: '10pt' }}>{ed.institution}</div>
              {ed.gpa && (
                <div style={{ fontSize: '9pt', marginTop: '2px' }}>GPA: {ed.gpa}</div>
              )}
            </div>
          );
        })}
      </Section>

      <Section title="Projects" hide={!(resumeData.projects && resumeData.projects.length)}>
        {(resumeData.projects || []).map(p => {
          const bl = bullets(p.description);
          return (
            <div key={p.id} style={{ marginBottom: '7px' }}>
              <div style={{ fontWeight: 700 }}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '9.3pt', marginTop: '1px' }}>
                  <strong>Technologies:</strong> {p.technologies}
                </div>
              )}
              {!!p.description && renderBullets(p.description, bulletListStyle)}
              {p.link && (
                <div style={{ fontSize: '9pt', marginTop: '2px', wordBreak: 'break-all' }}>
                  {p.link}
                </div>
              )}
            </div>
          );
        })}
      </Section>

      <Section title="Certifications" hide={!(resumeData.certifications && resumeData.certifications.length)}>
        <ul style={bulletListStyle}>
          {(resumeData.certifications || []).map((c, i) => (
            <li key={i} style={{ marginBottom: '2px' }}>
              <strong>{c.name}</strong>
              {c.organization && <span> – {c.organization}</span>}
              {c.year && <span> ({c.year})</span>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Languages" hide={!(resumeData.languages && resumeData.languages.length)}>
        <ul style={bulletListStyle}>
          {(resumeData.languages || []).map((l, i) => (
            <li key={i} style={{ marginBottom: '2px' }}>
              {l.name}
              {(l as any).proficiency && <span> – {(l as any).proficiency}</span>}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
});

TemplateExecutive.displayName = 'TemplateExecutive';
export default TemplateExecutive;
