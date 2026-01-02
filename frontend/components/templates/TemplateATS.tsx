import React, { forwardRef } from 'react';
import { ResumeTemplateProps } from '../ResumeTemplate';
import {
  pageStyle,
  headerNameStyle,
  headerRoleStyle,
  headerMetaStyle,
  sectionTitleStyle,
  bulletListStyle,
  bulletItemStyle,
  renderBullets
} from './atsStyleHelpers';

/* --- START ATS OPTIMIZATION PROMPTS ---
 GLOBAL FORMATTING INSTRUCTIONS:
 - Use simple single-column layout; no tables/text boxes/headers/footers that hinder ATS parsing.
 - Use standard fonts (Arial, Calibri, Times New Roman). Must convert cleanly to plain text.
 KEYWORD INJECTION (EXAMPLE PLACEHOLDERS – replace with real job keywords):
   Python, AWS, Docker, Kubernetes, CI/CD, Microservices, RESTful API design, Agile Scrum, 5+ years experience, full-stack development.
 SUMMARY / PROFILE:
 - 3–4 lines. Naturally integrate 3–5 high‑priority keywords. Quantify experience (e.g., "5+ years").
 EXPERIENCE BULLETS:
 - Format: Action Verb + What + Keywords/Tech + Quantified Result.
 - Example: "Implemented a CI/CD pipeline using Docker and Kubernetes reducing deployment failures 40%."
 SKILLS:
 - Present as clean list (comma or bullets). Include acronym + expanded form at least once (e.g., "SQL (Structured Query Language)").
 - Group logically: Languages | Frameworks/Libraries | Cloud/DevOps | Tools.
 NOTE:
 - Do not rename existing functions or variables; styling/content only.
--- END ATS OPTIMIZATION PROMPTS --- */

