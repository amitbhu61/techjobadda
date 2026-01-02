import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateTech = forwardRef<HTMLDivElement, TemplateProps>(
  function TemplateTech({ resumeData }, ref) {
    // === Date Formatter ===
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
        return new Date(yy, mm, 1).toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric'
        });
      }

      m = raw.match(/^(\d{4})-(\d{2})/);
      if (m) {
        const yy = +m[1];
        const mm = +m[2] - 1;
        return new Date(yy, mm, 1).toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric'
        });
      }

      const p = Date.parse(raw);
      if (!isNaN(p)) {
        return new Date(p).toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric'
        });
      }
      return raw;
    };

    // === Colors - Dark Tech Theme ===
    const accentColor = '#10b981'; // Emerald green
    const accentLight = '#d1fae5';
    const darkBg = '#111827';
    const darkText = '#1f2937';
    const lightText = '#6b7280';
    const codeBg = '#f3f4f6';

    // === Layout Styles ===
    const pageStyle: React.CSSProperties = {
      width: '8.5in',
      minHeight: '11in',
      maxHeight: '11in',
      background: '#ffffff',
      fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace',
      fontSize: '10pt',
      color: darkText,
      lineHeight: 1.5,
      boxSizing: 'border-box',
      printColorAdjust: 'exact',
      WebkitPrintColorAdjust: 'exact',
      overflow: 'hidden',
      position: 'relative'
    };

    const headerStyle: React.CSSProperties = {
      background: darkBg,
      color: '#ffffff',
      padding: '0.5in 0.6in',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start'
    };

    const headerLeftStyle: React.CSSProperties = {
      flex: 1
    };

    const nameStyle: React.CSSProperties = {
      fontSize: '28pt',
      fontWeight: 700,
      margin: '0 0 4px 0',
      letterSpacing: '-0.5px',
      fontFamily: '"Inter", "Segoe UI", sans-serif'
    };

    const professionStyle: React.CSSProperties = {
      fontSize: '12pt',
      color: accentColor,
      fontWeight: 500,
      marginBottom: '12px'
    };

    const terminalStyle: React.CSSProperties = {
      background: '#0d1117',
      borderRadius: '6px',
      padding: '10px 14px',
      fontSize: '9pt',
      color: '#c9d1d9',
      maxWidth: '240px'
    };

    const terminalPrompt: React.CSSProperties = {
      color: accentColor
    };

    const mainContentStyle: React.CSSProperties = {
      padding: '0.45in 0.6in',
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '0.4in'
    };

    const leftColumnStyle: React.CSSProperties = {};
    const rightColumnStyle: React.CSSProperties = {};

    const sectionTitleStyle: React.CSSProperties = {
      fontSize: '10pt',
      fontWeight: 700,
      color: darkText,
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      marginBottom: '10px',
      paddingBottom: '6px',
      borderBottom: `2px solid ${accentColor}`,
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    };

    const codeComment: React.CSSProperties = {
      color: accentColor,
      fontWeight: 400
    };

    const summaryStyle: React.CSSProperties = {
      fontSize: '10pt',
      lineHeight: 1.65,
      color: lightText,
      background: codeBg,
      padding: '12px 14px',
      borderRadius: '6px',
      borderLeft: `3px solid ${accentColor}`
    };

    const experienceItemStyle: React.CSSProperties = {
      marginBottom: '16px',
      pageBreakInside: 'avoid',
      position: 'relative' as const,
      paddingLeft: '16px',
      borderLeft: `2px solid #e5e7eb`
    };

    const jobTitleStyle: React.CSSProperties = {
      fontSize: '11pt',
      fontWeight: 700,
      color: darkText,
      fontFamily: '"Inter", "Segoe UI", sans-serif'
    };

    const companyStyle: React.CSSProperties = {
      fontSize: '10pt',
      color: accentColor,
      fontWeight: 500
    };

    const dateStyle: React.CSSProperties = {
      fontSize: '9pt',
      color: lightText,
      marginBottom: '6px',
      fontFamily: 'monospace'
    };

    const bulletListStyle: React.CSSProperties = {
      listStyleType: 'none',
      padding: 0,
      margin: '6px 0 0 0'
    };

    const skillCategoryStyle: React.CSSProperties = {
      marginBottom: '12px'
    };

    const skillLabelStyle: React.CSSProperties = {
      fontSize: '9pt',
      fontWeight: 600,
      color: darkText,
      marginBottom: '4px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    };

    const skillTagStyle: React.CSSProperties = {
      display: 'inline-block',
      background: accentLight,
      color: '#065f46',
      padding: '3px 10px',
      borderRadius: '4px',
      fontSize: '8.5pt',
      fontWeight: 500,
      margin: '2px 4px 2px 0',
      fontFamily: 'monospace'
    };

    const educationItemStyle: React.CSSProperties = {
      marginBottom: '10px',
      padding: '10px 12px',
      background: codeBg,
      borderRadius: '6px',
      pageBreakInside: 'avoid',
      breakInside: 'avoid'
    };

    const degreeStyle: React.CSSProperties = {
      fontSize: '10pt',
      fontWeight: 600,
      color: darkText,
      fontFamily: '"Inter", sans-serif'
    };

    const institutionStyle: React.CSSProperties = {
      fontSize: '9pt',
      color: lightText
    };

    const projectItemStyle: React.CSSProperties = {
      marginBottom: '12px',
      padding: '10px 12px',
      background: '#fefce8',
      borderRadius: '6px',
      borderLeft: `3px solid #eab308`,
      pageBreakInside: 'avoid',
      breakInside: 'avoid'
    };

    const projectTitleStyle: React.CSSProperties = {
      fontSize: '10pt',
      fontWeight: 600,
      color: darkText,
      fontFamily: '"Inter", sans-serif'
    };

    const techStackStyle: React.CSSProperties = {
      fontSize: '8.5pt',
      color: '#92400e',
      fontFamily: 'monospace',
      marginTop: '2px'
    };

    const contactItemStyle: React.CSSProperties = {
      marginBottom: '6px',
      fontSize: '9pt',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    };

    // === Data Processing ===
    const personal = resumeData.personalInfo || ({} as any);
    const allSkills = [
      ...(resumeData.skills || []).map(s =>
        typeof s === 'string' ? s : s?.name || ''
      ),
      ...(resumeData.softSkills || [])
    ]
      .map(s => s.trim())
      .filter(Boolean);

    // Split skills into categories (first 8 as technical, rest as other)
    const technicalSkills = allSkills.slice(0, 8);
    const otherSkills = allSkills.slice(8, 14);

    // === Section Component ===
    const Section: React.FC<{
      title: string;
      icon?: string;
      hide?: boolean;
      children?: React.ReactNode;
    }> = ({ title, icon, hide, children }) =>
      hide ? null : (
        <section style={{ marginBottom: '18px' }}>
          <h2 style={sectionTitleStyle}>
            <span style={codeComment}>{icon || '//'}</span> {title}
          </h2>
          {children}
        </section>
      );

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
        {/* === HEADER === */}
        <header style={headerStyle}>
          <div style={headerLeftStyle}>
            <h1 style={nameStyle}>{personal.fullName || 'Your Name'}</h1>
            {personal.profession && (
              <div style={professionStyle}>{personal.profession}</div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '9pt', opacity: 0.9 }}>
              {personal.email && <span>📧 {personal.email}</span>}
              {personal.phone && <span>📱 {personal.phone}</span>}
              {personal.address && <span>📍 {personal.address}</span>}
            </div>
          </div>
          <div style={terminalStyle}>
            <div><span style={terminalPrompt}>$</span> cat links.txt</div>
            {personal.linkedIn && (
              <div style={{ marginTop: '4px' }}>
                🔗 {personal.linkedIn.replace(/^https?:\/\/(www\.)?/, '')}
              </div>
            )}
            {personal.github && (
              <div>💻 {personal.github.replace(/^https?:\/\/(www\.)?/, '')}</div>
            )}
          </div>
        </header>

        {/* === MAIN CONTENT === */}
        <div style={mainContentStyle}>
          {/* LEFT COLUMN */}
          <div style={leftColumnStyle}>
            {/* Summary */}
            <Section title="README.md" icon="##" hide={!resumeData.summary}>
              <div style={summaryStyle}>{resumeData.summary}</div>
            </Section>

            {/* Experience */}
            <Section
              title="Experience"
              icon="💼"
              hide={!resumeData.experience?.length}
            >
              {(resumeData.experience || []).map(exp => {
                const range = [
                  formatDate(exp.startDate),
                  exp.current ? 'Present' : formatDate(exp.endDate)
                ]
                  .filter(Boolean)
                  .join(' → ');

                return (
                  <div key={exp.id} style={experienceItemStyle}>
                    <div style={jobTitleStyle}>{exp.position}</div>
                    <div style={companyStyle}>
                      @ {exp.company}
                      {exp.location && ` | ${exp.location}`}
                    </div>
                    <div style={dateStyle}>{range}</div>
                    {exp.description && renderBullets(exp.description, bulletListStyle)}
                  </div>
                );
              })}
            </Section>

            {/* Projects */}
            <Section title="Projects" icon="🚀" hide={!resumeData.projects?.length}>
              {(resumeData.projects || []).map(project => (
                <div key={project.id} style={projectItemStyle}>
                  <div style={projectTitleStyle}>
                    {project.name}
                    {project.link && (
                      <span style={{ fontWeight: 400, fontSize: '8pt', marginLeft: '8px', color: '#6b7280' }}>
                        [{project.link}]
                      </span>
                    )}
                  </div>
                  {project.technologies && (
                    <div style={techStackStyle}>stack: {project.technologies}</div>
                  )}
                  {project.description && (
                    <div style={{ fontSize: '9pt', color: lightText, marginTop: '4px' }}>
                      {project.description.split('\n')[0]}
                    </div>
                  )}
                </div>
              ))}
            </Section>
          </div>

          {/* RIGHT COLUMN */}
          <div style={rightColumnStyle}>
            {/* Skills */}
            <Section title="Tech Stack" icon="⚡" hide={!allSkills.length}>
              {technicalSkills.length > 0 && (
                <div style={skillCategoryStyle}>
                  <div style={skillLabelStyle}>Core</div>
                  <div>
                    {technicalSkills.map((skill, idx) => (
                      <span key={idx} style={skillTagStyle}>{skill}</span>
                    ))}
                  </div>
                </div>
              )}
              {otherSkills.length > 0 && (
                <div style={skillCategoryStyle}>
                  <div style={skillLabelStyle}>Also</div>
                  <div>
                    {otherSkills.map((skill, idx) => (
                      <span key={idx} style={{ ...skillTagStyle, background: '#f3f4f6', color: '#374151' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Section>

            {/* Education */}
            <Section title="Education" icon="🎓" hide={!resumeData.education?.length}>
              {(resumeData.education || []).map(edu => {
                const range = [formatDate(edu.startDate), formatDate(edu.endDate)]
                  .filter(Boolean)
                  .join(' - ');

                return (
                  <div key={edu.id} style={educationItemStyle}>
                    <div style={degreeStyle}>
                      {edu.degree}
                      {edu.field && <span style={{ fontWeight: 400 }}> ({edu.field})</span>}
                    </div>
                    <div style={institutionStyle}>{edu.institution}</div>
                    <div style={{ fontSize: '8.5pt', color: lightText, fontFamily: 'monospace' }}>
                      {range}
                    </div>
                    {edu.gpa && (
                      <div style={{ fontSize: '8.5pt', color: accentColor }}>GPA: {edu.gpa}</div>
                    )}
                  </div>
                );
              })}
            </Section>

            {/* Certifications */}
            <Section
              title="Certifications"
              icon="📜"
              hide={!resumeData.certifications?.length}
            >
              {(resumeData.certifications || []).map((cert, idx) => (
                <div key={idx} style={{ marginBottom: '8px', fontSize: '9.5pt' }}>
                  <div style={{ fontWeight: 600 }}>{cert.name}</div>
                  {cert.organization && (
                    <div style={{ fontSize: '8.5pt', color: lightText }}>
                      {cert.organization} {cert.year && `• ${cert.year}`}
                    </div>
                  )}
                </div>
              ))}
            </Section>

            {/* Languages */}
            <Section title="Languages" icon="🌐" hide={!resumeData.languages?.length}>
              {(resumeData.languages || []).map((lang, idx) => (
                <div key={idx} style={contactItemStyle}>
                  <span style={{ fontWeight: 500 }}>{lang.name}</span>
                  {lang.proficiency && (
                    <span style={{ color: lightText, fontSize: '8.5pt' }}>
                      [{lang.proficiency}]
                    </span>
                  )}
                </div>
              ))}
            </Section>
          </div>
        </div>
      </div>
    );
  }
);

export default TemplateTech;
