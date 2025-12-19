import React from 'react';
import TemplateModern from '../templates/TemplateModern';
import TemplateClassic from '../templates/TemplateClassic';
import TemplateATS from '../templates/TemplateATS';
import TemplateMinimal from '../templates/TemplateMinimal';
import TemplateExecutive from '../templates/TemplateExecutive';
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
];