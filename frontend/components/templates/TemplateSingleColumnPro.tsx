import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateSingleColumnPro = forwardRef<HTMLDivElement, TemplateProps>(function TemplateSingleColumnPro(
  { resumeData },
  ref
) {
  // Colors matching the PDF exactly
  const COLORS = {
    text: '#000000',
    heading: '#000000',
    muted: '#444444',
    divider: '#000000',
    link: '#0066cc',
  };

  const FONT = 'Calibri, "Segoe UI", Arial, sans-serif';

  const format = (s?: string) => {
    if (!s) return '';
    const raw = s.trim();
    if (/^present$/i.test(raw)) return 'Present';
    const iso = raw.match(/^(\d{4})-(\d{1,2})$/);
    const slash = raw.match(/^(\d{1,2})[\/\-](\d{4})$/);
    const yearOnly = raw.match(/^\d{4}$/);
    if (iso) {
      const [_, y, m] = iso;
      return new Date(+y, +m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    if (slash) {
      const [_, m, y] = slash;
      return new Date(+y, +m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    if (yearOnly) return raw;
    const parsed = Date.parse(raw);
    return isNaN(parsed) ? raw : new Date(parsed).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const personal = resumeData.personalInfo || ({} as any);
  const skillsInline = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || []),
  ].map(s => s.trim()).filter(Boolean);

  // Page layout - matches PDF margins with proper page break handling
  const page: React.CSSProperties = {
    width: '8.5in',
    minHeight: '11in',
    padding: '0.5in 0.6in',
    boxSizing: 'border-box',
    fontFamily: FONT,
    color: COLORS.text,
    background: '#FFFFFF',
    fontSize: '11pt',
    lineHeight: 1.4,
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact',
    overflow: 'visible',
    position: 'relative',
  };

  // Header name style - large bold
  const nameStyle: React.CSSProperties = {
    fontSize: '22pt',
    fontWeight: 700,
    lineHeight: 1.2,
    margin: 0,
    color: COLORS.heading,
  };

  // Job title/role under name
  const roleStyle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 600,
    lineHeight: 1.3,
    margin: '4px 0 0 0',
    color: COLORS.text,
  };

  // Contact row with pipe separators
  const contactRow: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: '8px',
    fontSize: '10pt',
    color: COLORS.text,
    gap: '0',
  };

  // Section container with page break control
  const section: React.CSSProperties = {
    marginTop: '14px',
    pageBreakInside: 'avoid',
    breakInside: 'avoid',
  };

  // Section heading - uppercase, bold
  const sectionHeading: React.CSSProperties = {
    fontSize: '11pt',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: COLORS.heading,
    margin: 0,
    paddingBottom: '2px',
    pageBreakAfter: 'avoid',
    breakAfter: 'avoid',
  };

  // Thin black divider line
  const divider: React.CSSProperties = {
    height: '1px',
    background: COLORS.divider,
    margin: '4px 0 8px 0',
    border: 'none',
  };

  // Paragraph text
  const para: React.CSSProperties = {
    fontSize: '10.5pt',
    fontWeight: 400,
    lineHeight: 1.45,
    margin: 0,
    textAlign: 'justify' as const,
  };

  // Experience/Education item with page break control
  const item: React.CSSProperties = {
    marginTop: '8px',
    pageBreakInside: 'avoid',
    breakInside: 'avoid',
  };

  // Item header row - prevent wrapping issues
  const itemHeader: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: '10px',
    flexWrap: 'wrap',
  };

  // Job title style
  const jobTitle: React.CSSProperties = {
    fontSize: '11pt',
    fontWeight: 700,
    color: COLORS.heading,
    wordBreak: 'break-word',
  };

  // Company/location style
  const companyLocation: React.CSSProperties = {
    fontSize: '10.5pt',
    fontWeight: 400,
    color: COLORS.text,
    wordBreak: 'break-word',
  };

  // Date range on right
  const dateRange: React.CSSProperties = {
    fontSize: '10pt',
    fontWeight: 400,
    color: COLORS.muted,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  };

  // Bullet list
  const bulletList: React.CSSProperties = {
    listStyle: 'disc',
    paddingLeft: '18px',
    margin: '4px 0 0 0',
    lineHeight: 1.4,
    fontSize: '10.5pt',
    fontWeight: 400,
  };

  const renderBulletLines = (raw?: string) => {
    if (!raw) return null;
    const lines = raw.split(/\n+/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return null;
    return (
      <ul style={bulletList}>
        {lines.map((l, i) => (
          <li key={i} style={{ marginBottom: '2px' }}>{l.replace(/^[*•\-]\s?/, '')}</li>
        ))}
      </ul>
    );
  };

  // Build contact parts with pipe separator
  const contactItems: string[] = [];
  if (personal.phone) contactItems.push(personal.phone);
  if (personal.email) contactItems.push(personal.email);
  if (personal.linkedIn) contactItems.push(personal.linkedIn);
  if (personal.address) contactItems.push(personal.address);

  return (
    <div ref={ref} style={page} className="resume-page">
      {/* Print styles for proper page breaks */}
      <style>{`
        @media print {
          .resume-page {
            width: 8.5in !important;
            min-height: 11in !important;
            overflow: visible !important;
            page-break-after: always;
            break-after: page;
          }
          .resume-section {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .resume-item {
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
      <header>
        <h1 style={nameStyle}>{personal.fullName || 'Your Name'}</h1>
        {personal.profession && <div style={roleStyle}>{personal.profession}</div>}
        <div style={contactRow}>
          {contactItems.map((item, idx) => (
            <React.Fragment key={idx}>
              <span>{item}</span>
              {idx < contactItems.length - 1 && (
                <span style={{ margin: '0 8px', color: COLORS.muted }}>|</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </header>

      {/* SUMMARY */}
      {resumeData.summary && (
        <section style={section} className="resume-section">
          <h2 style={sectionHeading}>Summary</h2>
          <hr style={divider} />
          <p style={para}>{resumeData.summary}</p>
        </section>
      )}

      {/* EXPERIENCE */}
      {(resumeData.experience || []).length > 0 && (
        <section style={section} className="resume-section">
          <h2 style={sectionHeading}>Experience</h2>
          <hr style={divider} />
          {(resumeData.experience || []).map((exp, idx) => {
            const range = [
              format(exp.startDate),
              exp.current ? 'Present' : format(exp.endDate)
            ].filter(Boolean).join(' – ');
            
            return (
              <div key={exp.id} className="resume-item" style={{ ...item, marginTop: idx === 0 ? 0 : '10px' }}>
                <div style={itemHeader}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={jobTitle}>{exp.position}</span>
                    <span style={companyLocation}> | {exp.company}</span>
                    {exp.location && <span style={companyLocation}> | {exp.location}</span>}
                  </div>
                  <span style={dateRange}>{range}</span>
                </div>
                {renderBulletLines(exp.description)}
              </div>
            );
          })}
        </section>
      )}

      {/* EDUCATION */}
      {(resumeData.education || []).length > 0 && (
        <section style={section} className="resume-section">
          <h2 style={sectionHeading}>Education</h2>
          <hr style={divider} />
          {(resumeData.education || []).map((ed, idx) => {
            const range = [format(ed.startDate), format(ed.endDate)].filter(Boolean).join(' – ');
            return (
              <div key={ed.id} className="resume-item" style={{ ...item, marginTop: idx === 0 ? 0 : '8px' }}>
                <div style={itemHeader}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={jobTitle}>{ed.degree}</span>
                    {ed.field && <span style={companyLocation}> in {ed.field}</span>}
                  </div>
                  {range && <span style={dateRange}>{range}</span>}
                </div>
                <div style={{ fontSize: '10.5pt', color: COLORS.text }}>{ed.institution}</div>
                {ed.gpa && <div style={{ fontSize: '10pt', color: COLORS.muted }}>GPA: {ed.gpa}</div>}
              </div>
            );
          })}
        </section>
      )}

      {/* CERTIFICATIONS */}
      {(resumeData.certifications || []).length > 0 && (
        <section style={section} className="resume-section">
          <h2 style={sectionHeading}>Certifications</h2>
          <hr style={divider} />
          <ul style={{ ...bulletList, margin: 0 }}>
            {(resumeData.certifications || []).map((c, i) => (
              <li key={i} style={{ marginBottom: '2px' }}>
                {c.name}
                {c.organization ? ` – ${c.organization}` : ''}
                {c.year ? ` (${c.year})` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* SKILLS */}
      {skillsInline.length > 0 && (
        <section style={section} className="resume-section">
          <h2 style={sectionHeading}>Skills</h2>
          <hr style={divider} />
          <p style={{ ...para, wordBreak: 'break-word' }}>{skillsInline.join(', ')}</p>
        </section>
      )}

      {/* PROJECTS */}
      {(resumeData.projects || []).length > 0 && (
        <section style={section} className="resume-section">
          <h2 style={sectionHeading}>Projects</h2>
          <hr style={divider} />
          {(resumeData.projects || []).map((p, idx) => (
            <div key={p.id} className="resume-item" style={{ ...item, marginTop: idx === 0 ? 0 : '8px' }}>
              <div style={jobTitle}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '10pt', color: COLORS.muted, marginTop: '2px', wordBreak: 'break-word' }}>
                  Technologies: {p.technologies}
                </div>
              )}
              {renderBulletLines(p.description)}
              {p.link && (
                <div style={{ fontSize: '10pt', color: COLORS.link, marginTop: '4px', wordBreak: 'break-all' }}>
                  {p.link}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* LANGUAGES */}
      {(resumeData.languages || []).length > 0 && (
        <section style={section} className="resume-section">
          <h2 style={sectionHeading}>Languages</h2>
          <hr style={divider} />
          <p style={{ ...para, wordBreak: 'break-word' }}>
            {(resumeData.languages || []).map((l, i) => (
              <span key={i}>
                {l.name}{l.proficiency && ` (${l.proficiency})`}{i < resumeData.languages.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </section>
      )}
    </div>
  );
});

TemplateSingleColumnPro.displayName = 'TemplateSingleColumnPro';
export default TemplateSingleColumnPro;
