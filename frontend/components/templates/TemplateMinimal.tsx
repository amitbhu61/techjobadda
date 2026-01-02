import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { buildSkillChips } from '../../utils/skillTaxonomy';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateMinimal = forwardRef<HTMLDivElement, TemplateProps>(function TemplateMinimal(
  { resumeData },
  ref
) {
  const formatDate = (d?: string) =>
    d
      ? d.trim() && d.match(/^\d{4}$/)
        ? d
        : new Date(d).toString() === 'Invalid Date'
        ? d
        : new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : '';

  const bulletLines = (text?: string) => {
    if (!text) return [];
    if (text.includes('\n')) return text.split('\n').map(t => t.trim()).filter(Boolean);
    const parts = text.split(/(?<=[.!?])\s+/).map(p => p.trim()).filter(Boolean);
    return parts.length > 1 ? parts.map(p => p.replace(/[.!?]+$/, '')) : parts;
  };

  const Section: React.FC<{ title: string; hide?: boolean }> = ({ title, hide, children }) =>
    hide ? null : (
      <section style={{ marginBottom: '40px', pageBreakInside: 'avoid' }}>
        <h2 style={minimalSectionTitle}>{title}</h2>
        <div style={{ marginTop: '12px' }}>{children}</div>
      </section>
    );

  const personal = resumeData.personalInfo || ({} as any);

  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ]
    .map(s => s.trim())
    .filter(Boolean);

  const minimalPageStyle: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    maxHeight: '11in',
    background: '#fff',
    padding: '0.6in',
    fontFamily: '"Roboto", Helvetica, Arial, sans-serif',
    fontSize: '11pt',
    lineHeight: 1.6,
    color: '#222',
    boxSizing: 'border-box',
    overflow: 'hidden',
    position: 'relative'
  };

  const minimalHeaderName: React.CSSProperties = {
    margin: '0 0 8px 0',
    fontSize: '30pt',
    fontWeight: 700,
    color: '#111',
    letterSpacing: '0.5px'
  };

  const minimalHeaderRole: React.CSSProperties = {
    margin: '0 0 16px 0',
    fontWeight: 300,
    fontSize: '13.5pt',
    fontStyle: 'italic',
    color: '#555'
  };

  const minimalHeaderMeta: React.CSSProperties = {
    fontSize: '13.5pt',
    color: '#666',
    borderBottom: '1px solid #E2E2E2',
    paddingBottom: '8px',
    marginBottom: '24px'
  };

  const minimalSectionTitle: React.CSSProperties = {
    fontSize: '13.9pt',
    fontWeight: 600,
    color: '#0052cc',
    margin: '12px 0 12px',
    borderBottom: '1px solid #ccc',
    paddingBottom: '2px', 
    letterSpacing: '1px',
    textTransform: 'uppercase'
  };

  const minimalParagraph: React.CSSProperties = {
    margin: '0 0 16px 0',
    textAlign: 'left',
    lineHeight: 1.6,
    fontFamily: 'Helvetica, Arial, sans-serif',
    fontSize: '12.0pt',
    color: '#333'
  };

  const skillChipStyle: React.CSSProperties = {
    fontSize: '9pt',
    background: '#f2f6ff',
    color: '#0052cc',
    padding: '4px 10px',
    borderRadius: '15px',
    border: '1px solid #cce0ff',
    margin: '2px'
  };

  const minimalSkillStyle: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    margin: '0 0 16px 0'
  };

  return (
    <div ref={ref} className="resume-page" style={minimalPageStyle}>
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
      <header style={{ marginBottom: '30px' }}>
        <h1 style={minimalHeaderName}>{personal.fullName}</h1>
        {personal.profession && <div style={minimalHeaderRole}>{personal.profession}</div>}
        <div style={minimalHeaderMeta}>
          {[personal.email, personal.phone, personal.linkedIn, personal.github]
            .filter(Boolean)
            .map((info, idx) =>
              idx > 0 ? ` | ${info}` : info
            )}
        </div>
      </header>

      <Section title="Summary" hide={!resumeData.summary}>
        <p style={minimalParagraph}>{resumeData.summary}</p>
      </Section>

      <Section title="Skills" hide={!allSkills.length}>
        <div style={minimalSkillStyle}>
          {allSkills.map((skill, i) => (
            <span key={i} style={skillChipStyle}>
              {skill}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Experience" hide={!(resumeData.experience && resumeData.experience.length)}>
        {(resumeData.experience || []).map(exp => {
          const range = [formatDate(exp.startDate), exp.current ? 'Present' : formatDate(exp.endDate)]
            .filter(Boolean)
            .join(' – ');
          return (
            <div key={exp.id} style={{ marginBottom: '12px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', columnGap: '10px', alignItems: 'baseline' }}>
                <div style={{ fontWeight: 700 }}>{exp.position}</div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap', color: '#555' }}>{range}</div>
              </div>
              <div style={{ fontStyle: 'italic', fontSize: '9.8pt', marginBottom: exp.description ? '4px' : 0 }}>
                {exp.company}
              </div>
              {exp.description && renderBullets(exp.description)}
            </div>
          );
        })}
      </Section>

      <Section title="Education" hide={!(resumeData.education && resumeData.education.length)}>
        {(resumeData.education || []).map(e => {
          const rg = [formatDate(e.startDate), formatDate(e.endDate)].filter(Boolean).join(' – ');
          return (
            <div key={e.id} style={{ marginBottom: '12px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', columnGap: '10px' }}>
                <div style={{ fontWeight: 700 }}>
                  {e.degree}
                  {e.field && <span style={{ fontWeight: 400 }}> in {e.field}</span>}
                </div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap', color: '#555' }}>{rg}</div>
              </div>
              <div style={{ fontStyle: 'italic', fontSize: '9.8pt' }}>{e.institution}</div>
              {e.gpa && <div style={{ fontSize: '9pt', marginTop: '2px' }}>GPA: {e.gpa}</div>}
            </div>
          );
        })}
      </Section>

      <Section title="Projects" hide={!(resumeData.projects && resumeData.projects.length)}>
        {(resumeData.projects || []).map(p => {
          const lines = bulletLines(p.description);
          return (
            <div key={p.id} style={{ marginBottom: '12px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
              <div style={{ fontWeight: 700 }}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '9pt', marginTop: '2px' }}>
                  <strong>Tech:</strong> {p.technologies}
                </div>
              )}
              {!!lines.length && (
                <ul style={{ listStyle: 'disc', paddingLeft: '16px', margin: '4px 0 0 0' }}>
                  {lines.map((l, i) => (
                    <li key={i} style={{ marginBottom: '4px' }}>
                      {l.replace(/^[•\-–]\s*/, '')}
                    </li>
                  ))}
                </ul>
              )}
              {p.link && (
                <div style={{ fontSize: '9pt', marginTop: '2px', wordBreak: 'break-word', color: '#0073e6' }}>
                  {p.link}
                </div>
              )}
            </div>
          );
        })}
      </Section>

      <Section title="Certifications" hide={!(resumeData.certifications && resumeData.certifications.length)}>
        <ul style={{ listStyle: 'disc', paddingLeft: '16px', margin: 0 }}>
          {(resumeData.certifications || []).map((c, i) => (
            <li key={i} style={{ marginBottom: '4px' }}>
              <strong>{c.name}</strong>
              {c.organization && <span> – {c.organization}</span>}
              {c.year && <span> ({c.year})</span>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Languages" hide={!(resumeData.languages && resumeData.languages.length)}>
        <ul style={{ listStyle: 'disc', paddingLeft: '16px', margin: 0 }}>
          {(resumeData.languages || []).map((l, i) => (
            <li key={i} style={{ marginBottom: '4px' }}>
              {l.name}
              {l.proficiency && <span> – {l.proficiency}</span>}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
});

TemplateMinimal.displayName = 'TemplateMinimal';
export default TemplateMinimal;
