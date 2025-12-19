import React, { forwardRef } from 'react';
import { ResumeData } from '../../types/resume';
import { buildSkillChips } from '../../utils/skillTaxonomy';
import {
  pageStyle,
  headerNameStyle,
  headerRoleStyle,
  headerMetaStyle,
  sectionTitleStyle,
  paragraphStyle,
  renderBullets,
  bulletListStyle,
  bulletItemStyle
} from './atsStyleHelpers';

interface TemplateProps {
  resumeData: ResumeData;
}

const TemplateDefault = forwardRef<HTMLDivElement, TemplateProps>(function TemplateDefault(
  { resumeData },
  ref
) {
  const format = (s?: string) =>
    s
      ? /^present$/i.test(s)
        ? 'Present'
        : new Date(s).toString() === 'Invalid Date'
        ? s
        : new Date(s).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : '';

  const bullets = (t?: string) => {
    if (!t) return [];
    if (t.includes('\n')) return t.split('\n').map(x => x.trim()).filter(Boolean);
    const pts = t.split(/(?<=[.!?])\s+/).map(p => p.trim()).filter(Boolean);
    return pts.length > 1 ? pts.map(p => p.replace(/[.!?]+$/, '')) : pts;
  };

  const section: React.CSSProperties = { marginBottom: '12px', pageBreakInside: 'avoid' };
  const h2: React.CSSProperties = {
    fontSize: '10.9pt',
    fontWeight: 700,
    margin: '0 0 5px 0',
    paddingBottom: '2px',
    borderBottom: '1px solid #2A2A2A',
    letterSpacing: '.28px',
    textTransform: 'uppercase'
  };

  const Section: React.FC<{ title: string; hide?: boolean }> = ({ title, hide, children }) =>
    hide ? null : (
      <section style={{ marginBottom: '18px', pageBreakInside: 'avoid' }}>
        <h2 style={defaultSectionTitle}>{title}</h2>
        <div style={{ marginTop: '8px' }}>{children}</div>
      </section>
    );

  const skillSentence = () => {
    const list = (resumeData.skills || []).map(s => s.name).filter(Boolean);
    if (!list.length) return null;
    return <p style={{ margin: 0, lineHeight: '1.45', textAlign: 'justify' }}>{list.join(', ')}.</p>;
  };

  const mergedSkills = Array.from(
    new Set([
      ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
      ...(resumeData.softSkills || [])
    ].map(s => s.trim()).filter(Boolean))
  );

  const skillColumns = () => {
    const list = buildSkillChips(resumeData.skills || []);
    if (!list.length) return null;
    const perCol = Math.ceil(list.length / 3);
    const cols: string[][] = [];
    for (let i = 0; i < list.length; i += perCol) cols.push(list.slice(i, i + perCol));
    return (
      <div
        style={{
          display: 'flex',
          gap: '32px',
          alignItems: 'flex-start',
          flexWrap: 'wrap'
        }}
      >
        {cols.map((col, i) => (
          <ul
            key={i}
            style={{
              listStyle: 'disc',
              paddingLeft: '18px',
              margin: 0,
              fontSize: '9.7pt',
              lineHeight: 1.42,
              minWidth: '140px'
            }}
          >
            {col.map((c, j) => (
              <li key={j} style={{ marginBottom: '3px' }}>
                {c}
              </li>
            ))}
          </ul>
        ))}
      </div>
    );
  };

  const personal = resumeData.personalInfo || ({} as any);

  // DEFAULT TEMPLATE - Balanced Professional Design
  const defaultPageStyle: React.CSSProperties = {
    width: '7.0in',
    minHeight: '11in',
    background: '#FFFFFF',
    padding: '0.75in',
    fontFamily: 'Verdana, Arial, sans-serif',
    fontSize: '10.5pt',
    lineHeight: 1.4,
    color: '#2c2c2c',
    boxSizing: 'border-box',
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact'
  };

  const defaultHeaderName: React.CSSProperties = {
    margin: '0 0 8px 0',
    fontSize: '22pt',
    fontWeight: 'bold',
    letterSpacing: '0.5px',
    lineHeight: 1.1,
    color: '#1e3a8a',
    textAlign: 'center' as 'center',
    textTransform: 'none' as 'none',
    fontFamily: 'Verdana, Arial, sans-serif',
    borderBottom: '2pt solid #1e3a8a',
    paddingBottom: '6pt'
  };

  const defaultHeaderRole: React.CSSProperties = {
    margin: '8px 0 14px 0',
    fontWeight: '600',
    fontSize: '13pt',
    lineHeight: 1.2,
    color: '#1e40af',
    textAlign: 'center' as 'center',
    fontFamily: 'Verdana, Arial, sans-serif',
    fontStyle: 'normal' as 'normal'
  };

  const defaultHeaderMeta: React.CSSProperties = {
    fontSize: '10.5pt',
    margin: '0 0 22px 0',
    lineHeight: 1.3,
    color: '#4b5563',
    textAlign: 'center' as 'center',
    fontFamily: 'Verdana, Arial, sans-serif',
    borderBottom: '1pt solid #e5e7eb',
    paddingBottom: '8pt'
  };

  const defaultSectionTitle: React.CSSProperties = {
    fontSize: '12pt',
    fontWeight: 'bold',
    margin: '20px 0 10px 0',
    paddingBottom: '3pt',
    borderBottom: '1.5pt solid #1e3a8a',
    letterSpacing: '1px',
    lineHeight: 1.0,
    fontFamily: 'Verdana, Arial, sans-serif',
    color: '#1e3a8a',
    textTransform: 'uppercase' as 'uppercase'
  };

  const defaultParagraph: React.CSSProperties = {
    margin: '0 0 14px 0',
    textAlign: 'justify' as 'justify',
    lineHeight: 1.4,
    fontFamily: 'Verdana, Arial, sans-serif',
    fontSize: '10.5pt',
    color: '#2c2c2c'
  };

  const defaultSkillStyle: React.CSSProperties = {
    margin: '0 0 14px 0',
    lineHeight: 1.3,
    textAlign: 'left' as 'left',
    fontFamily: 'Verdana, Arial, sans-serif',
    fontSize: '10.5pt',
    fontWeight: '500',
    color: '#374151'
  };

  return (
  <div ref={ref} className="resume-page" style={defaultPageStyle}>
      <header style={{ marginBottom: '20px', textAlign: 'center' }}>
        <h1 style={defaultHeaderName}>{resumeData.personalInfo?.fullName}</h1>
        {resumeData.personalInfo?.profession && (
          <div style={defaultHeaderRole}>{resumeData.personalInfo.profession}</div>
        )}
        <div style={defaultHeaderMeta}>
          {[personal.email, personal.phone, personal.linkedIn, personal.github]
            .filter(Boolean)
            .join(' | ')}
        </div>
      </header>

      <Section title="Summary" hide={!resumeData.summary}>
        <p style={defaultParagraph}>{resumeData.summary}</p>
      </Section>

      <Section title="Skills" hide={!mergedSkills.length}>
        <p style={defaultSkillStyle}>{mergedSkills.join(' • ')}</p>
      </Section>

      {/* Removed misplaced skills chips from Experience section to keep ATS clarity */}

      <Section title="Experience" hide={!(resumeData.experience || []).length}>
        {(resumeData.experience || []).map(e => {
          const rg = [format(e.startDate), e.current ? 'Present' : format(e.endDate)]
            .filter(Boolean).join(' – ');
          const bl = bullets(e.description);
          return (
            <div key={e.id} style={{ marginBottom: '9px', paddingBottom: '3px', borderBottom: '0.5px solid #E1E1E1' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  columnGap: '12px',
                  alignItems: 'baseline'
                }}
              >
                <div style={{ fontWeight: 700 }}>{e.position}</div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap' }}>{rg}</div>
              </div>
              <div
                style={{
                  fontStyle: 'italic',
                  fontSize: '10pt',
                  marginBottom: bl.length ? '2px' : 0
                }}
              >
                {e.company}
              </div>
              {!!bl.length && (
                <ul style={{ listStyle: 'disc', paddingLeft: '18px', margin: '4px 0 0 0', lineHeight: '1.4' }}>
                  {bl.map((b, i) => (
                    <li key={i} style={{ marginBottom: '2px' }}>{b.replace(/^[•\-–]\s*/, '')}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </Section>

      <Section title="Education" hide={!(resumeData.education || []).length}>
        {(resumeData.education || []).map(ed => {
          const rg = [format(ed.startDate), format(ed.endDate)]
            .filter(Boolean)
            .join(' – ');
          return (
            <div key={ed.id} style={{ marginBottom: '7px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  columnGap: '12px'
                }}
              >
                <div style={{ fontWeight: 700 }}>
                  {ed.degree}
                  {ed.field && <span style={{ fontWeight: 400 }}> in {ed.field}</span>}
                </div>
                <div style={{ fontSize: '9pt', whiteSpace: 'nowrap' }}>{rg}</div>
              </div>
              <div style={{ fontStyle: 'italic', fontSize: '10pt' }}>{ed.institution}</div>
              {ed.gpa && <div style={{ fontSize: '9pt', marginTop: '2px' }}>GPA: {ed.gpa}</div>}
            </div>
          );
        })}
      </Section>

      <Section title="Projects" hide={!(resumeData.projects || []).length}>
        {(resumeData.projects || []).map(p => {
          const bl = bullets(p.description);
          return (
            <div key={p.id} style={{ marginBottom: '7px' }}>
              <div style={{ fontWeight: 700 }}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '9.2pt', marginTop: '1px' }}>
                  <strong>Tech:</strong> {p.technologies}
                </div>
              )}
              {!!bl.length && (
                <ul style={{ listStyle: 'disc', paddingLeft: '18px', margin: '3px 0 0 0' }}>
                  {bl.map((b, i) => (
                    <li key={i} style={{ marginBottom: '2px' }}>{b.replace(/^[•\-–]\s*/, '')}</li>
                  ))}
                </ul>
              )}
              {p.link && (
                <div style={{ fontSize: '9pt', marginTop: '2px', wordBreak: 'break-all' }}>
                  {p.link}
                </div>
              )}
            </div>
          );
        })}
      </Section>

      <Section
        title="Certifications"
        hide={!(resumeData.certifications || []).length}
      >
        <ul style={{ listStyle: 'disc', paddingLeft: '18px', margin: 0 }}>
          {(resumeData.certifications || []).map((c, i) => (
            <li key={i} style={{ marginBottom: '2px' }}>
              <strong>{c.name}</strong>
              {c.organization && <span> – {c.organization}</span>}
              {c.year && <span> ({c.year})</span>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Languages" hide={!(resumeData.languages || []).length}>
        <ul style={{ listStyle: 'disc', paddingLeft: '18px', margin: 0 }}>
          {(resumeData.languages || []).map((l, i) => (
            <li key={i} style={{ marginBottom: '2px' }}>
              {l.name}
              {l.proficiency && <span> – {l.proficiency}</span>}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
});

TemplateDefault.displayName = 'TemplateDefault';
export default TemplateDefault;
