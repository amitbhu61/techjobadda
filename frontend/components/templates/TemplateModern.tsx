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
  // === Color Palette - Professional Navy & Gold ===
  const primaryColor = '#1e3a5f';      // Deep navy
  const accentColor = '#c9a227';       // Elegant gold
  const lightBg = '#f8fafc';           // Subtle gray
  const textDark = '#1f2937';          // Almost black
  const textMuted = '#64748b';         // Muted gray
  const borderColor = '#e2e8f0';       // Light border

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
    width: '8.5in',
    minHeight: '11in',
    maxHeight: '11in',
    display: 'flex',
    background: '#ffffff',
    fontFamily: '"Segoe UI", Calibri, Arial, sans-serif',
    fontSize: '10.5pt',
    color: textDark,
    lineHeight: 1.55,
    boxSizing: 'border-box',
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact',
    overflow: 'hidden',
    position: 'relative'
  };

  const leftCol: React.CSSProperties = {
    width: '30%',
    background: primaryColor,
    padding: '0.6in 0.35in',
    boxSizing: 'border-box',
    color: '#ffffff'
  };

  const rightCol: React.CSSProperties = {
    width: '70%',
    padding: '0.5in 0.5in 0.5in 0.45in',
    boxSizing: 'border-box',
    background: '#ffffff'
  };

  // === Header ===
  const headerName: React.CSSProperties = {
    fontSize: '24pt',
    fontWeight: 700,
    color: '#ffffff',
    margin: '0 0 8px 0',
    letterSpacing: '0.5px',
    lineHeight: 1.2
  };

  const headerRole: React.CSSProperties = {
    fontSize: '11pt',
    color: accentColor,
    margin: '0 0 16px 0',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '1.5px'
  };

  const headerMeta: React.CSSProperties = {
    fontSize: '9.5pt',
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 1.7
  };

  // === Section Titles (Left Sidebar) ===
  const sidebarSectionTitle: React.CSSProperties = {
    fontSize: '10pt',
    fontWeight: 700,
    color: accentColor,
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    paddingBottom: '6px',
    marginBottom: '12px',
    borderBottom: `1px solid rgba(255,255,255,0.2)`
  };

  // === Section Titles (Right Main) ===
  const mainSectionTitle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 700,
    color: primaryColor,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    paddingBottom: '6px',
    marginBottom: '12px',
    borderBottom: `2px solid ${accentColor}`,
    display: 'flex',
    alignItems: 'center'
  };

  const paragraph: React.CSSProperties = {
    margin: '0 0 12px 0',
    textAlign: 'justify' as const,
    fontSize: '10.5pt',
    lineHeight: 1.6,
    color: textMuted
  };

  const SidebarSection: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) =>
    hide ? null : (
      <section style={{ marginBottom: '24px', pageBreakInside: 'avoid' }}>
        <h2 style={sidebarSectionTitle}>{title}</h2>
        <div>{children}</div>
      </section>
    );

  const MainSection: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) =>
    hide ? null : (
      <section style={{ marginBottom: '20px', pageBreakInside: 'avoid' }}>
        <h2 style={mainSectionTitle}>{title}</h2>
        <div style={{ marginTop: '10px' }}>{children}</div>
      </section>
    );

  // === Skill chips ===
  const skillChipContainer: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '4px'
  };

  const skillChip: React.CSSProperties = {
    background: lightBg,
    color: primaryColor,
    fontSize: '9pt',
    borderRadius: '3px',
    padding: '4px 10px',
    lineHeight: 1.3,
    border: `1px solid ${borderColor}`,
    fontWeight: 500
  };

  // === Contact item with icon placeholder ===
  const contactItem: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '8px',
    fontSize: '9.5pt',
    color: 'rgba(255,255,255,0.9)'
  };

  const contactIcon: React.CSSProperties = {
    width: '16px',
    height: '16px',
    marginRight: '10px',
    opacity: 0.8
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
        }
        @page {
          size: letter;
          margin: 0;
        }
      `}</style>
      {/* === LEFT COLUMN (Dark Sidebar) === */}
      <aside style={leftCol}>
        {/* NAME & PROFESSION */}
        <div style={{ marginBottom: '28px', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '20px' }}>
          <h1 style={headerName}>{personal.fullName}</h1>
          {personal.profession && <div style={headerRole}>{personal.profession}</div>}
        </div>

        {/* CONTACT */}
        <SidebarSection title="Contact" hide={!personal.email && !personal.phone}>
          <div style={{ marginTop: '4px' }}>
            {personal.email && (
              <div style={contactItem}>
                <svg style={contactIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <path d="M22 6l-10 7L2 6"/>
                </svg>
                <span style={{ wordBreak: 'break-all' }}>{personal.email}</span>
              </div>
            )}
            {personal.phone && (
              <div style={contactItem}>
                <svg style={contactIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                </svg>
                {personal.phone}
              </div>
            )}
            {personal.linkedIn && (
              <div style={contactItem}>
                <svg style={contactIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
                <span style={{ wordBreak: 'break-all', fontSize: '8.5pt' }}>LinkedIn</span>
              </div>
            )}
            {personal.github && (
              <div style={contactItem}>
                <svg style={contactIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/>
                </svg>
                <span style={{ wordBreak: 'break-all', fontSize: '8.5pt' }}>GitHub</span>
              </div>
            )}
            {personal.address && (
              <div style={contactItem}>
                <svg style={contactIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span style={{ fontSize: '8.5pt' }}>{personal.address}</span>
              </div>
            )}
          </div>
        </SidebarSection>

        {/* EDUCATION */}
        <SidebarSection title="Education" hide={!(resumeData.education || []).length}>
          {(resumeData.education || []).map(ed => {
            const range = [format(ed.startDate), format(ed.endDate)]
              .filter(Boolean)
              .join(' – ');
            return (
              <div key={ed.id} style={{ marginBottom: '14px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                <div style={{ fontSize: '10pt', fontWeight: 600, color: '#ffffff', marginBottom: '2px' }}>
                  {ed.degree}
                </div>
                {ed.field && (
                  <div style={{ fontSize: '9pt', color: 'rgba(255,255,255,0.85)', fontStyle: 'italic' }}>
                    {ed.field}
                  </div>
                )}
                <div style={{ fontSize: '9pt', color: 'rgba(255,255,255,0.75)', marginTop: '2px' }}>{ed.institution}</div>
                {range && <div style={{ fontSize: '8.5pt', color: accentColor, marginTop: '3px' }}>{range}</div>}
                {ed.gpa && <div style={{ fontSize: '8.5pt', color: 'rgba(255,255,255,0.7)', marginTop: '2px' }}>GPA: {ed.gpa}</div>}
              </div>
            );
          })}
        </SidebarSection>

        {/* CERTIFICATIONS */}
        <SidebarSection title="Certifications" hide={!(resumeData.certifications || []).length}>
          {(resumeData.certifications || []).map((c, i) => (
            <div key={i} style={{ marginBottom: '8px', paddingLeft: '12px', borderLeft: `2px solid ${accentColor}` }}>
              <div style={{ fontSize: '9.5pt', color: '#ffffff', fontWeight: 500 }}>{c.name}</div>
              {c.organization && (
                <div style={{ fontSize: '8.5pt', color: 'rgba(255,255,255,0.7)' }}>{c.organization}</div>
              )}
            </div>
          ))}
        </SidebarSection>

        {/* LANGUAGES */}
        <SidebarSection title="Languages" hide={!(resumeData.languages || []).length}>
          {(resumeData.languages || []).map((l, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '9.5pt', color: '#ffffff' }}>{l.name}</span>
              {l.proficiency && (
                <span style={{ fontSize: '8.5pt', color: accentColor, fontWeight: 500 }}>{l.proficiency}</span>
              )}
            </div>
          ))}
        </SidebarSection>
      </aside>

      {/* === RIGHT COLUMN (Main Content) === */}
      <main style={rightCol}>
        {/* SUMMARY */}
        <MainSection title="Professional Summary" hide={!resumeData.summary}>
          <p style={paragraph}>{resumeData.summary}</p>
        </MainSection>

        {/* SKILLS */}
        <MainSection title="Core Competencies" hide={!allSkills.length}>
          <div style={skillChipContainer}>
            {allSkills.map((skill, i) => (
              <span key={i} style={skillChip}>
                {skill}
              </span>
            ))}
          </div>
        </MainSection>

        {/* EXPERIENCE */}
        <MainSection title="Professional Experience" hide={!(resumeData.experience || []).length}>
          {(resumeData.experience || []).map(exp => {
            const range = [
              format(exp.startDate),
              exp.current ? 'Present' : format(exp.endDate)
            ]
              .filter(Boolean)
              .join(' – ');
            const location = exp.location || '';
            return (
              <div key={exp.id} style={{ ...experienceItemStyle, marginBottom: '16px', paddingBottom: '12px', borderBottom: `1px solid ${borderColor}` }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '2px'
                  }}
                >
                  <div style={{ fontSize: '11pt', fontWeight: 700, color: primaryColor }}>
                    {exp.position}
                  </div>
                  <div style={{ fontSize: '9pt', color: textMuted, fontWeight: 500 }}>
                    {range}
                  </div>
                </div>
                <div style={{ fontSize: '10pt', color: textDark, fontWeight: 500, marginBottom: '6px' }}>
                  {exp.company}
                  {location && <span style={{ color: textMuted, fontWeight: 400 }}> • {location}</span>}
                </div>
                {renderBullets(exp.description)}
              </div>
            );
          })}
        </MainSection>

        {/* PROJECTS */}
        <MainSection title="Key Projects" hide={!(resumeData.projects || []).length}>
          {(resumeData.projects || []).map(p => (
            <div key={p.id} style={{ marginBottom: '14px', paddingLeft: '12px', borderLeft: `3px solid ${accentColor}`, pageBreakInside: 'avoid', breakInside: 'avoid' }}>
              <div style={{ fontWeight: 700, fontSize: '10.5pt', color: primaryColor, marginBottom: '2px' }}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '9pt', color: textMuted, marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: textDark }}>Technologies:</span> {p.technologies}
                </div>
              )}
              {renderBullets(p.description)}
              {p.link && (
                <div
                  style={{
                    fontSize: '9pt',
                    color: primaryColor,
                    marginTop: '4px',
                    wordBreak: 'break-all',
                    fontWeight: 500
                  }}
                >
                  🔗 {p.link}
                </div>
              )}
            </div>
          ))}
        </MainSection>
      </main>
    </div>
  );
});

TemplateModern.displayName = 'TemplateModern';
export default TemplateModern;
