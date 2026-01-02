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

const TemplateProfessionalClassic = forwardRef<HTMLDivElement, TemplateProps>(function TemplateProfessionalClassic(
  { resumeData },
  ref
) {
  // === Professional Color Palette ===
  const primaryColor = '#2c3e50';      // Professional dark blue-gray
  const accentColor = '#3498db';       // Modern blue
  const headerBg = '#34495e';          // Darker blue-gray for header
  const lightGray = '#ecf0f1';         // Light background
  const textDark = '#2c3e50';          // Text color
  const textMuted = '#7f8c8d';         // Muted text
  const borderColor = '#bdc3c7';       // Border color

  const format = (s?: string) => {
    if (!s) return '';
    const raw = s.trim();
    if (/^present$/i.test(raw)) return 'Present';

    const isoMatch = raw.match(/^(\d{4})-(\d{1,2})$/);
    const slashMatch = raw.match(/^(\d{1,2})[\/\-](\d{4})$/);
    const yearOnly = raw.match(/^\d{4}$/);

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

  // === Layout styles ===
  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    maxHeight: '11in',
    background: '#ffffff',
    fontFamily: '"Calibri", "Segoe UI", Arial, sans-serif',
    fontSize: '11pt',
    color: textDark,
    lineHeight: 1.5,
    boxSizing: 'border-box',
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact',
    overflow: 'hidden',
    position: 'relative',
  };

  const header: React.CSSProperties = {
    background: headerBg,
    padding: '20px 40px',
    textAlign: 'center',
    borderBottom: `3px solid ${accentColor}`
  };

  const headerName: React.CSSProperties = {
    fontSize: '22pt',
    fontWeight: 700,
    color: '#ffffff',
    margin: '0 0 4px 0',
    letterSpacing: '0.5px',
    lineHeight: 1.1
  };

  const headerTitle: React.CSSProperties = {
    fontSize: '11pt',
    color: accentColor,
    margin: '0 0 8px 0',
    fontWeight: 600,
    letterSpacing: '0.3px'
  };

  const headerContact: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'center',
    gap: '16px',
    flexWrap: 'wrap',
    fontSize: '9pt',
    color: 'rgba(255,255,255,0.95)',
    marginTop: '8px'
  };

  const contactItem: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  };

  const content: React.CSSProperties = {
    padding: '0.4in 0.5in'
  };

  const sectionTitle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 700,
    color: primaryColor,
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    paddingBottom: '5px',
    marginBottom: '10px',
    borderBottom: `2px solid ${accentColor}`,
    display: 'flex',
    alignItems: 'center'
  };

  const paragraph: React.CSSProperties = {
    margin: '0 0 8px 0',
    textAlign: 'justify' as const,
    fontSize: '10pt',
    lineHeight: 1.45,
    color: textDark
  };

  const Section: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) =>
    hide ? null : (
      <section style={{ marginBottom: '14px', pageBreakInside: 'avoid' }}>
        <h2 style={sectionTitle}>{title}</h2>
        <div>{children}</div>
      </section>
    );

  const skillContainer: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    marginTop: '2px'
  };

  const skillBadge: React.CSSProperties = {
    background: lightGray,
    color: primaryColor,
    fontSize: '9pt',
    borderRadius: '3px',
    padding: '3px 8px',
    lineHeight: 1.2,
    border: `1px solid ${borderColor}`,
    fontWeight: 500
  };

  const twoColumnLayout: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '14px'
  };

  return (
    <div ref={ref} className="resume-page" style={page}>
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
          h2 {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
        }
        @page {
          size: letter;
          margin: 0;
        }
      `}</style>
      {/* HEADER */}
      <header style={header}>
        <h1 style={headerName}>{personal.fullName || 'Professional Name'}</h1>
        {personal.profession && <div style={headerTitle}>{personal.profession}</div>}
        
        <div style={headerContact}>
          {personal.email && (
            <div style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <path d="M22 6l-10 7L2 6"/>
              </svg>
              <span>{personal.email}</span>
            </div>
          )}
          {personal.phone && (
            <div style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
              </svg>
              <span>{personal.phone}</span>
            </div>
          )}
          {personal.linkedIn && (
            <div style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/>
                <rect x="2" y="9" width="4" height="12"/>
                <circle cx="4" cy="4" r="2"/>
              </svg>
              <span>LinkedIn</span>
            </div>
          )}
          {personal.github && (
            <div style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/>
              </svg>
              <span>GitHub</span>
            </div>
          )}
          {personal.address && (
            <div style={contactItem}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{personal.address}</span>
            </div>
          )}
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div style={content}>
        {/* PROFESSIONAL SUMMARY */}
        <Section title="Professional Summary" hide={!resumeData.summary}>
          <p style={paragraph}>{resumeData.summary}</p>
        </Section>

        {/* CORE SKILLS */}
        <Section title="Core Skills" hide={!allSkills.length}>
          <div style={skillContainer}>
            {allSkills.map((skill, i) => (
              <span key={i} style={skillBadge}>
                {skill}
              </span>
            ))}
          </div>
        </Section>

        {/* PROFESSIONAL EXPERIENCE */}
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
              <div key={exp.id} style={{ ...experienceItemStyle, marginBottom: '12px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '2px'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11pt', fontWeight: 700, color: primaryColor }}>
                      {exp.position}
                    </div>
                    <div style={{ fontSize: '10pt', color: textDark, fontWeight: 600, marginTop: '1px' }}>
                      {exp.company}
                      {location && <span style={{ color: textMuted, fontWeight: 400 }}> • {location}</span>}
                    </div>
                  </div>
                  <div style={{ fontSize: '9pt', color: textMuted, fontWeight: 500, whiteSpace: 'nowrap', marginLeft: '12px' }}>
                    {range}
                  </div>
                </div>
                {renderBullets(exp.description)}
              </div>
            );
          })}
        </Section>

        {/* EDUCATION & CERTIFICATIONS SIDE BY SIDE */}
        <div style={twoColumnLayout}>
          {/* EDUCATION */}
          {(resumeData.education || []).length > 0 && (
            <Section title="Education">
              {(resumeData.education || []).map(ed => {
                const range = [format(ed.startDate), format(ed.endDate)]
                  .filter(Boolean)
                  .join(' – ');
                return (
                  <div key={ed.id} style={{ marginBottom: '10px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                    <div style={{ fontSize: '10pt', fontWeight: 600, color: primaryColor, marginBottom: '1px' }}>
                      {ed.degree}
                    </div>
                    {ed.field && (
                      <div style={{ fontSize: '9pt', color: textMuted, fontStyle: 'italic' }}>
                        {ed.field}
                      </div>
                    )}
                    <div style={{ fontSize: '9pt', color: textDark, marginTop: '1px' }}>{ed.institution}</div>
                    {range && <div style={{ fontSize: '8.5pt', color: textMuted, marginTop: '1px' }}>{range}</div>}
                    {ed.gpa && <div style={{ fontSize: '8.5pt', color: textMuted, marginTop: '1px' }}>GPA: {ed.gpa}</div>}
                  </div>
                );
              })}
            </Section>
          )}

          {/* CERTIFICATIONS */}
          {(resumeData.certifications || []).length > 0 && (
            <Section title="Certifications">
              {(resumeData.certifications || []).map((c, i) => (
                <div key={i} style={{ marginBottom: '8px', paddingLeft: '10px', borderLeft: `2px solid ${accentColor}` }}>
                  <div style={{ fontSize: '9.5pt', color: primaryColor, fontWeight: 600 }}>{c.name}</div>
                  {c.organization && (
                    <div style={{ fontSize: '8.5pt', color: textMuted }}>{c.organization}</div>
                  )}
                  {c.date && (
                    <div style={{ fontSize: '8pt', color: textMuted }}>{format(c.date)}</div>
                  )}
                </div>
              ))}
            </Section>
          )}
        </div>

        {/* PROJECTS */}
        <Section title="Notable Projects" hide={!(resumeData.projects || []).length}>
          {(resumeData.projects || []).map(p => (
            <div key={p.id} style={{ marginBottom: '10px', paddingLeft: '10px', borderLeft: `2px solid ${accentColor}`, pageBreakInside: 'avoid', breakInside: 'avoid' }}>
              <div style={{ fontWeight: 700, fontSize: '10pt', color: primaryColor, marginBottom: '1px' }}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '8.5pt', color: textMuted, marginBottom: '2px' }}>
                  <span style={{ fontWeight: 600, color: textDark }}>Tech:</span> {p.technologies}
                </div>
              )}
              {renderBullets(p.description)}
              {p.link && (
                <div
                  style={{
                    fontSize: '8.5pt',
                    color: accentColor,
                    marginTop: '2px',
                    wordBreak: 'break-all',
                    fontWeight: 500
                  }}
                >
                  🔗 {p.link}
                </div>
              )}
            </div>
          ))}
        </Section>

        {/* LANGUAGES */}
        <Section title="Languages" hide={!(resumeData.languages || []).length}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '6px' }}>
            {(resumeData.languages || []).map((l, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '9.5pt', color: textDark, fontWeight: 500 }}>{l.name}</span>
                {l.proficiency && (
                  <span style={{ fontSize: '8.5pt', color: accentColor, fontWeight: 600 }}>{l.proficiency}</span>
                )}
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
});

TemplateProfessionalClassic.displayName = 'TemplateProfessionalClassic';
export default TemplateProfessionalClassic;
