import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateProfessionalSidebar = forwardRef<HTMLDivElement, TemplateProps>(
  function TemplateProfessionalSidebar({ resumeData }, ref) {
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
    const sidebarBg = '#1a2a3a'; // Dark navy blue
    const sidebarText = '#ffffff';
    const sidebarAccent = '#4fd1c5'; // Teal accent for icons/highlights
    const mainBg = '#ffffff';
    const mainText = '#2d3748';
    const headingColor = '#1a2a3a';
    const accentBorder = '#4fd1c5';

    // === Layout Styles ===
    const pageStyle: React.CSSProperties = {
      width: '8.5in',
      minHeight: '11in',
      maxHeight: '11in',
      display: 'flex',
      background: mainBg,
      fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif',
      fontSize: '10.5pt',
      color: mainText,
      lineHeight: 1.5,
      boxSizing: 'border-box',
      printColorAdjust: 'exact',
      WebkitPrintColorAdjust: 'exact',
      overflow: 'hidden',
      position: 'relative'
    };

    const sidebarStyle: React.CSSProperties = {
      width: '32%',
      background: sidebarBg,
      color: sidebarText,
      padding: '0.5in 0.35in',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '18px'
    };

    const mainContentStyle: React.CSSProperties = {
      width: '68%',
      padding: '0.5in 0.5in 0.5in 0.45in',
      boxSizing: 'border-box'
    };

    // === Sidebar Section Styles ===
    const sidebarSectionTitle: React.CSSProperties = {
      fontSize: '11pt',
      fontWeight: 700,
      color: sidebarAccent,
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      marginBottom: '10px',
      paddingBottom: '4px',
      borderBottom: `1.5px solid ${sidebarAccent}`
    };

    const contactItemStyle: React.CSSProperties = {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px',
      marginBottom: '8px',
      fontSize: '9.5pt',
      lineHeight: 1.4
    };

    const iconStyle: React.CSSProperties = {
      color: sidebarAccent,
      fontSize: '11pt',
      minWidth: '16px',
      textAlign: 'center'
    };

    const skillItemStyle: React.CSSProperties = {
      marginBottom: '5px',
      fontSize: '9.5pt',
      paddingLeft: '12px',
      position: 'relative' as const
    };

    const skillBullet: React.CSSProperties = {
      position: 'absolute' as const,
      left: 0,
      top: '2px',
      color: sidebarAccent,
      fontSize: '8pt'
    };

    // === Main Content Styles ===
    const nameStyle: React.CSSProperties = {
      fontSize: '26pt',
      fontWeight: 700,
      color: headingColor,
      margin: '0 0 2px 0',
      letterSpacing: '0.5px',
      lineHeight: 1.1
    };

    const professionStyle: React.CSSProperties = {
      fontSize: '13pt',
      color: '#4a5568',
      fontWeight: 500,
      marginBottom: '16px',
      paddingBottom: '12px',
      borderBottom: `2px solid ${accentBorder}`
    };

    const sectionTitleStyle: React.CSSProperties = {
      fontSize: '12pt',
      fontWeight: 700,
      color: headingColor,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginTop: '18px',
      marginBottom: '10px',
      paddingBottom: '4px',
      borderBottom: `2px solid ${accentBorder}`
    };

    const summaryStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      lineHeight: 1.6,
      textAlign: 'justify' as const,
      color: '#4a5568',
      marginBottom: '4px'
    };

    const experienceItemStyle: React.CSSProperties = {
      marginBottom: '14px',
      pageBreakInside: 'avoid'
    };

    const jobTitleStyle: React.CSSProperties = {
      fontSize: '11pt',
      fontWeight: 700,
      color: headingColor,
      marginBottom: '1px'
    };

    const companyDateStyle: React.CSSProperties = {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '4px'
    };

    const companyStyle: React.CSSProperties = {
      fontSize: '10pt',
      fontStyle: 'italic',
      color: '#4a5568'
    };

    const dateStyle: React.CSSProperties = {
      fontSize: '9.5pt',
      color: '#718096'
    };

    const bulletListStyle: React.CSSProperties = {
      listStyleType: 'disc',
      paddingLeft: '18px',
      margin: '4px 0 0 0',
      lineHeight: 1.45
    };

    const educationItemStyle: React.CSSProperties = {
      marginBottom: '10px',
      pageBreakInside: 'avoid',
      breakInside: 'avoid'
    };

    const degreeStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      fontWeight: 600,
      color: headingColor
    };

    const institutionStyle: React.CSSProperties = {
      fontSize: '10pt',
      fontStyle: 'italic',
      color: '#4a5568'
    };

    const projectTitleStyle: React.CSSProperties = {
      fontSize: '10.5pt',
      fontWeight: 600,
      color: headingColor,
      marginBottom: '2px'
    };

    const techStyle: React.CSSProperties = {
      fontSize: '9pt',
      color: '#718096',
      marginBottom: '3px'
    };

    const certItemStyle: React.CSSProperties = {
      marginBottom: '6px',
      fontSize: '9.5pt',
      lineHeight: 1.4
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

    // Split skills for sidebar display (show first 12-15 skills)
    const displaySkills = allSkills.slice(0, 15);

    // === Section Component ===
    const Section: React.FC<{
      title: string;
      hide?: boolean;
      children?: React.ReactNode;
    }> = ({ title, hide, children }) =>
      hide ? null : (
        <section>
          <h2 style={sectionTitleStyle}>{title}</h2>
          {children}
        </section>
      );

    // === Sidebar Section Component ===
    const SidebarSection: React.FC<{
      title: string;
      hide?: boolean;
      children?: React.ReactNode;
    }> = ({ title, hide, children }) =>
      hide ? null : (
        <div>
          <h3 style={sidebarSectionTitle}>{title}</h3>
          {children}
        </div>
      );

    return (
      <div ref={ref} className="resume-page" style={pageStyle}>
        <style>{`
          @media print {
            .resume-page {
              width: 8.5in !important;
              height: 11in !important;
              max-height: 11in !important;
              overflow: hidden !important;
              page-break-after: always;
            }
            section { page-break-inside: avoid !important; }
          }
          @page { size: letter; margin: 0; }
        `}</style>
        {/* === LEFT SIDEBAR === */}
        <div style={sidebarStyle}>
          {/* Profile Photo Placeholder */}
          {personal.profileImage && (
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <img
                src={personal.profileImage}
                alt="Profile"
                style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: `3px solid ${sidebarAccent}`
                }}
              />
            </div>
          )}

          {/* Contact Section */}
          <SidebarSection title="Contact">
            {personal.phone && (
              <div style={contactItemStyle}>
                <span style={iconStyle}>📞</span>
                <span>{personal.phone}</span>
              </div>
            )}
            {personal.email && (
              <div style={contactItemStyle}>
                <span style={iconStyle}>✉</span>
                <span style={{ wordBreak: 'break-all' }}>{personal.email}</span>
              </div>
            )}
            {personal.address && (
              <div style={contactItemStyle}>
                <span style={iconStyle}>📍</span>
                <span>{personal.address}</span>
              </div>
            )}
            {personal.linkedIn && (
              <div style={contactItemStyle}>
                <span style={iconStyle}>🔗</span>
                <span style={{ wordBreak: 'break-all' }}>
                  {personal.linkedIn.replace(/^https?:\/\/(www\.)?/, '')}
                </span>
              </div>
            )}
            {personal.github && (
              <div style={contactItemStyle}>
                <span style={iconStyle}>💻</span>
                <span style={{ wordBreak: 'break-all' }}>
                  {personal.github.replace(/^https?:\/\/(www\.)?/, '')}
                </span>
              </div>
            )}
          </SidebarSection>

          {/* Skills Section */}
          <SidebarSection title="Skills" hide={!displaySkills.length}>
            {displaySkills.map((skill, idx) => (
              <div key={idx} style={skillItemStyle}>
                <span style={skillBullet}>▸</span>
                {skill}
              </div>
            ))}
          </SidebarSection>

          {/* Certifications Section */}
          <SidebarSection
            title="Certifications"
            hide={!resumeData.certifications?.length}
          >
            {(resumeData.certifications || []).map((cert, idx) => (
              <div key={idx} style={certItemStyle}>
                <div style={{ fontWeight: 600 }}>{cert.name}</div>
                {cert.organization && (
                  <div style={{ fontSize: '8.5pt', opacity: 0.85 }}>
                    {cert.organization}
                  </div>
                )}
                {cert.year && (
                  <div style={{ fontSize: '8.5pt', opacity: 0.7 }}>
                    {cert.year}
                  </div>
                )}
              </div>
            ))}
          </SidebarSection>

          {/* Languages Section */}
          <SidebarSection
            title="Languages"
            hide={!resumeData.languages?.length}
          >
            {(resumeData.languages || []).map((lang, idx) => (
              <div key={idx} style={skillItemStyle}>
                <span style={skillBullet}>▸</span>
                {lang.name}
                {lang.proficiency && (
                  <span style={{ opacity: 0.7 }}> - {lang.proficiency}</span>
                )}
              </div>
            ))}
          </SidebarSection>
        </div>

        {/* === RIGHT MAIN CONTENT === */}
        <div style={mainContentStyle}>
          {/* Header */}
          <header style={{ marginBottom: '8px' }}>
            <h1 style={nameStyle}>{personal.fullName || 'Your Name'}</h1>
            {personal.profession && (
              <div style={professionStyle}>{personal.profession}</div>
            )}
          </header>

          {/* Summary */}
          <Section title="Professional Summary" hide={!resumeData.summary}>
            <p style={summaryStyle}>{resumeData.summary}</p>
          </Section>

          {/* Experience */}
          <Section
            title="Work Experience"
            hide={!resumeData.experience?.length}
          >
            {(resumeData.experience || []).map(exp => {
              const range = [
                formatDate(exp.startDate),
                exp.current ? 'Present' : formatDate(exp.endDate)
              ]
                .filter(Boolean)
                .join(' – ');

              return (
                <div key={exp.id} style={experienceItemStyle}>
                  <div style={jobTitleStyle}>{exp.position}</div>
                  <div style={companyDateStyle}>
                    <span style={companyStyle}>
                      {exp.company}
                      {exp.location && `, ${exp.location}`}
                    </span>
                    <span style={dateStyle}>{range}</span>
                  </div>
                  {exp.description && renderBullets(exp.description, bulletListStyle)}
                </div>
              );
            })}
          </Section>

          {/* Education */}
          <Section title="Education" hide={!resumeData.education?.length}>
            {(resumeData.education || []).map(edu => {
              const range = [formatDate(edu.startDate), formatDate(edu.endDate)]
                .filter(Boolean)
                .join(' – ');

              return (
                <div key={edu.id} style={educationItemStyle}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline'
                    }}
                  >
                    <span style={degreeStyle}>
                      {edu.degree}
                      {edu.field && ` in ${edu.field}`}
                    </span>
                    <span style={dateStyle}>{range}</span>
                  </div>
                  <div style={institutionStyle}>{edu.institution}</div>
                  {edu.gpa && (
                    <div style={{ fontSize: '9pt', color: '#718096' }}>
                      GPA: {edu.gpa}
                    </div>
                  )}
                </div>
              );
            })}
          </Section>

          {/* Projects */}
          <Section title="Projects" hide={!resumeData.projects?.length}>
            {(resumeData.projects || []).map(project => (
              <div
                key={project.id}
                style={{ marginBottom: '12px', pageBreakInside: 'avoid' }}
              >
                <div style={projectTitleStyle}>
                  {project.name}
                  {project.link && (
                    <span
                      style={{
                        fontWeight: 400,
                        fontSize: '9pt',
                        marginLeft: '8px',
                        color: '#4fd1c5'
                      }}
                    >
                      ({project.link})
                    </span>
                  )}
                </div>
                {project.technologies && (
                  <div style={techStyle}>
                    <strong>Technologies:</strong> {project.technologies}
                  </div>
                )}
                {project.description && renderBullets(project.description, bulletListStyle)}
              </div>
            ))}
          </Section>
        </div>
      </div>
    );
  }
);

export default TemplateProfessionalSidebar;
