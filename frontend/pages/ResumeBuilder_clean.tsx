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
  // === Unchanged logic ===
  const format = (s?: string) =>
    !s
      ? ''
      : /^present$/i.test(s)
        ? 'Present'
        : (() => {
            try {
              return new Date(s).toLocaleDateString('en-US', {
                month: 'short',
                year: 'numeric'
              });
            } catch {
              return s;
            }
          })();

  const allSkills = [
    ...(resumeData.skills || []).map(s => (typeof s === 'string' ? s : s?.name || '')),
    ...(resumeData.softSkills || [])
  ]
    .map(s => s.trim())
    .filter(Boolean);

  const personal = resumeData.personalInfo || ({} as any);

  // === Layout containers ===
  const page: React.CSSProperties = {
    width: '7.5in',
    minHeight: '11in',
    display: 'flex',
    background: '#ffffff',
    fontFamily: 'Calibri, Arial, sans-serif',
    fontSize: '10.5pt',
    color: '#222',
    lineHeight: 1.5,
    boxSizing: 'border-box',
    printColorAdjust: 'exact',
    WebkitPrintColorAdjust: 'exact'
  };

  const leftCol: React.CSSProperties = {
    width: '32%',
    background: '#f5f7fa',
    padding: '0.7in 0.5in',
    borderRight: '1.5pt solid #e2e8f0',
    boxSizing: 'border-box'
  };

  const rightCol: React.CSSProperties = {
    width: '68%',
    padding: '0.7in 0.7in 0.7in 0.6in',
    boxSizing: 'border-box'
  };

  // === Header ===
  const headerName: React.CSSProperties = {
    fontSize: '22pt',
    fontWeight: 700,
    color: '#1a73e8',
    margin: '0 0 6px 0',
    letterSpacing: '0.4px'
  };

  const headerRole: React.CSSProperties = {
    fontSize: '12.5pt',
    color: '#333',
    margin: '0 0 10px 0',
    fontWeight: 500
  };

  const headerMeta: React.CSSProperties = {
    fontSize: '10pt',
    color: '#555',
    lineHeight: 1.4
  };

  // === Section Titles ===
  const sectionTitle: React.CSSProperties = {
    fontSize: '11.5pt',
    fontWeight: 600,
    color: '#1a73e8',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    borderBottom: '2pt solid #e8f0fe',
    paddingBottom: '4px',
    margin: '22px 0 10px 0'
  };

  const paragraph: React.CSSProperties = {
    margin: '0 0 14px 0',
    textAlign: 'justify' as const,
    fontSize: '10.5pt',
    lineHeight: 1.55
  };

  // === Reusable Section Component ===
  const Section: React.FC<{ title: string; hide?: boolean; children?: React.ReactNode }> = ({
    title,
    hide,
    children
  }) =>
    hide ? null : (
      <section style={{ marginBottom: '22px', pageBreakInside: 'avoid' }}>
        <h2 style={sectionTitle}>{title}</h2>
        <div style={{ marginTop: '8px' }}>{children}</div>
      </section>
    );

  // === Skill chips ===
  const skillChipContainer: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginTop: '6px'
  };

  const skillChip: React.CSSProperties = {
    background: '#e8f0fe',
    color: '#1a1a1a',
    fontSize: '9.5pt',
    borderRadius: '10px',
    padding: '3px 8px',
    lineHeight: 1.3
  };

  return (
    <div ref={ref} className="resume-page" style={page}>
      {/* === LEFT COLUMN === */}
      <aside style={leftCol}>
        {/* CONTACT */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={sectionTitle}>Contact</h2>
          <div style={headerMeta}>
            {personal.email && <div>{personal.email}</div>}
            {personal.phone && <div>{personal.phone}</div>}
            {personal.linkedIn && <div>{personal.linkedIn}</div>}
            {personal.github && <div>{personal.github}</div>}
          </div>
        </div>

        {/* CORE COMPETENCIES */}
        <Section title="Core Competencies" hide={!allSkills.length}>
          <div style={skillChipContainer}>
            {allSkills.map((skill, i) => (
              <span key={i} style={skillChip}>
                {skill}
              </span>
            ))}
          </div>
        </Section>

        {/* EDUCATION */}
        <Section title="Education" hide={!(resumeData.education || []).length}>
          {(resumeData.education || []).map(ed => {
            const range = [format(ed.startDate), format(ed.endDate)]
              .filter(Boolean)
              .join(' – ');
            return (
              <div key={ed.id} style={{ marginBottom: '10px' }}>
                <div style={{ ...degreeStyle, fontSize: '10.5pt', fontWeight: 600 }}>
                  {ed.degree}
                </div>
                <div style={{ ...institutionStyle, fontSize: '10pt' }}>{ed.institution}</div>
                {range && <div style={{ fontSize: '9.5pt', color: '#666' }}>{range}</div>}
                {ed.gpa && <div style={{ fontSize: '9.5pt', color: '#777' }}>GPA: {ed.gpa}</div>}
              </div>
            );
          })}
        </Section>

        {/* CERTIFICATIONS */}
        <Section title="Certifications" hide={!(resumeData.certifications || []).length}>
          <ul
            style={{
              listStyle: 'disc',
              paddingLeft: '18px',
              margin: 0,
              fontSize: '10pt',
              color: '#333'
            }}
          >
            {(resumeData.certifications || []).map((c, i) => (
              <li key={i}>{c.name}</li>
            ))}
          </ul>
        </Section>

        {/* LANGUAGES */}
        <Section title="Languages" hide={!(resumeData.languages || []).length}>
          <div style={{ fontSize: '10pt', color: '#333' }}>
            {(resumeData.languages || [])
              .map(l => (l.proficiency ? `${l.name} (${l.proficiency})` : l.name))
              .join(' • ')}
          </div>
        </Section>
      </aside>

      {/* === RIGHT COLUMN === */}
      <main style={rightCol}>
        {/* HEADER */}
        <header style={{ marginBottom: '26px' }}>
          <h1 style={headerName}>{personal.fullName}</h1>
          {personal.profession && <div style={headerRole}>{personal.profession}</div>}
          <div style={{ ...headerMeta, fontSize: '10pt' }}>
            {[personal.city, personal.country].filter(Boolean).join(', ')}
          </div>
        </header>

        {/* SUMMARY */}
        <Section title="Professional Summary" hide={!resumeData.summary}>
          <p style={paragraph}>{resumeData.summary}</p>
        </Section>

        {/* EXPERIENCE */}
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
              <div key={exp.id} style={experienceItemStyle}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline'
                  }}
                >
                  <div style={{ ...jobTitleStyle, fontSize: '11pt', fontWeight: 600 }}>
                    {exp.position}
                  </div>
                  <div style={{ ...dateLocationStyle, fontSize: '9.8pt', color: '#666' }}>
                    {range}
                  </div>
                </div>
                <div style={{ ...companyStyle, fontSize: '10pt', color: '#444' }}>
                  {exp.company}
                  {location && ` | ${location}`}
                </div>
                {renderBullets(exp.description)}
              </div>
            );
          })}
        </Section>

        {/* PROJECTS */}
        <Section title="Projects" hide={!(resumeData.projects || []).length}>
          {(resumeData.projects || []).map(p => (
            <div key={p.id} style={{ marginBottom: '14px' }}>
              <div style={{ fontWeight: 600, fontSize: '10.8pt', color: '#111' }}>{p.name}</div>
              {p.technologies && (
                <div style={{ fontSize: '10pt', color: '#555' }}>
                  <strong>Tech:</strong> {p.technologies}
                </div>
              )}
              {renderBullets(p.description)}
              {p.link && (
                <div style={{ fontSize: '9.5pt', color: '#1a73e8', marginTop: '3px', wordBreak: 'break-all' }}>
                  {p.link}
                </div>
              )}
            </div>
          ))}
        </Section>
      </main>
    </div>
  );
});

