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
export const TEMPLATES: TemplateConfig[] = [
  {
    id: 'modern',
    name: 'Modern Professional',
    description: 'A sophisticated resume with elegant typography and clean layout. Perfect for professionals in tech, finance, and consulting.',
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
    id: 'classic',
    name: 'Classic Professional',
    description: 'A timeless professional template with traditional formatting. Ideal for corporate roles, government positions, and established industries.',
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
    id: 'executive',
    name: 'Executive Premium',
    description: 'An elegant executive-level template with sophisticated design elements. Perfect for senior management, C-suite, and leadership positions.',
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
    id: 'ats-friendly',
    name: 'ATS Optimized',
    description: 'A clean, simple template optimized for Applicant Tracking Systems. Ensures maximum compatibility with automated screening software.',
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
    id: 'minimalist',
    name: 'Minimalist Clean',
    description: 'A clean, minimal template focusing on content over design. Great for creative fields and startup environments.',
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
    id: 'professional-sidebar',
    name: 'Professional Sidebar',
    description: 'A modern two-column layout with a stylish dark sidebar for contact and skills. Perfect for developers, engineers, and IT professionals.',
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
    name: 'Creative Gradient',
    description: 'A bold, eye-catching design with a gradient header and modern card-based layout. Perfect for creative professionals, designers, and marketing roles.',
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
    name: 'Developer Tech',
    description: 'A developer-focused template with terminal-inspired styling and monospace fonts. Ideal for software engineers, DevOps, and technical roles.',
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
    name: 'Elegant Executive',
    description: 'A sophisticated design with elegant typography and gold accents. Perfect for senior executives, consultants, and luxury industry professionals.',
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
    id: 'clean-ats',
    name: 'Clean ATS',
    description: 'Ultra-clean, maximally ATS-friendly template with simple fonts and clear hierarchy. Optimized for maximum parsability by applicant tracking systems.',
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
    id: 'bold-header',
    name: 'Bold Header',
    description: 'Modern teal color scheme with a large bold header and accent bar. Features skill chips and clean sections for a contemporary look.',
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
    name: 'Timeline Modern',
    description: 'Modern timeline-style experience section with visual markers and indigo accents. Features section icons and skill tags.',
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
  {
    id: 'compact',
    name: 'Compact Professional',
    description: 'High-density professional template with maximum content fit. Features grid-based skills layout and compact spacing.',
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
    id: 'split-accent',
    name: 'Split Accent',
    description: 'Striking split-header design with coral/orange accent and diagonal gradient. Modern and eye-catching for creative professionals.',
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
    name: 'Metro Material',
    description: 'Material/Metro design inspired template with card-based sections and purple gradient header. Clean and modern for tech professionals.',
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
  {
    id: 'professional-classic',
    name: 'Professional Classic',
    description: 'A polished and professional template with a bold header, modern blue color scheme, and clean layout. Perfect for business professionals, managers, and corporate roles.',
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
    id: 'single-column-pro',
    name: 'Single Column Professional',
    description: 'Single-column, compact spacing, clean headings, thin dividers, minimal icons. Mirrors the provided resume spec exactly.',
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
];