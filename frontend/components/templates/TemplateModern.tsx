import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import {
  renderBullets,
  jobTitleStyle,
  companyStyle,
  dateLocationStyle,
  degreeStyle,
  institutionStyle,
  educationItemStyle,
  experienceItemStyle
} from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateModern = forwardRef<HTMLDivElement, TemplateProps>(function TemplateModern(
  { resumeData },
  ref
) {
  // === Unchanged logic ===
  const format = (s?: string) => {
  if (!s) return '';
  const raw = s.trim();
  if (/^present$/i.test(raw)) return 'Present';

  // Handle common formats safely
  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})$/); // YYYY-MM
  const slashMatch = raw.match(/^(\d{1,2})[\/\-](\d{4})$/); // MM/YYYY or M-YYYY
  const yearOnly = raw.match(/^\d{4}$/); // YYYY only

  if (isoMatch) {
    const [_, year, month] = isoMatch;
    return new Date(+year, +month - 1, 1).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    });
  }

  if (slashMatch) {
    const [_, month, year] = slashMatch;
    return new Date(+year, +month - 1, 1).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    });
  }

  if (yearOnly) return raw;

  const parsed = Date.parse(raw);
  if (!isNaN(parsed)) {
    return new Date(parsed).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  return raw;
};


  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ]
    .map(s => s.trim())
    .filter(Boolean);

  const personal = resumeData.personalInfo || ({} as any);

  // === Layout containers ===
  const page: React.CSSProperties = {
    width: '7.5in',
    minHeight: '11in',
    display: 'flex',
    background: '#ffffff',
    fontFamily: 'Calibri, Arial, sans-serif',
    fontSize: '10.5pt',
    color: '#222',
    lineHeight: 1.5,
    boxSizing: 'border-box',
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact'
  };

  const leftCol: React.CSSProperties = {
    width: '32%',
    background: '#f5f7fa',
    padding: '0.5in 0.3in',
    borderRight: '1.5pt solid #e2e8f0',
    boxSizing: 'border-box'
  };

  const rightCol: React.CSSProperties = {
    width: '68%',
    padding: '0.7in 0.6in 0.7in 0.5in',
    boxSizing: 'border-box'
  };

  // === Header ===
  const headerName: React.CSSProperties = {
    fontSize: '22pt',
    fontWeight: 700,
    color: '#1a73e8',
    margin: '0 0 6px 0',
    letterSpacing: '0.4px'
  };

  const headerRole: React.CSSProperties = {
    fontSize: '12.5pt',
    color: '#333',
    margin: '0 0 10px 0',
    fontWeight: 500
  };

  const headerMeta: React.CSSProperties = {
    fontSize: '10pt',
    color: '#555',
    lineHeight: 1.4
  };

  // === Section Titles ===
  const sectionTitle: React.CSSProperties = {
    fontSize: '11.5pt',
    fontWeight: 600,
    color: '#1a73e8',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    borderBottom: '2pt solid #e8f0fe',
    paddingBottom: '4px',
    margin: '22px 0 10px 0'
  };

  const paragraph: React.CSSProperties = {
    margin: '0 0 14px 0',
    textAlign: 'justify' as const,
    fontSize: '10.5pt',
    lineHeight: 1.55
  };

  const Section: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) =>
    hide ? null : (
      <section style={{ marginBottom: '22px', pageBreakInside: 'avoid' }}>
        <h2 style={sectionTitle}>{title}</h2>
        <div style={{ marginTop: '8px' }}>{children}</div>
      </section>
    );

  // === Skill chips ===
  const skillChipContainer: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginTop: '6px'
  };

  const skillChip: React.CSSProperties = {
    background: '#e8f0fe',
    color: '#1a1a1a',
    fontSize: '9.5pt',
    borderRadius: '10px',
    padding: '3px 8px',
    lineHeight: 1.3
  };

  return (
    <div ref={ref} className="resume-page" style={page}>
      {/* === LEFT COLUMN === */}
      <aside style={leftCol}>
        {/* NAME & PROFESSION */}
        <div style={{ marginBottom: '24px' }}>
          <h1 style={headerName}>{personal.fullName}</h1>
          {personal.profession && <div style={headerRole}>{personal.profession}</div>}
        </div>

        {/* CONTACT */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={sectionTitle}>Contact</h2>
          <div style={headerMeta}>
            {personal.email && <div>{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.linkedIn && <div>{personal.linkedIn}</div>}
            {personal.github && <div>{personal.github}</div>}
          </div>
        </div>

        {/* EDUCATION */}
        <Section title="Education" hide={!(resumeData.education || []).length}>
          {(resumeData.education || []).map(ed => {
            const range = [format(ed.startDate), format(ed.endDate)]
              .filter(Boolean)
              .join(' – ');
            return (
              <div key={ed.id} style={{ marginBottom: '10px' }}>
                <div style={{ ...degreeStyle, fontSize: '10.5pt', fontWeight: 600 }}>
                  {ed.degree}
                </div>
                <div style={{ ...institutionStyle, fontSize: '10pt' }}>{ed.institution}</div>
                {range && <div style={{ fontSize: '9.5pt', color: '#666' }}>{range}</div>}
                {ed.gpa && <div style={{ fontSize: '9.5pt', color: '#777' }}>GPA: {ed.gpa}</div>}
              </div>
            );
          })}
        </Section>

        {/* CERTIFICATIONS */}
        <Section title="Certifications" hide={!(resumeData.certifications || []).length}>
          <ul
            style={{
              listStyle: 'disc',
              paddingLeft: '18px',
              margin: 0,
              fontSize: '10pt',
              color: '#333'
            }}
          >
            {(resumeData.certifications || []).map((c, i) => (
              <li key={i}>{c.name}</li>
            ))}
          </ul>
        </Section>

        {/* LANGUAGES */}
        <Section title="Languages" hide={!(resumeData.languages || []).length}>
          <div style={{ fontSize: '10pt', color: '#333' }}>
            {(resumeData.languages || [])
              .map(l => (l.proficiency ? `${l.name} (${l.proficiency})` : l.name))
              .join(' • ')}
          </div>
        </Section>
      </aside>

      {/* === RIGHT COLUMN === */}
      <main style={rightCol}>
        {/* SUMMARY */}
        <Section title="Professional Summary" hide={!resumeData.summary}>
          <p style={paragraph}>{resumeData.summary}</p>
        </Section>

        {/* SKILLS (MOVED HERE) */}
        <Section title="Core Competencies" hide={!allSkills.length}>
          <div style={skillChipContainer}>
            {allSkills.map((skill, i) => (
              <span key={i} style={skillChip}>
                {skill}
              </span>
            ))}
          </div>
        </Section>

        {/* EXPERIENCE */}
        <Section title="Professional Experience" hide={!(resumeData.experience || []).length}>
          {(resumeData.experience || []).map(exp => {
            const range = [
              format(exp.startDate),
              exp.current ? 'Present' : format(exp.endDate)
            ]
              .filter(Boolean)
              .join(' – ');
            const location = exp.location || '';
            return (
              <div key={exp.id} style={experienceItemStyle}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline'
                  }}
                >
                  <div style={{ ...jobTitleStyle, fontSize: '11pt', fontWeight: 600 }}>
                    {exp.position}
                  </div>
                  <div style={{ ...dateLocationStyle, fontSize: '9.8pt', color: '#666' }}>
                    {range}
                  </div>
                </div>
                <div style={{ ...companyStyle, fontSize: '10pt', color: '#444' }}>
                  {exp.company}
                  {location && ` | ${location}`}
                </div>
                {renderBullets(exp.description)}
              </div>
            );
          })}
        </Section>

        {/* PROJECTS */}
        <Section title="Projects" hide={!(resumeData.projects || []).length}>
          {(resumeData.projects || []).map(p => (
            <div key={p.id} style={{ marginBottom: '14px' }}>
              <div style={{ fontWeight: 600, fontSize: '10.8pt', color: '#111' }}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '10pt', color: '#555' }}>
                  <strong>Tech:</strong> {p.technologies}
                </div>
              )}
              {renderBullets(p.description)}
              {p.link && (
                <div
                  style={{
                    fontSize: '9.5pt',
                    color: '#1a73e8',
                    marginTop: '3px',
                    wordBreak: 'break-all'
                  }}
                >
                  {p.link}
                </div>
              )}
            </div>
          ))}
        </Section>
      </main>
    </div>
  );
});

TemplateModern.displayName = 'TemplateModern';
export default TemplateModern;