TemplateModern.displayName = 'TemplateModern';
export default TemplateModern;

//  Download function for ResumeBuilder_clean.tsx  -----------

// 
// Note: Ensure to install the required libraries:

 const handleDownloadPDF = async () => {
  if (isGenerating) return;

  setIsGenerating(true);
  toast.loading('Generating professional PDF...', { duration: 3000 });

  try {
    const node = document.getElementById('resume-pdf-content');
    if (!node) {
      toast.error('Resume content not found. Please try refreshing the page.');
      return;
    }

    const pageEl = (node.querySelector('.resume-page') as HTMLElement) || (node as HTMLElement);
    const clone = pageEl.cloneNode(true) as HTMLElement;
    clone.style.boxShadow = 'none';
    clone.style.borderRadius = '0';

    const sandbox = document.createElement('div');
    sandbox.style.position = 'fixed';
    sandbox.style.left = '-10000px';
    sandbox.style.top = '0';
    sandbox.style.background = '#ffffff';
    sandbox.appendChild(clone);
    document.body.appendChild(sandbox);

    await new Promise(requestAnimationFrame);
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const waitForImages = async (root: HTMLElement) => {
      const imgs = Array.from(root.querySelectorAll('img')) as HTMLImageElement[];
      await Promise.all(
        imgs.map(img =>
          new Promise<void>(resolve => {
            if (img.complete) return resolve();
            const onDone = () => {
              img.removeEventListener('load', onDone);
              img.removeEventListener('error', onDone);
              resolve();
            };
            img.addEventListener('load', onDone);
            img.addEventListener('error', onDone);
          })
        )
      );
    };
    await waitForImages(clone);

    const canvas = await html2canvas(clone, {
      scale: 2.5, // Higher DPI for professional quality
      backgroundColor: '#ffffff',
      useCORS: true,
      allowTaint: false,
      logging: false
    });

    document.body.removeChild(sandbox);

    const JPEG_QUALITY = 0.95; // Sharp clarity
    const imgData = canvas.toDataURL('image/jpeg', JPEG_QUALITY);

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'letter',
      compress: true
    });

    pdf.setProperties({
      title: `${resumeData.personalInfo.fullName || 'Professional'} Resume`,
      subject: 'Professional Resume',
      author: resumeData.personalInfo.fullName || 'Resume Builder',
      keywords: 'resume, professional, career',
      creator: 'Professional Resume Builder'
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const topMargin = 20;
    const sideMargin = 20;
    const bottomMargin = 20;

    const contentWidth = pageWidth - sideMargin * 2;
    const contentHeight = pageHeight - topMargin - bottomMargin;

    const scale = contentWidth / canvas.width;
    const scaledWidth = contentWidth;
    const scaledHeight = canvas.height * scale;

    const xOffset = sideMargin;
    const yOffset = topMargin;

    if (scaledHeight <= contentHeight) {
      pdf.addImage(imgData, 'JPEG', xOffset, yOffset, scaledWidth, scaledHeight, undefined, 'MEDIUM');
    } else {
      let currentY = 0;
      const pageContentHeight = contentHeight;
      const sourcePageHeight = canvas.height * (pageContentHeight / scaledHeight);

      while (currentY < canvas.height) {
        if (currentY > 0) pdf.addPage();
        const remainingHeight = canvas.height - currentY;
        const sliceHeight = Math.min(sourcePageHeight, remainingHeight);

        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = Math.ceil(sliceHeight);
        const ctx = sliceCanvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
          ctx.drawImage(canvas, 0, currentY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);
        }

        const sliceImg = sliceCanvas.toDataURL('image/jpeg', JPEG_QUALITY);
        const sliceScaledHeight = sliceHeight * scale;
        pdf.addImage(sliceImg, 'JPEG', xOffset, yOffset, scaledWidth, sliceScaledHeight, undefined, 'MEDIUM');

        currentY += sliceHeight;
      }
    }

    const fileName = (resumeData.personalInfo.fullName || 'resume')
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/gi, '')
      .toLowerCase();

    pdf.save(`${fileName}.pdf`);
    toast.dismiss();
    toast.success('Professional PDF downloaded successfully!', { duration: 4000 });
  } catch (e) {
    console.error('PDF Generation Error:', e);
    toast.dismiss();
    toast.error('Failed to generate PDF. Please check your content and try again.');
  } finally {
    setIsGenerating(false);
  }
};


