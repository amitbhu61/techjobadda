import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateCreative = forwardRef<HTMLDivElement, TemplateProps>(
  function TemplateCreative({ resumeData }, ref) {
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

    // === Colors ===
    const primaryColor = '#6366f1'; // Indigo
    const secondaryColor = '#8b5cf6'; // Purple
    const darkText = '#1f2937';
    const lightText = '#6b7280';
    const bgLight = '#f8fafc';
    const gradientLight = 'linear-gradient(135deg, #eef2ff 0%, #faf5ff 100%)';

    // === Layout Styles ===
    const pageStyle: React.CSSProperties = {
      width: '8.5in',
      minHeight: '11in',
      maxHeight: '11in',
      background: '#ffffff',
      fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
      fontSize: '10.5pt',
      color: darkText,
      lineHeight: 1.5,
      boxSizing: 'border-box',
      printColorAdjust: 'exact',
      WebkitPrintColorAdjust: 'exact',
      overflow: 'hidden',
      position: 'relative'
    };

    const headerStyle: React.CSSProperties = {
      background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
      color: '#ffffff',
      padding: '0.55in 0.6in 0.45in 0.6in',
      position: 'relative' as const
    };

    const nameStyle: React.CSSProperties = {
      fontSize: '32pt',
      fontWeight: 800,
      margin: '0 0 4px 0',
      letterSpacing: '-0.5px',
      lineHeight: 1.1
    };

    const professionStyle: React.CSSProperties = {
      fontSize: '14pt',
      fontWeight: 400,
      opacity: 0.9,
      marginBottom: '16px'
    };

    const contactRowStyle: React.CSSProperties = {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
      fontSize: '9.5pt',
      opacity: 0.95
    };

    const contactItemStyle: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    };

    const mainContentStyle: React.CSSProperties = {
      padding: '0.4in 0.6in',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '0.4in'
    };

    const fullWidthSection: React.CSSProperties = {
      gridColumn: '1 / -1'
    };

    const sectionTitleStyle: React.CSSProperties = {
      fontSize: '11pt',
      fontWeight: 700,
      color: primaryColor,
      textTransform: 'uppercase',
      letterSpacing: '2px',
      marginBottom: '12px',
      paddingBottom: '6px',
      borderBottom: `2px solid ${primaryColor}`
    };

    const summaryStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      lineHeight: 1.7,
      color: lightText,
      textAlign: 'justify' as const
    };

    // === IMPROVED EXPERIENCE STYLES ===
    const experienceContainerStyle: React.CSSProperties = {
      position: 'relative' as const,
      paddingLeft: '20px'
    };

    const timelineLineStyle: React.CSSProperties = {
      position: 'absolute' as const,
      left: '5px',
      top: '8px',
      bottom: '8px',
      width: '2px',
      background: `linear-gradient(180deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
      borderRadius: '2px'
    };

    const experienceItemStyle: React.CSSProperties = {
      marginBottom: '18px',
      pageBreakInside: 'avoid',
      position: 'relative' as const,
      background: gradientLight,
      borderRadius: '10px',
      padding: '14px 16px',
      boxShadow: '0 2px 8px rgba(99, 102, 241, 0.08)',
      borderLeft: `3px solid ${primaryColor}`
    };

    const timelineDotStyle: React.CSSProperties = {
      position: 'absolute' as const,
      left: '-23px',
      top: '18px',
      width: '12px',
      height: '12px',
      background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
      borderRadius: '50%',
      border: '2px solid #ffffff',
      boxShadow: '0 2px 4px rgba(99, 102, 241, 0.3)'
    };

    const jobHeaderStyle: React.CSSProperties = {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '6px',
      flexWrap: 'wrap',
      gap: '8px'
    };

    const jobTitleStyle: React.CSSProperties = {
      fontSize: '12pt',
      fontWeight: 700,
      color: darkText,
      margin: 0
    };

    const dateBadgeStyle: React.CSSProperties = {
      fontSize: '8.5pt',
      fontWeight: 600,
      color: '#ffffff',
      background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
      padding: '3px 10px',
      borderRadius: '12px',
      whiteSpace: 'nowrap' as const
    };

    const companyRowStyle: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px'
    };

    const companyStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      color: primaryColor,
      fontWeight: 600
    };

    const locationStyle: React.CSSProperties = {
      fontSize: '9pt',
      color: lightText,
      display: 'flex',
      alignItems: 'center',
      gap: '3px'
    };

    const bulletListStyle: React.CSSProperties = {
      listStyleType: 'none',
      padding: 0,
      margin: '8px 0 0 0'
    };

    const bulletItemStyle: React.CSSProperties = {
      position: 'relative' as const,
      paddingLeft: '16px',
      marginBottom: '5px',
      fontSize: '10pt',
      lineHeight: 1.55,
      color: '#4b5563'
    };

    const bulletDotStyle: React.CSSProperties = {
      position: 'absolute' as const,
      left: 0,
      top: '7px',
      width: '6px',
      height: '6px',
      background: secondaryColor,
      borderRadius: '50%'
    };

    const skillTagStyle: React.CSSProperties = {
      display: 'inline-block',
      background: bgLight,
      color: darkText,
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '9pt',
      fontWeight: 500,
      margin: '3px 6px 3px 0',
      border: `1px solid #e5e7eb`
    };

    const educationItemStyle: React.CSSProperties = {
      marginBottom: '12px',
      pageBreakInside: 'avoid',
      breakInside: 'avoid'
    };

    const degreeStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      fontWeight: 600,
      color: darkText
    };

    const institutionStyle: React.CSSProperties = {
      fontSize: '9.5pt',
      color: lightText
    };

    const projectCardStyle: React.CSSProperties = {
      background: bgLight,
      padding: '12px 14px',
      borderRadius: '8px',
      marginBottom: '10px',
      borderLeft: `3px solid ${primaryColor}`,
      pageBreakInside: 'avoid',
      breakInside: 'avoid'
    };

    const projectTitleStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      fontWeight: 600,
      color: darkText,
      marginBottom: '4px'
    };

    const techBadgeStyle: React.CSSProperties = {
      fontSize: '8pt',
      color: primaryColor,
      fontWeight: 500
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

    // === Section Component ===
    const Section: React.FC<{
      title: string;
      hide?: boolean;
      fullWidth?: boolean;
      children?: React.ReactNode;
    }> = ({ title, hide, fullWidth, children }) =>
      hide ? null : (
        <section style={fullWidth ? fullWidthSection : undefined}>
          <h2 style={sectionTitleStyle}>{title}</h2>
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
          <h1 style={nameStyle}>{personal.fullName || 'Your Name'}</h1>
          {personal.profession && (
            <div style={professionStyle}>{personal.profession}</div>
          )}
          <div style={contactRowStyle}>
            {personal.email && (
              <span style={contactItemStyle}>✉ {personal.email}</span>
            )}
            {personal.phone && (
              <span style={contactItemStyle}>📞 {personal.phone}</span>
            )}
            {personal.address && (
              <span style={contactItemStyle}>📍 {personal.address}</span>
            )}
            {personal.linkedIn && (
              <span style={contactItemStyle}>
                🔗 {personal.linkedIn.replace(/^https?:\/\/(www\.)?/, '')}
              </span>
            )}
            {personal.github && (
              <span style={contactItemStyle}>
                💻 {personal.github.replace(/^https?:\/\/(www\.)?/, '')}
              </span>
            )}
          </div>
        </header>

        {/* === MAIN CONTENT === */}
        <div style={mainContentStyle}>
          {/* Summary - Full Width */}
          <Section title="About Me" hide={!resumeData.summary} fullWidth>
            <p style={summaryStyle}>{resumeData.summary}</p>
          </Section>

          {/* Experience - Full Width */}
          <Section
            title="Experience"
            hide={!resumeData.experience?.length}
            fullWidth
          >
            <div style={experienceContainerStyle}>
              <div style={timelineLineStyle}></div>
              {(resumeData.experience || []).map((exp, index) => {
                const range = [
                  formatDate(exp.startDate),
                  exp.current ? 'Present' : formatDate(exp.endDate)
                ]
                  .filter(Boolean)
                  .join(' – ');

                // Split description into bullets
                const bullets = exp.description
                  ? exp.description.includes('\n')
                    ? exp.description.split('\n').filter(Boolean)
                    : exp.description.split(/(?<=[.!?])\s+/).filter(Boolean)
                  : [];

                return (
                  <div key={exp.id} style={experienceItemStyle}>
                    <div style={timelineDotStyle}></div>
                    <div style={jobHeaderStyle}>
                      <div style={jobTitleStyle}>{exp.position}</div>
                      <div style={dateBadgeStyle}>{range}</div>
                    </div>
                    <div style={companyRowStyle}>
                      <span style={companyStyle}>{exp.company}</span>
                      {exp.location && (
                        <span style={locationStyle}>
                          <span>📍</span> {exp.location}
                        </span>
                      )}
                    </div>
                    {bullets.length > 0 && (
                      <ul style={bulletListStyle}>
                        {bullets.slice(0, 4).map((bullet, idx) => (
                          <li key={idx} style={bulletItemStyle}>
                            <span style={bulletDotStyle}></span>
                            {bullet.replace(/^[-•]\s*/, '').replace(/[.!?]+$/, '')}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>

          {/* Skills - Left Column */}
          <Section title="Skills" hide={!allSkills.length}>
            <div>
              {allSkills.map((skill, idx) => (
                <span key={idx} style={skillTagStyle}>
                  {skill}
                </span>
              ))}
            </div>
          </Section>

          {/* Education - Right Column */}
          <Section title="Education" hide={!resumeData.education?.length}>
            {(resumeData.education || []).map(edu => {
              const range = [formatDate(edu.startDate), formatDate(edu.endDate)]
                .filter(Boolean)
                .join(' – ');

              return (
                <div key={edu.id} style={educationItemStyle}>
                  <div style={degreeStyle}>
                    {edu.degree}
                    {edu.field && ` in ${edu.field}`}
                  </div>
                  <div style={institutionStyle}>{edu.institution}</div>
                  <div style={{ fontSize: '9pt', color: lightText }}>{range}</div>
                  {edu.gpa && (
                    <div style={{ fontSize: '9pt', color: lightText }}>
                      GPA: {edu.gpa}
                    </div>
                  )}
                </div>
              );
            })}
          </Section>

          {/* Projects - Full Width */}
          <Section title="Projects" hide={!resumeData.projects?.length} fullWidth>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {(resumeData.projects || []).map(project => (
                <div key={project.id} style={projectCardStyle}>
                  <div style={projectTitleStyle}>{project.name}</div>
                  {project.technologies && (
                    <div style={techBadgeStyle}>{project.technologies}</div>
                  )}
                  {project.description && (
                    <div style={{ fontSize: '9pt', color: lightText, marginTop: '4px' }}>
                      {project.description.split('\n')[0]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Section>

          {/* Certifications */}
          <Section
            title="Certifications"
            hide={!resumeData.certifications?.length}
          >
            {(resumeData.certifications || []).map((cert, idx) => (
              <div key={idx} style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, fontSize: '10pt' }}>{cert.name}</div>
                {cert.organization && (
                  <div style={{ fontSize: '9pt', color: lightText }}>
                    {cert.organization} {cert.year && `• ${cert.year}`}
                  </div>
                )}
              </div>
            ))}
          </Section>

          {/* Languages */}
          <Section title="Languages" hide={!resumeData.languages?.length}>
            {(resumeData.languages || []).map((lang, idx) => (
              <div key={idx} style={{ marginBottom: '4px', fontSize: '10pt' }}>
                <span style={{ fontWeight: 500 }}>{lang.name}</span>
                {lang.proficiency && (
                  <span style={{ color: lightText }}> – {lang.proficiency}</span>
                )}
              </div>
            ))}
          </Section>
        </div>
      </div>
    );
  }
);

export default TemplateCreative;
