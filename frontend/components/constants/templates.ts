import React from 'react';
import TemplateModern from '../templates/TemplateModern';
import TemplateClassic from '../templates/TemplateClassic';
import TemplateATS from '../templates/TemplateATS';
import TemplateMinimal from '../templates/TemplateMinimal';
import TemplateExecutive from '../templates/TemplateExecutive';
import TemplateProfessionalSidebar from '../templates/TemplateProfessionalSidebar';
import TemplateCreative from '../templates/TemplateCreative';
import TemplateTech from '../templates/TemplateTech';
import TemplateElegant from '../templates/TemplateElegant';
// New modern ATS-friendly templates
import TemplateCleanATS from '../templates/TemplateCleanATS';
import TemplateBoldHeader from '../templates/TemplateBoldHeader';
import TemplateTimeline from '../templates/TemplateTimeline';
import TemplateCompact from '../templates/TemplateCompact';
import TemplateSplitAccent from '../templates/TemplateSplitAccent';
import TemplateMetro from '../templates/TemplateMetro';
import TemplateProfessionalClassic from '../templates/TemplateProfessionalClassic';
import TemplateSingleColumnPro from '../templates/TemplateSingleColumnPro';
import {  dummyResumeData} from '../templates/dummyResumeData';

// Define the structure for template configuration
interface TemplateConfig {
  id: string;
  name: string;
  description: string;
  category: 'ats' | 'modern';  // ATS = single column, simple | Modern = creative, sidebars
  component: React.ForwardRefExoticComponent<any>;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  previewData: typeof dummyResumeData;
  fontStyles?: {
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
  };
  spacing?: {
    margin: string;
    padding: string;
  };
  borderStyles?: {
    borderWidth: string;
    borderColor: string;
    borderRadius: string;
  };
}

