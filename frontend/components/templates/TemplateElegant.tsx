import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateElegant = forwardRef<HTMLDivElement, TemplateProps>(
  function TemplateElegant({ resumeData }, ref) {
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
          month: 'long',
          year: 'numeric'
        });
      }

      m = raw.match(/^(\d{4})-(\d{2})/);
      if (m) {
        const yy = +m[1];
        const mm = +m[2] - 1;
        return new Date(yy, mm, 1).toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric'
        });
      }

      const p = Date.parse(raw);
      if (!isNaN(p)) {
        return new Date(p).toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric'
        });
      }
      return raw;
    };

    // === Colors - Elegant Gold/Navy Theme ===
    const primaryColor = '#1e3a5f'; // Navy blue
    const accentColor = '#d4af37'; // Gold
    const darkText = '#2d3748';
    const lightText = '#718096';
    const borderColor = '#e2e8f0';

    // === Layout Styles ===
    const pageStyle: React.CSSProperties = {
      width: '8.5in',
      minHeight: '11in',
      maxHeight: '11in',
      background: '#ffffff',
      fontFamily: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
      fontSize: '11pt',
      color: darkText,
      lineHeight: 1.55,
      boxSizing: 'border-box',
      padding: '0.6in',
      printColorAdjust: 'exact',
      WebkitPrintColorAdjust: 'exact',
      overflow: 'hidden',
      position: 'relative'
    };

    const headerStyle: React.CSSProperties = {
      textAlign: 'center' as const,
      borderBottom: `3px double ${accentColor}`,
      paddingBottom: '20px',
      marginBottom: '24px'
    };

    const nameStyle: React.CSSProperties = {
      fontSize: '36pt',
      fontWeight: 600,
      color: primaryColor,
      margin: '0 0 6px 0',
      letterSpacing: '3px',
      textTransform: 'uppercase' as const
    };

    const professionStyle: React.CSSProperties = {
      fontSize: '14pt',
      color: accentColor,
      fontWeight: 500,
      letterSpacing: '2px',
      marginBottom: '14px',
      fontStyle: 'italic'
    };

    const contactRowStyle: React.CSSProperties = {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '20px',
      fontSize: '10pt',
      color: lightText
    };

    const contactItemStyle: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    };

    const dividerStyle: React.CSSProperties = {
      width: '60px',
      height: '2px',
      background: accentColor,
      margin: '0 auto 16px auto'
    };

    const sectionStyle: React.CSSProperties = {
      marginBottom: '22px'
    };

    const sectionTitleStyle: React.CSSProperties = {
      fontSize: '13pt',
      fontWeight: 600,
      color: primaryColor,
      textTransform: 'uppercase' as const,
      letterSpacing: '3px',
      textAlign: 'center' as const,
      marginBottom: '14px',
      position: 'relative' as const
    };

    const sectionTitleBefore: React.CSSProperties = {
      display: 'inline-block',
      width: '40px',
      height: '1px',
      background: accentColor,
      verticalAlign: 'middle',
      marginRight: '16px'
    };

    const sectionTitleAfter: React.CSSProperties = {
      display: 'inline-block',
      width: '40px',
      height: '1px',
      background: accentColor,
      verticalAlign: 'middle',
      marginLeft: '16px'
    };

    const summaryStyle: React.CSSProperties = {
      fontSize: '11pt',
      lineHeight: 1.75,
      color: darkText,
      textAlign: 'center' as const,
      fontStyle: 'italic',
      maxWidth: '90%',
      margin: '0 auto',
      paddingBottom: '16px',
      borderBottom: `1px solid ${borderColor}`
    };

    const experienceItemStyle: React.CSSProperties = {
      marginBottom: '18px',
      pageBreakInside: 'avoid'
    };

    const jobHeaderStyle: React.CSSProperties = {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: '2px'
    };

    const jobTitleStyle: React.CSSProperties = {
      fontSize: '12pt',
      fontWeight: 600,
      color: primaryColor
    };

    const dateStyle: React.CSSProperties = {
      fontSize: '10pt',
      color: accentColor,
      fontStyle: 'italic'
    };

    const companyStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      color: lightText,
      marginBottom: '6px'
    };

    const bulletListStyle: React.CSSProperties = {
      listStyleType: 'none',
      padding: 0,
      margin: '8px 0 0 0'
    };

    const twoColumnStyle: React.CSSProperties = {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '30px'
    };

    const skillsContainerStyle: React.CSSProperties = {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: '8px'
    };

    const skillTagStyle: React.CSSProperties = {
      display: 'inline-block',
      padding: '5px 14px',
      border: `1px solid ${accentColor}`,
      borderRadius: '20px',
      fontSize: '9.5pt',
      color: primaryColor,
      fontWeight: 500
    };

    const educationItemStyle: React.CSSProperties = {
      marginBottom: '14px',
      textAlign: 'center' as const,
      pageBreakInside: 'avoid',
      breakInside: 'avoid'
    };

    const degreeStyle: React.CSSProperties = {
      fontSize: '11pt',
      fontWeight: 600,
      color: primaryColor
    };

    const institutionStyle: React.CSSProperties = {
      fontSize: '10pt',
      color: lightText,
      fontStyle: 'italic'
    };

    const projectItemStyle: React.CSSProperties = {
      marginBottom: '14px',
      paddingBottom: '10px',
      borderBottom: `1px dotted ${borderColor}`,
      pageBreakInside: 'avoid',
      breakInside: 'avoid'
    };

    const projectTitleStyle: React.CSSProperties = {
      fontSize: '11pt',
      fontWeight: 600,
      color: primaryColor
    };

    const techStyle: React.CSSProperties = {
      fontSize: '9pt',
      color: accentColor,
      fontStyle: 'italic'
    };

    const certItemStyle: React.CSSProperties = {
      marginBottom: '10px',
      textAlign: 'center' as const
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
      children?: React.ReactNode;
    }> = ({ title, hide, children }) =>
      hide ? null : (
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>
            <span style={sectionTitleBefore}></span>
            {title}
            <span style={sectionTitleAfter}></span>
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
          <h1 style={nameStyle}>{personal.fullName || 'Your Name'}</h1>
          {personal.profession && (
            <div style={professionStyle}>{personal.profession}</div>
          )}
          <div style={contactRowStyle}>
            {personal.email && (
              <span style={contactItemStyle}>✉ {personal.email}</span>
            )}
            {personal.phone && (
              <span style={contactItemStyle}>☎ {personal.phone}</span>
            )}
            {personal.address && (
              <span style={contactItemStyle}>⌂ {personal.address}</span>
            )}
            {personal.linkedIn && (
              <span style={contactItemStyle}>
                ⟡ {personal.linkedIn.replace(/^https?:\/\/(www\.)?/, '')}
              </span>
            )}
            {personal.github && (
              <span style={contactItemStyle}>
                ⌘ {personal.github.replace(/^https?:\/\/(www\.)?/, '')}
              </span>
            )}
          </div>
        </header>

        {/* === SUMMARY === */}
        <Section title="Profile" hide={!resumeData.summary}>
          <p style={summaryStyle}>{resumeData.summary}</p>
        </Section>

        {/* === EXPERIENCE === */}
        <Section title="Professional Experience" hide={!resumeData.experience?.length}>
          {(resumeData.experience || []).map(exp => {
            const range = [
              formatDate(exp.startDate),
              exp.current ? 'Present' : formatDate(exp.endDate)
            ]
              .filter(Boolean)
              .join(' — ');

            return (
              <div key={exp.id} style={experienceItemStyle}>
                <div style={jobHeaderStyle}>
                  <span style={jobTitleStyle}>{exp.position}</span>
                  <span style={dateStyle}>{range}</span>
                </div>
                <div style={companyStyle}>
                  {exp.company}
                  {exp.location && ` · ${exp.location}`}
                </div>
                {exp.description && renderBullets(exp.description, bulletListStyle)}
              </div>
            );
          })}
        </Section>

        {/* === TWO COLUMN: SKILLS & EDUCATION === */}
        <div style={twoColumnStyle}>
          {/* Skills */}
          <Section title="Expertise" hide={!allSkills.length}>
            <div style={skillsContainerStyle}>
              {allSkills.slice(0, 12).map((skill, idx) => (
                <span key={idx} style={skillTagStyle}>{skill}</span>
              ))}
            </div>
          </Section>

          {/* Education */}
          <Section title="Education" hide={!resumeData.education?.length}>
            {(resumeData.education || []).map(edu => {
              const range = [formatDate(edu.startDate), formatDate(edu.endDate)]
                .filter(Boolean)
                .join(' — ');

              return (
                <div key={edu.id} style={educationItemStyle}>
                  <div style={degreeStyle}>
                    {edu.degree}
                    {edu.field && ` in ${edu.field}`}
                  </div>
                  <div style={institutionStyle}>{edu.institution}</div>
                  <div style={{ fontSize: '9pt', color: lightText }}>{range}</div>
                  {edu.gpa && (
                    <div style={{ fontSize: '9pt', color: accentColor }}>GPA: {edu.gpa}</div>
                  )}
                </div>
              );
            })}
          </Section>
        </div>

        {/* === PROJECTS === */}
        <Section title="Notable Projects" hide={!resumeData.projects?.length}>
          <div style={twoColumnStyle}>
            {(resumeData.projects || []).map(project => (
              <div key={project.id} style={projectItemStyle}>
                <div style={projectTitleStyle}>
                  {project.name}
                  {project.link && (
                    <span style={{ fontWeight: 400, fontSize: '9pt', marginLeft: '8px', color: lightText }}>
                      ({project.link})
                    </span>
                  )}
                </div>
                {project.technologies && (
                  <div style={techStyle}>{project.technologies}</div>
                )}
                {project.description && (
                  <div style={{ fontSize: '10pt', color: darkText, marginTop: '4px', lineHeight: 1.5 }}>
                    {project.description.split('\n')[0]}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Section>

        {/* === TWO COLUMN: CERTIFICATIONS & LANGUAGES === */}
        <div style={twoColumnStyle}>
          {/* Certifications */}
          <Section title="Certifications" hide={!resumeData.certifications?.length}>
            {(resumeData.certifications || []).map((cert, idx) => (
              <div key={idx} style={certItemStyle}>
                <div style={{ fontWeight: 600, fontSize: '10.5pt', color: primaryColor }}>
                  {cert.name}
                </div>
                {cert.organization && (
                  <div style={{ fontSize: '9.5pt', color: lightText, fontStyle: 'italic' }}>
                    {cert.organization} {cert.year && `· ${cert.year}`}
                  </div>
                )}
              </div>
            ))}
          </Section>

          {/* Languages */}
          <Section title="Languages" hide={!resumeData.languages?.length}>
            <div style={{ textAlign: 'center' }}>
              {(resumeData.languages || []).map((lang, idx) => (
                <span key={idx} style={{ ...skillTagStyle, margin: '4px' }}>
                  {lang.name}
                  {lang.proficiency && ` — ${lang.proficiency}`}
                </span>
              ))}
            </div>
          </Section>
        </div>
      </div>
    );
  }
);

export default TemplateElegant;