// Removed generic angle brackets to bypass Babel parse issue.
// All function/variable names retained.
const TemplateATS = forwardRef(function TemplateATS(
  { resumeData, onDownload }: ResumeTemplateProps,
  ref: React.Ref<HTMLDivElement>
) {
  const formatDate = (input: string | undefined | null): string => {
    if (!input) return '';
    const raw = input.toString().trim();
    if (!raw) return '';
    if (/^present$/i.test(raw)) return 'Present';

    // YYYY
    if (/^\d{4}$/.test(raw)) return raw;

    // MM/YYYY or M/YYYY
    let m = raw.match(/^(\d{1,2})[\/\-](\d{4})$/);
    if (m) {
      const month = parseInt(m[1], 10);
      const year = m[2];
      if (month >= 1 && month <= 12) {
        return new Date(Number(year), month - 1, 1)
          .toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      }
    }

    // YYYY-MM or YYYY-MM-DD
    m = raw.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (m) {
      const year = Number(m[1]);
      const month = Number(m[2]);
      if (month >= 1 && month <= 12) {
        return new Date(year, month - 1, 1)
          .toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      }
    }

    // MMM YYYY (Jan 2023 / September 2022)
    m = raw.match(/^([A-Za-z]{3,9})\s+(\d{4})$/);
    if (m) {
      try {
        const test = new Date(`${m[1]} 1, ${m[2]}`);
        if (!isNaN(test.getTime())) {
          return test.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        }
      } catch {/* ignore */}
    }

    // Final attempt: Date.parse if ISO-like
    const parsed = Date.parse(raw);
    if (!isNaN(parsed)) {
      return new Date(parsed)
        .toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }

    // Fallback: return raw (better than "Invalid Date")
    return raw;
  };

  const Section: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) => {
    if (hide) return null;
    return (
      <section
        style={{
          marginBottom: '11px',          // tighter overall
          pageBreakInside: 'avoid'
        }}
      >
        <h2 style={sectionTitleStyle}>
          <span style={{ fontWeight: 700 }}>{title}</span>
        </h2>
        <div style={{ marginTop: '2px' }}>{children}</div>
      </section>
    );
  };

  // ---- Add this just before the return (still inside TemplateATS function) ----
  const mergedSkills = Array.from(new Set([
    ...(resumeData.skills || []).map(s => s.name || s),
    ...(resumeData.softSkills || [])
  ].map(s => (typeof s === 'string' ? s : '')).map(s => s.trim()).filter(Boolean)));

  // Rebuild columns from mergedSkills objects:
  const skillsPerColumn = 5;
  const skillColumns: string[][] = [];
  for (let i = 0; i < mergedSkills.length; i += skillsPerColumn) {
    skillColumns.push(mergedSkills.slice(i, i + skillsPerColumn));
  }

  const buildBulletLines = (text: string): string[] => {
    if (!text) return [];
    // If user already provided explicit line breaks, respect them.
    if (text.includes('\n')) {
      return text
        .split('\n')
        .map(l => l.trim())
        .filter(Boolean);
    }
    // Otherwise split into sentences (basic). Handles periods, exclamation, question marks.
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    // If splitting produced only one segment, just return raw (no unexpected behavior)
    if (sentences.length <= 1) return sentences;

    // Strip trailing terminal punctuation for cleaner bullets (optional)
    return sentences.map(s => s.replace(/[.!?]+$/, ''));
  };

  return (
    <div ref={ref} className="template-ats resume-page" style={{ ...pageStyle }}>
      {/* Print styles for proper page breaks */}
      <style>{`
        @media print {
          .resume-page, .template-ats {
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
      <header style={{ marginBottom: '14px', textAlign: 'center' }}>
        <h1 style={headerNameStyle}>{resumeData.personalInfo?.fullName}</h1>
        {resumeData.personalInfo?.profession && (
          <div style={headerRoleStyle}>{resumeData.personalInfo.profession}</div>
        )}
        <div style={headerMetaStyle}>
          {[resumeData.personalInfo?.email, resumeData.personalInfo?.phone, resumeData.personalInfo?.linkedIn, resumeData.personalInfo?.github]
            .filter(Boolean)
            .join(' | ')}
        </div>
      </header>

      <Section title="Summary" hide={!resumeData.summary}>
        {resumeData.summary && <p style={{ margin: 0 }}>{resumeData.summary}</p>}
      </Section>

      <Section title="Skills" hide={!mergedSkills.length}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
          {skillColumns.map((col, idx) => (
            <ul key={idx} style={{ ...bulletListStyle, minWidth: '150px' }}>
              {col.map((skill, i) => (
                <li key={i} style={bulletItemStyle}>{skill}</li>
              ))}
            </ul>
          ))}
        </div>
      </Section>

      <Section title="Experience" hide={!resumeData.experience.length}>
        {resumeData.experience.map(exp => {
          const range = [formatDate(exp.startDate), exp.current ? 'Present' : formatDate(exp.endDate)]
            .filter(Boolean)
            .join(' – ');
          return (
            <div
              key={exp.id}
              style={{
                marginBottom: '8px',           // tighter
                paddingBottom: '2px',
                borderBottom: '0.5px solid #E5E5E5', // subtle divider between roles
                pageBreakInside: 'avoid',
                breakInside: 'avoid'
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  columnGap: '12px',
                  alignItems: 'baseline'
                }}
              >
                <div style={{ fontWeight: 700 }}>{exp.position}</div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap' }}>{range}</div>
              </div>
              <div
                style={{
                  fontStyle: 'italic',
                  fontSize: '10pt',
                  marginBottom: '2px',
                  color: '#222'
                }}
              >
                {[exp.company].filter(Boolean).join(', ')}
              </div>
              {exp.description && (
                <ul
                  style={{
                    marginTop: '3px',
                    paddingLeft: '16px',
                    listStyle: 'disc',
                    fontSize: '10pt'
                  }}
                >
                  {buildBulletLines(exp.description).map((line, idx) => (
                    <li key={idx} style={{ marginBottom: '2px' }}>
                      {line.replace(/^[•\-–]\s*/, '')}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </Section>

      <Section title="Education" hide={!resumeData.education.length}>
        {resumeData.education.map(edu => {
          const eduRange = [formatDate(edu.startDate), formatDate(edu.endDate)]
            .filter(Boolean)
            .join(' – ');
          return (
            <div
              key={edu.id}
              style={{
                marginBottom: '7px',
                paddingBottom: '2px',
                borderBottom: '0.5px solid #EFEFEF',
                pageBreakInside: 'avoid',
                breakInside: 'avoid'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div style={{ fontWeight: 700 }}>
                  {edu.degree}
                  {edu.field && <span style={{ fontWeight: 400 }}> in {edu.field}</span>}
                </div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap' }}>{eduRange}</div>
              </div>
              <div style={{ fontStyle: 'italic', fontSize: '10pt' }}>{edu.institution}</div>
              {edu.gpa && <div style={{ fontSize: '9pt', marginTop: '2px' }}>GPA: {edu.gpa}</div>}
            </div>
          );
        })}
      </Section>

      <Section title="Projects" hide={!resumeData.projects.length}>
        {resumeData.projects.map(project => (
          <div key={project.id} style={{ marginBottom: '8px', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
            <div style={{ fontWeight: 700 }}>{project.name}</div>
            {project.technologies && (
              <div style={{ fontSize: '9.5pt', marginTop: '1px' }}>
                <span style={{ fontWeight: 600 }}>Technologies: </span>
                {project.technologies}
              </div>
            )}
            {project.description && <div style={{ marginTop: '2px' }}>{project.description}</div>}
            {project.link && (
              <div
                style={{
                  fontSize: '9pt',
                  marginTop: '2px',
                  wordBreak: 'break-all'
                }}
              >
                {project.link}
              </div>
            )}
          </div>
        ))}
      </Section>

      <Section title="Certifications" hide={!resumeData.certifications.length}>
        <ul style={{ listStyle: 'disc', paddingLeft: '18px', margin: 0, lineHeight: '1.36' }}>
          {resumeData.certifications.map((cert, i) => (
            <li key={i} style={{ marginBottom: '2px' }}>
              <span style={{ fontWeight: 700 }}>{cert.name}</span>
              {cert.organization && <span> – {cert.organization}</span>}
              {cert.year && <span> ({cert.year})</span>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Languages" hide={!resumeData.languages?.length}>
        <ul style={{ listStyle: 'disc', paddingLeft: '18px', margin: 0, lineHeight: '1.36' }}>
          {resumeData.languages?.map((lang, i) => (
            <li key={i} style={{ marginBottom: '2px' }}>
              {lang.name}
              {(lang as any).proficiency && <span> – {(lang as any).proficiency}</span>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Interests" hide={!resumeData.hobbies?.trim()}>
        <p style={{ margin: 0 }}>{resumeData.hobbies}</p>
      </Section>

      <style>{`
        @media print {
          .template-ats * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .template-ats section { page-break-inside: avoid; }
          .template-ats h1,
          .template-ats h2 { page-break-after: avoid; }
        }
      `}</style>
      <style>{`
        .template-ats section:last-of-type { margin-bottom: 0 !important; }
      `}</style>
      <style>{`
        .template-ats h2 {
          font-weight: 700;
        }
        .template-ats h2 span {
          background: #fff;
        }
        @media print {
          .template-ats h2 {
            border-bottom: 0.75px solid #222 !important;
          }
          .template-ats section { page-break-inside: avoid; }
        }
      `}</style>
    </div>
  );
});

TemplateATS.displayName = 'TemplateATS';
export default TemplateATS;