// Export the templates array with proper type annotations
// Templates are organized: ATS-friendly first (for job applications), then Modern/Creative (for portfolios)
export const TEMPLATES: TemplateConfig[] = [
  // ========== ATS-FRIENDLY TEMPLATES (Single Column, Simple, Best for Job Applications) ==========
  {
    id: 'ats-friendly',
    name: '⭐ ATS Optimized',
    description: '✅ BEST FOR JOB APPLICATIONS - Clean, simple template optimized for Applicant Tracking Systems. Single column layout ensures maximum compatibility.',
    category: 'ats',
    component: TemplateATS,
    colors: {
      primary: '#000000',
      secondary: '#FFFFFF',
      accent: '#374151',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '1in 0.75in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '2px',
      borderColor: '#000000',
      borderRadius: '0',
    },
  },
  {
    id: 'clean-ats',
    name: '⭐ Clean ATS',
    description: '✅ ATS-FRIENDLY - Ultra-clean, maximally parsable template. Simple fonts, clear hierarchy, no graphics. Perfect for corporate job applications.',
    category: 'ats',
    component: TemplateCleanATS,
    colors: {
      primary: '#000000',
      secondary: '#FFFFFF',
      accent: '#4b5563',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.5in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '1px',
      borderColor: '#000000',
      borderRadius: '0',
    },
  },
  {
    id: 'classic',
    name: '⭐ Classic Professional',
    description: '✅ ATS-FRIENDLY - Timeless professional template with traditional formatting. Single column, clear sections. Ideal for corporate and government roles.',
    category: 'ats',
    component: TemplateClassic,
    colors: {
      primary: '#1F2937',
      secondary: '#FFFFFF',
      accent: '#6B7280',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: 'Calibri, Arial, sans-serif',
      fontSize: '11pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.7in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '1px',
      borderColor: '#D1D5DB',
      borderRadius: '0',
    },
  },
  {
    id: 'single-column-pro',
    name: '⭐ Single Column Pro',
    description: '✅ ATS-FRIENDLY - Single-column with compact spacing, clean headings, thin dividers. Optimized for automated screening systems.',
    category: 'ats',
    component: TemplateSingleColumnPro,
    colors: {
      primary: '#1F2937',
      secondary: '#FFFFFF',
      accent: '#2563EB',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Inter", "Source Sans 3", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      fontSize: '12px',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.75in 0.7in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: '0',
    },
  },
  {
    id: 'minimalist',
    name: '⭐ Minimalist Clean',
    description: '✅ ATS-FRIENDLY - Clean minimal template focusing on content. No graphics, single column layout. Great for all industries.',
    category: 'ats',
    component: TemplateMinimal,
    colors: {
      primary: '#000000',
      secondary: '#FFFFFF',
      accent: '#6B7280',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: 'Helvetica, Arial, sans-serif',
      fontSize: '11pt',
      fontWeight: 'light',
    },
    spacing: {
      margin: '1in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '0',
      borderColor: 'transparent',
      borderRadius: '0',
    },
  },
  {
    id: 'compact',
    name: '⭐ Compact Professional',
    description: '✅ ATS-FRIENDLY - High-density template with maximum content fit. Grid-based skills, compact spacing. Great for experienced professionals.',
    category: 'ats',
    component: TemplateCompact,
    colors: {
      primary: '#0f172a',
      secondary: '#FFFFFF',
      accent: '#475569',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Roboto", "Segoe UI", Arial, sans-serif',
      fontSize: '9.5pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.4in 0.5in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '2px',
      borderColor: '#0f172a',
      borderRadius: '0',
    },
  },
  {
    id: 'professional-classic',
    name: '⭐ Professional Classic',
    description: '✅ ATS-FRIENDLY - Polished professional template with bold header and blue accents. Clean single-column layout for business roles.',
    category: 'ats',
    component: TemplateProfessionalClassic,
    colors: {
      primary: '#2c3e50',
      secondary: '#FFFFFF',
      accent: '#3498db',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Calibri", "Segoe UI", Arial, sans-serif',
      fontSize: '11pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.7in 0.8in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '4px',
      borderColor: '#3498db',
      borderRadius: '0',
    },
  },
  {
    id: 'executive',
    name: '⭐ Executive Premium',
    description: '✅ ATS-FRIENDLY - Elegant executive template with sophisticated styling. Single-column layout perfect for senior management, C-suite, and leadership positions.',
    category: 'ats',
    component: TemplateExecutive,
    colors: {
      primary: '#1F2937',
      secondary: '#F8FAFC',
      accent: '#374151',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: 'Garamond, "Times New Roman", serif',
      fontSize: '11pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.8in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '2px',
      borderColor: '#374151',
      borderRadius: '0',
    },
  },
  {
    id: 'bold-header',
    name: '⭐ Bold Header',
    description: '✅ ATS-FRIENDLY - Teal color scheme with large bold header. Single-column ATS-optimized layout with skill chips.',
    category: 'ats',
    component: TemplateBoldHeader,
    colors: {
      primary: '#0d9488',
      secondary: '#FFFFFF',
      accent: '#134e4a',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Source Sans Pro", "Segoe UI", Arial, sans-serif',
      fontSize: '10.5pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.5in 0.6in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '4px',
      borderColor: '#0d9488',
      borderRadius: '0',
    },
  },
  {
    id: 'timeline',
    name: '⭐ Timeline Modern',
    description: '✅ ATS-FRIENDLY - Timeline-style experience section with visual markers. Single-column ATS-optimized with indigo accents.',
    category: 'ats',
    component: TemplateTimeline,
    colors: {
      primary: '#4f46e5',
      secondary: '#FFFFFF',
      accent: '#1e1b4b',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
      fontSize: '10.5pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.5in 0.6in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '3px',
      borderColor: '#4f46e5',
      borderRadius: '6px',
    },
  },
  // ========== MODERN/CREATIVE TEMPLATES (Stylish, May Have Sidebars, Best for Portfolios - 30%) ==========
  {
    id: 'modern',
    name: '🎨 Modern Professional',
    description: '🎯 MODERN DESIGN - Sophisticated resume with elegant sidebar and navy/gold colors. Best for portfolios, networking, or direct applications.',
    category: 'modern',
    component: TemplateModern,
    colors: {
      primary: '#1F2937',
      secondary: '#F9FAFB',
      accent: '#3B82F6',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: 'Georgia, serif',
      fontSize: '11pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '1in 0.75in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '2px',
      borderColor: '#374151',
      borderRadius: '0',
    },
  },
  {
    id: 'professional-sidebar',
    name: '🎨 Professional Sidebar',
    description: '🎯 MODERN DESIGN - Two-column layout with stylish dark sidebar. Great for developers, engineers, and IT professionals. Best for portfolios.',
    category: 'modern',
    component: TemplateProfessionalSidebar,
    colors: {
      primary: '#1a2a3a',
      secondary: '#FFFFFF',
      accent: '#4fd1c5',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: 'Calibri, "Segoe UI", Arial, sans-serif',
      fontSize: '10.5pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0',
      padding: '0.5in',
    },
    borderStyles: {
      borderWidth: '0',
      borderColor: 'transparent',
      borderRadius: '0',
    },
  },
  {
    id: 'creative',
    name: '🎨 Creative Gradient',
    description: '🎯 MODERN DESIGN - Bold, eye-catching with gradient header and card layout. Perfect for designers, marketers, and creative roles.',
    category: 'modern',
    component: TemplateCreative,
    colors: {
      primary: '#6366f1',
      secondary: '#FFFFFF',
      accent: '#8b5cf6',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
      fontSize: '10.5pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0',
      padding: '0.6in',
    },
    borderStyles: {
      borderWidth: '0',
      borderColor: 'transparent',
      borderRadius: '8px',
    },
  },
  {
    id: 'tech',
    name: '🎨 Developer Tech',
    description: '🎯 MODERN DESIGN - Terminal-inspired styling with monospace fonts. Ideal for software engineers, DevOps, and technical portfolios.',
    category: 'modern',
    component: TemplateTech,
    colors: {
      primary: '#111827',
      secondary: '#FFFFFF',
      accent: '#10b981',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace',
      fontSize: '10pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0',
      padding: '0.5in 0.6in',
    },
    borderStyles: {
      borderWidth: '0',
      borderColor: 'transparent',
      borderRadius: '6px',
    },
  },
  {
    id: 'elegant',
    name: '🎨 Elegant Executive',
    description: '🎯 MODERN DESIGN - Sophisticated design with elegant typography and gold accents. For senior executives and luxury industry professionals.',
    category: 'modern',
    component: TemplateElegant,
    colors: {
      primary: '#1e3a5f',
      secondary: '#FFFFFF',
      accent: '#d4af37',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
      fontSize: '11pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0',
      padding: '0.6in',
    },
    borderStyles: {
      borderWidth: '3px',
      borderColor: '#d4af37',
      borderRadius: '0',
    },
  },
  {
    id: 'split-accent',
    name: '⭐ Split Accent',
    description: '✅ ATS-FRIENDLY - Striking split-header with coral/orange accent. Single-column ATS-optimized for creative professionals.',
    category: 'ats',
    component: TemplateSplitAccent,
    colors: {
      primary: '#ea580c',
      secondary: '#FFFFFF',
      accent: '#fff7ed',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Poppins", "Segoe UI", Arial, sans-serif',
      fontSize: '10pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0',
      padding: '0 40px 30px 40px',
    },
    borderStyles: {
      borderWidth: '3px',
      borderColor: '#ea580c',
      borderRadius: '0',
    },
  },
  {
    id: 'metro',
    name: '⭐ Metro Material',
    description: '✅ ATS-FRIENDLY - Material/Metro design with card-based sections. Single-column ATS-optimized with purple gradient header.',
    category: 'ats',
    component: TemplateMetro,
    colors: {
      primary: '#7c3aed',
      secondary: '#FFFFFF',
      accent: '#5b21b6',
    },
    previewData: dummyResumeData,
    fontStyles: {
      fontFamily: '"Nunito Sans", "Segoe UI", Arial, sans-serif',
      fontSize: '10pt',
      fontWeight: 'normal',
    },
    spacing: {
      margin: '0.5in 0.55in',
      padding: '0',
    },
    borderStyles: {
      borderWidth: '0',
      borderColor: 'transparent',
      borderRadius: '8px',
    },
  },
];