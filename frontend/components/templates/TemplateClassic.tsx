import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { buildCategorizedSentence } from '../../utils/skillTaxonomy';
import { renderBullets } from './atsStyleHelpers';

interface TemplateProps {
resumeData: ResumeData;
}

const TemplateClassic = forwardRef(function TemplateClassic(
  { resumeData }: TemplateProps,
  ref: React.Ref<HTMLDivElement>
) {
// === Helpers (unchanged) ===
const formatDate = (input: string | undefined | null): string => {
if (!input) return '';
const raw = String(input).trim();
if (!raw) return '';
if (/^present$/i.test(raw)) return 'Present';
if (/^\d{4}$/.test(raw)) return raw;
let m = raw.match(/^(\d{1,2})[/-](\d{4})$/);
if (m) {
const mm = +m[1] - 1;
const yy = +m[2];
return new Date(yy, mm, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
m = raw.match(/^(\d{4})-(\d{2})/);
if (m) {
const yy = +m[1];
const mm = +m[2] - 1;
return new Date(yy, mm, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
const p = Date.parse(raw);
if (!isNaN(p)) {
return new Date(p).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
return raw;
};

const splitBullets = (text?: string) => {
if (!text) return [];
if (text.includes('\n')) {
return text.split('\n').map(l => l.trim()).filter(Boolean);
}
const parts = text
.split(/(?<=[.!?])\s+/)
.map(p => p.trim())
.filter(Boolean);
return parts.length > 1 ? parts.map(p => p.replace(/[.!?]+$/, '')) : parts;
};

const allSkills = [
...(resumeData.skills || []).map(s => typeof s === 'string' ? s : s?.name || ''),
...(resumeData.softSkills || [])
].map(s => s.trim()).filter(Boolean);

const personal = resumeData.personalInfo || ({} as any);

// === Accent color ===
const accent = '#1e40af';   // deep blue
const accentLight = '#dbeafe';
const textPrimary = '#111827';
const textSecondary = '#374151';
const textMuted = '#6b7280';
const divider = '#d1d5db';

// === Page Style ===
const pageStyle: React.CSSProperties = {
width: '8.5in',
minHeight: '11in',
background: '#ffffff',
padding: '0.55in 0.65in',
fontFamily: '"Charter", "Georgia", "Cambria", "Times New Roman", serif',
color: textPrimary,
fontSize: '10.2pt',
lineHeight: 1.5,
boxSizing: 'border-box',
printColorAdjust: 'exact',
WebkitPrintColorAdjust: 'exact',
overflow: 'visible',
position: 'relative',
};

// === Header ===
const headerStyle: React.CSSProperties = {
textAlign: 'center',
marginBottom: '16px',
paddingBottom: '12px',
borderBottom: `2px solid ${accent}`,
};

const nameStyle: React.CSSProperties = {
fontSize: '20pt',
fontWeight: 700,
color: textPrimary,
margin: 0,
letterSpacing: '0.3px',
lineHeight: 1.2,
};

const roleStyle: React.CSSProperties = {
fontSize: '10.5pt',
color: accent,
marginTop: '2px',
fontWeight: 500,
letterSpacing: '0.6px',
textTransform: 'uppercase' as const,
};

const metaRowStyle: React.CSSProperties = {
fontSize: '9pt',
color: textSecondary,
marginTop: '6px',
display: 'flex',
flexWrap: 'wrap',
justifyContent: 'center',
alignItems: 'center',
gap: '0',
lineHeight: 1.4,
};

const metaSep: React.CSSProperties = {
margin: '0 6px',
color: divider,
fontSize: '8pt',
};

// === Section Title ===
const sectionTitleStyle: React.CSSProperties = {
fontSize: '10.5pt',
fontWeight: 700,
color: accent,
textTransform: 'uppercase' as const,
letterSpacing: '1.2px',
margin: '16px 0 7px 0',
paddingBottom: '3px',
borderBottom: `1px solid ${divider}`,
};

// === Paragraphs ===
const paragraphStyle: React.CSSProperties = {
margin: '4px 0 8px 0',
fontSize: '10.2pt',
color: textSecondary,
lineHeight: 1.55,
textAlign: 'justify' as const,
};

// === Bullets ===
const bulletListStyle: React.CSSProperties = {
paddingLeft: '16px',
marginTop: '3px',
marginBottom: '0',
lineHeight: 1.5,
listStyleType: 'disc',
};

// === Experience ===
const experienceItem: React.CSSProperties = {
marginBottom: '12px',
pageBreakInside: 'avoid',
breakInside: 'avoid' as const,
};

const jobTitle: React.CSSProperties = {
fontWeight: 700,
fontSize: '10.8pt',
color: textPrimary,
};

const companyText: React.CSSProperties = {
fontSize: '10pt',
color: textSecondary,
fontStyle: 'italic',
};

const dateText: React.CSSProperties = {
fontSize: '9pt',
color: textMuted,
whiteSpace: 'nowrap',
fontStyle: 'italic',
};

const educationItem: React.CSSProperties = {
marginBottom: '10px',
pageBreakInside: 'avoid',
breakInside: 'avoid' as const,
};

const degreeText: React.CSSProperties = {
fontWeight: 700,
fontSize: '10.5pt',
color: textPrimary,
};

const institutionText: React.CSSProperties = {
fontSize: '10pt',
color: textSecondary,
fontStyle: 'italic',
};

const sectionContainer: React.CSSProperties = {
marginBottom: '2px',
pageBreakInside: 'avoid',
breakInside: 'avoid' as const,
};

const Section: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
title,
hide,
children
}) => {
if (hide) return null;
return ( <section style={sectionContainer}> <h2 style={sectionTitleStyle}>{title}</h2>
{children} </section>
);
};

const contactItems = [personal.email, personal.phone, personal.address].filter(Boolean);

// Build profile links with proper labels and URLs
const linkStyle: React.CSSProperties = { color: accent, textDecoration: 'none' };
const profileLinks: { label: string; url: string }[] = [];
if (personal.linkedIn) {
  const liUrl = personal.linkedIn.startsWith('http') ? personal.linkedIn : `https://linkedin.com/in/${personal.linkedIn}`;
  profileLinks.push({ label: 'LinkedIn', url: liUrl });
}
if (personal.github) {
  const ghUrl = personal.github.startsWith('http') ? personal.github : `https://github.com/${personal.github}`;
  profileLinks.push({ label: 'GitHub', url: ghUrl });
}

return ( <div ref={ref} className="resume-page" style={pageStyle}> <style>{`         @media print {
          .resume-page {
            width: 8.5in !important;
            min-height: 11in !important;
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
  {/* Header */}
  <header style={headerStyle}>
    <h1 style={nameStyle}>{personal.fullName}</h1>
    {personal.profession && <div style={roleStyle}>{personal.profession}</div>}
    {contactItems.length > 0 && (
      <div style={metaRowStyle}>
        {contactItems.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={metaSep}>&#x2022;</span>}
            {item === personal.email ? (
              <a href={`mailto:${item}`} style={linkStyle}>{item}</a>
            ) : (
              <span>{item}</span>
            )}
          </React.Fragment>
        ))}
      </div>
    )}
    {profileLinks.length > 0 && (
      <div style={{ ...metaRowStyle, marginTop: '2px', fontSize: '8.5pt' }}>
        {profileLinks.map((link, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={metaSep}>&#x2022;</span>}
            <a href={link.url} style={linkStyle} target="_blank" rel="noopener noreferrer">{link.label}</a>
          </React.Fragment>
        ))}
      </div>
    )}
  </header>

  {/* Summary */}
  <Section title="Professional Summary" hide={!resumeData.summary}>
    <p style={paragraphStyle}>{resumeData.summary}</p>
  </Section>

  {/* Skills */}
  <Section title="Core Competencies" hide={!allSkills.length}>
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '5px 6px',
      marginTop: '4px',
    }}>
      {allSkills.map((skill, i) => (
        <span key={i} style={{
          fontSize: '9pt',
          padding: '2px 10px',
          background: accentLight,
          color: accent,
          borderRadius: '3px',
          fontWeight: 500,
          lineHeight: 1.6,
          border: `0.5px solid ${accent}22`,
        }}>
          {skill}
        </span>
      ))}
    </div>
  </Section>

  {/* Experience */}
  <Section title="Professional Experience" hide={!(resumeData.experience && resumeData.experience.length)}>
    {(resumeData.experience || []).map((exp, idx) => {
      const range = [
        formatDate(exp.startDate),
        exp.current ? 'Present' : formatDate(exp.endDate)
      ].filter(Boolean).join(' – ');
      const location = exp.location || '';
      return (
        <div key={exp.id} style={{
          ...experienceItem,
          ...(idx > 0 ? { borderTop: `1px dashed ${divider}`, paddingTop: '10px' } : {}),
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <span style={jobTitle}>{exp.position}</span>
            </div>
            <div style={dateText}>{range}</div>
          </div>
          <div style={companyText}>{exp.company}{location && ` · ${location}`}</div>
          {!!exp.description && renderBullets(exp.description)}
        </div>
      );
    })}
  </Section>

  {/* Education */}
  <Section title="Education" hide={!(resumeData.education && resumeData.education.length)}>
    {(resumeData.education || []).map(edu => {
      const range = [formatDate(edu.startDate), formatDate(edu.endDate)].filter(Boolean).join(' – ');
      return (
        <div key={edu.id} style={educationItem}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div style={degreeText}>
              {edu.degree}
              {edu.field && <span style={{ fontWeight: 400, fontStyle: 'italic' }}> in {edu.field}</span>}
            </div>
            <div style={dateText}>{range}</div>
          </div>
          <div style={institutionText}>{edu.institution}</div>
          {edu.gpa && <div style={{ fontSize: '9pt', color: textMuted, marginTop: '1px' }}>GPA: {edu.gpa}</div>}
        </div>
      );
    })}
  </Section>

  {/* Projects */}
  <Section title="Projects" hide={!(resumeData.projects && resumeData.projects.length)}>
    {(resumeData.projects || []).map((pr, idx) => {
      const bullets = splitBullets(pr.description);
      return (
        <div key={pr.id} style={{
          marginBottom: '10px',
          pageBreakInside: 'avoid',
          breakInside: 'avoid' as const,
          ...(idx > 0 ? { borderTop: `1px dashed ${divider}`, paddingTop: '8px' } : {}),
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div style={{ fontWeight: 700, fontSize: '10.5pt', color: textPrimary }}>{pr.name}</div>
          </div>
          {pr.technologies && (
            <div style={{ fontSize: '9.2pt', color: textMuted, marginTop: '1px' }}>
              <span style={{ fontWeight: 600, color: textSecondary }}>Tech:</span> {pr.technologies}
            </div>
          )}
          {!!bullets.length && (
            <ul style={bulletListStyle}>
              {bullets.map((b, i) => (
                <li key={i} style={{ fontSize: '10pt', color: textSecondary }}>{b.replace(/^[•\-–]\s*/, '')}</li>
              ))}
            </ul>
          )}
          {pr.link && (
            <div style={{ fontSize: '9pt', marginTop: '2px' }}>
              <a href={pr.link.startsWith('http') ? pr.link : `https://${pr.link}`} style={linkStyle} target="_blank" rel="noopener noreferrer">
                View Project
              </a>
            </div>
          )}
        </div>
      );
    })}
  </Section>

  {/* Certifications */}
  <Section title="Certifications" hide={!(resumeData.certifications && resumeData.certifications.length)}>
    <ul style={bulletListStyle}>
      {(resumeData.certifications || []).map((c, i) => (
        <li key={i} style={{ fontSize: '10pt', color: textSecondary, marginBottom: '2px' }}>
          <strong style={{ color: textPrimary }}>{c.name}</strong>
          {c.organization && <span> – {c.organization}</span>}
          {c.year && <span style={{ color: textMuted }}> ({c.year})</span>}
        </li>
      ))}
    </ul>
  </Section>

  {/* Languages */}
  <Section title="Languages" hide={!(resumeData.languages && resumeData.languages.length)}>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
      {(resumeData.languages || []).map((l, i) => (
        <span key={i} style={{
          fontSize: '9.2pt',
          padding: '2px 10px',
          border: `1px solid ${divider}`,
          borderRadius: '3px',
          color: textSecondary,
        }}>
          <strong>{l.name}</strong>
          {l.proficiency && <span style={{ color: textMuted, fontWeight: 400 }}> · {l.proficiency}</span>}
        </span>
      ))}
    </div>
  </Section>
</div>

);
});

TemplateClassic.displayName = 'TemplateClassic';
export default TemplateClassic;
