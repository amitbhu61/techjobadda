import React from 'react';

// ✅ Centralized shared style tokens (ATS-safe)
export const baseFontStack =
  'Arial, Helvetica, "Trebuchet MS", "Lucida Grande", sans-serif';

// ✅ PAGE BREAK CONTROL - Prevents content from being cut across pages
export const pageBreakAvoidStyle: React.CSSProperties = {
  pageBreakInside: 'avoid',
  breakInside: 'avoid',
};

export const sectionBreakStyle: React.CSSProperties = {
  pageBreakInside: 'avoid',
  breakInside: 'avoid',
  pageBreakBefore: 'auto',
  breakBefore: 'auto',
};

export const itemBreakStyle: React.CSSProperties = {
  pageBreakInside: 'avoid',
  breakInside: 'avoid',
};

// ✅ PAGE LAYOUT
export const pageStyle: React.CSSProperties = {
  width: '8.5in',         // Standard letter width
  minHeight: '11in',      // Standard letter height
  // No maxHeight - allow content to expand naturally
  margin: '0 auto',       // Centers the content in the page
  paddingTop: '0.5in',    // Equal padding on all sides
  paddingBottom: '0.5in',
  paddingLeft: '0.6in',
  paddingRight: '0.6in',
  background: '#f4f4f4', // Light background for better contrast
  boxSizing: 'border-box',
  position: 'relative' as 'relative',

  // Typography
  
  fontFamily: `${baseFontStack}, Roboto, sans-serif`,
  fontSize: '11pt',
  lineHeight: 1.5,
  color: '#374151',

  // Print and layout adjustments
  overflow: 'visible',
  wordWrap: 'break-word',
  printColorAdjust: 'exact',
  WebkitPrintColorAdjust: 'exact',

  // Prevent top clipping during HTML-to-PDF conversion
  transformOrigin: 'top center',
};


// ✅ HEADER SECTION
export const headerNameStyle: React.CSSProperties = {
  margin: '-16px 0 0 0',
  fontSize: '20pt',
  fontWeight: 600,
  letterSpacing: '0.5px',
  lineHeight: 1.1,
  color: '#2c5282',
  textAlign: 'center' as 'center',
  textTransform: 'none' as 'none',
  fontFamily: baseFontStack,
};

export const headerRoleStyle: React.CSSProperties = {
  margin: '4px 0 12px 0',
  fontWeight: 500,
  fontSize: '12pt',
  lineHeight: 1.3,
  color: '#4a5568',
  textAlign: 'center' as 'center',
  fontFamily: baseFontStack,
};

export const headerMetaStyle: React.CSSProperties = {
  fontSize: '10.5pt',
  margin: '0 0 20px 0',
  lineHeight: 1.3,
  color: '#4a5568',
  textAlign: 'center' as 'center',
  fontFamily: baseFontStack,
};

// ✅ BODY TEXT
export const paragraphStyle: React.CSSProperties = {
  margin: '0 0 16px 0',
  textAlign: 'justify' as 'justify',
  lineHeight: 1.6,
  fontFamily: baseFontStack,
  fontSize: '11pt',
  textIndent: '0px',
};

// ✅ SKILLS INLINE
export const skillInlineStyle: React.CSSProperties = {
  margin: '0 0 16px 0',
  lineHeight: 1.7,
  textAlign: 'left' as 'left',
  fontFamily: baseFontStack,
  fontSize: '11pt',
  fontWeight: 500,
  columnCount: 3,
  columnGap: '16px',
  columnFill: 'balance' as 'balance',
  overflow: 'hidden',
  wordWrap: 'break-word',
  maxWidth: '100%',
};

// ✅ BULLETS
export const bulletListStyle: React.CSSProperties = {
  listStyleType: 'disc',
  paddingLeft: '20px',
  margin: '6px 0 10px 0',
  lineHeight: 1.5,
  fontFamily: baseFontStack,
  fontSize: '11pt',
};

export const bulletItemStyle: React.CSSProperties = {
  margin: '0 0 6px 0',
  lineHeight: 1.5,
  fontFamily: baseFontStack,
  fontSize: '11pt',
  textAlign: 'justify' as 'justify',
};

// ✅ SECTION TITLE
export const sectionTitleStyle: React.CSSProperties = {
  fontSize: '13pt',
  fontWeight: 'bold',
  margin: '20px 0 8px 0',
  paddingBottom: '8px',
  borderBottom: '1.30pt solid #6b7280',
  letterSpacing: '0.5px',
  lineHeight: 1.1,
  fontFamily: baseFontStack,
  color: '#2c5282',
  textTransform: 'none' as 'none',
};

// ✅ EXPERIENCE SECTION
export const experienceItemStyle: React.CSSProperties = {
  marginBottom: '18px',
  pageBreakInside: 'avoid',
  breakInside: 'avoid',
  pageBreakBefore: 'auto',
  pageBreakAfter: 'auto',
};

export const jobTitleStyle: React.CSSProperties = {
  fontSize: '13pt',
  fontWeight: 'bold',
  margin: '0 0 4px 0',
  color: '#374151',
  fontFamily: baseFontStack,
  textTransform: 'none' as 'none',
};

export const companyStyle: React.CSSProperties = {
  fontSize: '11pt',
  fontWeight: 400,
  margin: '0 0 4px 0',
  color: '#4a5568',
  fontFamily: baseFontStack,
  fontStyle: 'italic' as 'italic',
};

export const dateLocationStyle: React.CSSProperties = {
  fontSize: '10pt',
  margin: '0 0 12px 0',
  color: '#718096',
  fontStyle: 'normal' as 'normal',
  fontFamily: baseFontStack,
  fontWeight: 500,
};

// ✅ EDUCATION SECTION
export const educationItemStyle: React.CSSProperties = {
  marginBottom: '16px',
  pageBreakInside: 'avoid',
  breakInside: 'avoid',
  pageBreakBefore: 'auto',
  pageBreakAfter: 'auto',
};

export const degreeStyle: React.CSSProperties = {
  fontSize: '12pt',
  fontWeight: 'bold',
  margin: '0 0 4px 0',
  color: '#374151',
  fontFamily: baseFontStack,
};

export const institutionStyle: React.CSSProperties = {
  fontSize: '11pt',
  fontWeight: 600,
  margin: '0 0 4px 0',
  color: '#4a5568',
  fontFamily: baseFontStack,
  fontStyle: 'italic' as 'italic',
};

// ✅ SECTION CONTAINERS
export const sectionContainerStyle: React.CSSProperties = {
  marginBottom: '24px',
  pageBreakInside: 'avoid',
  pageBreakBefore: 'auto',
  pageBreakAfter: 'auto',
  overflow: 'hidden',
  wordWrap: 'break-word',
  maxWidth: '100%',
};

export const contentWrapperStyle: React.CSSProperties = {
  marginTop: '16px',
  overflow: 'hidden',
  wordWrap: 'break-word',
  hyphens: 'auto',
  maxWidth: '100%',
};

// ✅ BULLET RENDERER (ATS safe)
export function renderBullets(raw?: string) {
  if (!raw) return null;
  const lines = raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return null;
  return (
    <ul style={bulletListStyle}>
      {lines.map((l, i) => (
        <li key={i} style={bulletItemStyle}>
          {l.replace(/^[*•\-]\s?/, '')}
        </li>
      ))}
    </ul>
  );
}
