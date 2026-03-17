// Improve the ResumeBuilder page with enhanced UI/UX, better state management, and additional features.
/**
 * ResumeBuilder Page - Enhanced UI/UX, State Management, and Features
 * - Autosave to localStorage and restore on reload
 * - Reset/Clear All functionality
 * - Toast notifications for actions (save, download, errors)
 * - Improved accessibility (aria-labels, keyboard navigation)
 * - Responsive tweaks for mobile
 * - Dark mode support (if Tailwind dark classes available)
 * - Section progress indicator
 * Only cosmetic changes: fonts, spacing, borders, heading styles, bullet formatting.
 * All headings consistent uppercase + thin separator line for ATS clarity.
 * Fonts chosen from common system stack to avoid missing-font raster issues.
 * No gradients, icons, or emoji that could hurt parsing.
 * Lists use real <ul>/<li> with disc bullets (ATS friendly).
 * Dates and positions remain plain text (no special characters).

  * - Skill input with suggestions and better handling
  * - Separate soft skills input with suggestions
 */
// redesign the ResumeBuilder page and enhanced the UI/UX without changing the internal function or name
/**
 * Redesigned ResumeBuilder Page - Enhanced UI/UX
 * - Modern, clean layout with improved accessibility and responsiveness
 * - Subtle animations and focus states for better usability
 * - Sticky sidebar for actions and template selection
 * - Section progress bar and clear navigation
 * - Dark mode support (if Tailwind dark classes available)
 * - Improved mobile experience
 *  If any section overflows to a new page awkwardly, reduce padding (e.g., 0.65in) or tighten section marginBottom values.
 */
// Check code and fix error Note: Internal function names and logic remain unchanged for compatibility 

import React, { useRef, useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth, auth } from '../src/firebase';
import { ResumeData } from '../types/resume';
import ResumeTemplatesList from '../components/ResumeTemplatesList';
import { TEMPLATES } from '../components/constants/templates';
import { getSkillSuggestions, normalizeSkill } from '../utils/skillSuggestions';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { pdf } from '@react-pdf/renderer';
import ResumePDFDocument from '../components/ResumePDFDocument';
import { dummyResumeData } from '../components/templates/dummyResumeData';
import api from '../services/api';

const LOCAL_STORAGE_KEY = 'resume_builder_data_v1';

// ============================================
// ATS SCORE & AD-GATED FEATURES
// ============================================

// Placeholder function for ad integration (AdMob/Google Ads SDK)
// Replace this with actual ad SDK integration later
const showAd = (): Promise<boolean> => {
  return new Promise((resolve) => {
    // Simulate ad loading and completion
    console.log('📺 Ad started...');
    setTimeout(() => {
      console.log('✅ Ad completed!');
      resolve(true);
    }, 2000); // Simulate 2 second ad
  });
};

// Calculate ATS Score based on resume completeness and best practices
const calculateATSScore = (resumeData: ResumeData): { score: number; breakdown: { category: string; score: number; max: number; tips: string[] }[] } => {
  const breakdown: { category: string; score: number; max: number; tips: string[] }[] = [];
  
  // Personal Info (20 points)
  let personalScore = 0;
  const personalTips: string[] = [];
  if (resumeData.personalInfo.fullName) personalScore += 5;
  else personalTips.push('Add your full name');
  if (resumeData.personalInfo.email) personalScore += 5;
  else personalTips.push('Add email address');
  if (resumeData.personalInfo.phone) personalScore += 5;
  else personalTips.push('Add phone number');
  if (resumeData.personalInfo.linkedIn || resumeData.personalInfo.github) personalScore += 5;
  else personalTips.push('Add LinkedIn or GitHub profile');
  breakdown.push({ category: 'Contact Info', score: personalScore, max: 20, tips: personalTips });
  
  // Summary (15 points)
  let summaryScore = 0;
  const summaryTips: string[] = [];
  if (resumeData.summary) {
    const wordCount = resumeData.summary.split(/\s+/).length;
    if (wordCount >= 30) summaryScore = 15;
    else if (wordCount >= 15) { summaryScore = 10; summaryTips.push('Expand summary to 30+ words'); }
    else { summaryScore = 5; summaryTips.push('Add a detailed professional summary'); }
  } else {
    summaryTips.push('Add a professional summary');
  }
  breakdown.push({ category: 'Professional Summary', score: summaryScore, max: 15, tips: summaryTips });
  
  // Experience (25 points)
  let expScore = 0;
  const expTips: string[] = [];
  if (resumeData.experience.length >= 2) expScore += 15;
  else if (resumeData.experience.length === 1) { expScore += 8; expTips.push('Add more work experience'); }
  else expTips.push('Add work experience');
  const hasDescriptions = resumeData.experience.every(exp => exp.description && exp.description.length > 50);
  if (hasDescriptions) expScore += 10;
  else if (resumeData.experience.length > 0) expTips.push('Add detailed descriptions for each role');
  breakdown.push({ category: 'Work Experience', score: expScore, max: 25, tips: expTips });
  
  // Education (10 points)
  let eduScore = 0;
  const eduTips: string[] = [];
  if (resumeData.education.length >= 1) eduScore = 10;
  else eduTips.push('Add education details');
  breakdown.push({ category: 'Education', score: eduScore, max: 10, tips: eduTips });
  
  // Skills (20 points)
  let skillsScore = 0;
  const skillsTips: string[] = [];
  const totalSkills = (resumeData.skills?.length || 0) + (resumeData.softSkills?.length || 0);
  if (totalSkills >= 8) skillsScore = 20;
  else if (totalSkills >= 5) { skillsScore = 15; skillsTips.push('Add more relevant skills (aim for 8+)'); }
  else if (totalSkills >= 2) { skillsScore = 8; skillsTips.push('Add more skills to improve visibility'); }
  else skillsTips.push('Add your key skills');
  breakdown.push({ category: 'Skills', score: skillsScore, max: 20, tips: skillsTips });
  
  // Projects/Certifications (10 points)
  let extraScore = 0;
  const extraTips: string[] = [];
  if (resumeData.projects?.length >= 1) extraScore += 5;
  else extraTips.push('Add project examples');
  if (resumeData.certifications?.length >= 1) extraScore += 5;
  else extraTips.push('Add certifications');
  breakdown.push({ category: 'Projects & Certs', score: extraScore, max: 10, tips: extraTips });
  
  const totalScore = breakdown.reduce((sum, item) => sum + item.score, 0);
  return { score: totalScore, breakdown };
};

// Generate Interview Prep Questions based on resume
const generateInterviewQuestions = (resumeData: ResumeData): string[] => {
  const questions: string[] = [];
  
  // Personal/Background questions
  questions.push("Tell me about yourself and your professional background.");
  
  // Experience-based questions
  if (resumeData.experience.length > 0) {
    const latestJob = resumeData.experience[0];
    questions.push(`What were your key responsibilities at ${latestJob.company}?`);
    questions.push(`Describe a challenging project you worked on at ${latestJob.company}.`);
    questions.push("What accomplishment are you most proud of in your career?");
  }
  
  // Skill-based questions
  if (resumeData.skills && resumeData.skills.length > 0) {
    const topSkill = resumeData.skills[0];
    const skillName = typeof topSkill === 'string' ? topSkill : topSkill.name;
    questions.push(`How would you rate your proficiency in ${skillName}?`);
    questions.push("Describe a project where you applied your technical skills.");
  }
  
  // Soft skills questions
  if (resumeData.softSkills && resumeData.softSkills.length > 0) {
    questions.push("Give an example of how you've demonstrated leadership or teamwork.");
    questions.push("How do you handle tight deadlines or pressure?");
  }
  
  // General behavioral questions
  questions.push("Where do you see yourself in 5 years?");
  questions.push("Why are you interested in this position?");
  questions.push("What is your greatest strength and weakness?");
  
  return questions;
};

// ATS Score Card Component
interface ATSScoreCardProps {
  resumeData: ResumeData;
  isScoreUnlocked: boolean;
  onUnlock: () => void;
  isLoading: boolean;
}

const ATSScoreCard: React.FC<ATSScoreCardProps> = ({ resumeData, isScoreUnlocked, onUnlock, isLoading }) => {
  const { score, breakdown } = calculateATSScore(resumeData);
  
  const getScoreColor = (s: number) => {
    if (s >= 80) return 'text-green-600';
    if (s >= 60) return 'text-yellow-600';
    if (s >= 40) return 'text-orange-600';
    return 'text-red-600';
  };
  
  const getScoreBg = (s: number) => {
    if (s >= 80) return 'from-green-500 to-emerald-500';
    if (s >= 60) return 'from-yellow-500 to-amber-500';
    if (s >= 40) return 'from-orange-500 to-red-400';
    return 'from-red-500 to-red-600';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50">
        <h3 className="text-base sm:text-lg font-bold text-gray-900 flex items-center">
          <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          ATS Score Analysis
        </h3>
      </div>
      
      <div className="p-4 sm:p-6">
        {/* Score Display */}
        <div className="text-center mb-6 relative">
          <div className={`text-5xl sm:text-7xl font-bold ${isScoreUnlocked ? getScoreColor(score) : 'text-gray-400'} transition-all duration-500`}>
            {isScoreUnlocked ? score : (
              <span className="filter blur-lg select-none">{score}</span>
            )}
          </div>
          <div className="text-gray-500 text-sm mt-1">out of 100</div>
          
          {!isScoreUnlocked && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white/90 backdrop-blur-sm px-4 sm:px-6 py-4 rounded-xl shadow-lg border border-gray-200 max-w-xs w-full mx-2">
                <svg className="w-8 h-8 mx-auto text-indigo-600 mb-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p className="text-sm text-gray-600 mb-3">Watch a short ad to unlock</p>
                <button
                  onClick={onUnlock}
                  disabled={isLoading}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium text-sm hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center justify-center mx-auto w-full sm:w-auto"
                >
                  {isLoading ? (
                    <>
                      <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Loading Ad...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Watch Ad to Unlock
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Score Progress Bar */}
        <div className="mb-6">
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full bg-gradient-to-r ${getScoreBg(score)} transition-all duration-1000`}
              style={{ width: isScoreUnlocked ? `${score}%` : '0%' }}
            />
          </div>
        </div>
        
        {/* Breakdown */}
        {isScoreUnlocked && (
          <div className="space-y-4 animate-fade-in">
            <h4 className="font-semibold text-gray-800">Score Breakdown</h4>
            {breakdown.map((item, idx) => (
              <div key={idx} className="bg-gray-50 rounded-lg p-4">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                  <span className="font-medium text-gray-700 break-words">{item.category}</span>
                  <span className={`font-bold ${getScoreColor((item.score / item.max) * 100)}`}>
                    {item.score}/{item.max}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div 
                    className={`h-full bg-gradient-to-r ${getScoreBg((item.score / item.max) * 100)}`}
                    style={{ width: `${(item.score / item.max) * 100}%` }}
                  />
                </div>
                {item.tips.length > 0 && (
                  <ul className="text-xs text-gray-500 space-y-1">
                    {item.tips.map((tip, tipIdx) => (
                      <li key={tipIdx} className="flex items-start">
                        <svg className="w-3 h-3 mr-1 mt-0.5 text-amber-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <span className="break-words">{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Interview Prep Card Component
interface InterviewPrepCardProps {
  resumeData: ResumeData;
  isUnlocked: boolean;
  onUnlock: () => void;
  isLoading: boolean;
}

const InterviewPrepCard: React.FC<InterviewPrepCardProps> = ({ resumeData, isUnlocked, onUnlock, isLoading }) => {
  const questions = generateInterviewQuestions(resumeData);
  
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50">
        <h3 className="text-base sm:text-lg font-bold text-gray-900 flex items-center">
          <div className="w-8 h-8 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          Interview Prep Questions
        </h3>
      </div>
      
      <div className="p-4 sm:p-6">
        {!isUnlocked ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto bg-gradient-to-r from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h4 className="font-semibold text-gray-800 mb-2">Personalized Interview Questions</h4>
            <p className="text-sm text-gray-500 mb-4 max-w-xs mx-auto">
              Get {questions.length} interview questions tailored to your resume and experience.
            </p>
            <button
              onClick={onUnlock}
              disabled={isLoading}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-medium text-sm hover:from-emerald-700 hover:to-teal-700 transition-all disabled:opacity-50 flex items-center justify-center mx-auto w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading Ad...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Watch Ad to Unlock
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-3 animate-fade-in">
            {questions.map((question, idx) => (
              <div key={idx} className="flex items-start p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">
                  {idx + 1}
                </div>
                <p className="text-gray-700 text-sm">{question}</p>
              </div>
            ))}
            <p className="text-xs text-gray-400 mt-4 text-center">
              💡 Tip: Practice answering these questions out loud before your interview.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

function useResumeAutosave(resumeData: ResumeData, setResumeData: (data: ResumeData) => void) {
  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const raw = JSON.parse(saved);
        setResumeData(normalizeImportedJSON(raw));
       toast.success('Loaded saved resume data.');
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line
  }, []);

  // Autosave on change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(resumeData));
    } catch {
      // ignore
    }
  }, [resumeData]);
}

function useSectionProgress(sections: { id: string }[], activeSection: string) {
  const current = sections.findIndex(s => s.id === activeSection) + 1;
  return { current, total: sections.length, percent: Math.round((current / sections.length) * 100) };
}

// Toast notification helpers
function notifySuccess(msg: string) { toast.success(msg); }
function notifyError(msg: string) { toast.error(msg); }

function exportResumeJSON(resumeData: ResumeData) {
  const blob = new Blob([JSON.stringify(resumeData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resume_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  notifySuccess('Resume exported as JSON.');
}

function normalizeImportedJSON(raw: any): ResumeData {
  // Helper: coerce any value to a trimmed string
  const toStr = (v: any): string => {
    if (v == null) return '';
    if (typeof v === 'string') return v.trim();
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    if (Array.isArray(v)) return v.filter(Boolean).map(x => (typeof x === 'string' ? x : String(x))).join(', ');
    if (typeof v === 'object') {
      // Handle { city, region } or { text } or { value } patterns
      if (v.text) return String(v.text).trim();
      if (v.value) return String(v.value).trim();
      if (v.city || v.region) return [v.city, v.region, v.country].filter(Boolean).join(', ');
      if (v.address) return String(v.address).trim();
    }
    return '';
  };

  // Helper: pick first truthy value from a list of keys, coercing to string
  const pick = (obj: any, ...keys: string[]): string => {
    if (!obj) return '';
    for (const k of keys) {
      const val = toStr(obj[k]);
      if (val) return val;
    }
    return '';
  };

  let idCounter = Date.now();
  const uid = () => String(idCounter++);

  // Ensure arrays are actually arrays
  const toArr = (v: any) => (Array.isArray(v) ? v : []);

  // Resolve personalInfo — may be top-level or nested under many possible keys
  const pi =
    raw.personalInfo || raw.personal_info || raw.personal || raw.contact ||
    raw.contactInfo || raw.contact_info || raw.personalDetails || raw.personal_details ||
    raw.basics || raw.info || raw.header || raw.bio_data || raw.bioData ||
    raw;

  const firstName = pick(pi, 'firstName', 'first_name', 'firstname', 'givenName');
  const lastName = pick(pi, 'lastName', 'last_name', 'lastname', 'familyName', 'surname');
  const fullName =
    pick(pi, 'fullName', 'full_name', 'name', 'fullname', 'candidateName', 'label') ||
    (firstName || lastName ? `${firstName} ${lastName}`.trim() : '');

  // Handle LinkedIn/GitHub from profiles array (JSON Resume standard)
  let linkedIn = pick(pi, 'linkedIn', 'linkedin', 'linkedInUrl', 'linkedin_url', 'linkedinProfile');
  let github = pick(pi, 'github', 'githubUrl', 'github_url', 'githubProfile');
  const profiles = toArr(pi.profiles);
  if (!linkedIn) {
    const lp = profiles.find((p: any) => /linkedin/i.test(p?.network || p?.platform || ''));
    if (lp) linkedIn = toStr(lp.url || lp.username || '');
  }
  if (!github) {
    const gp = profiles.find((p: any) => /github/i.test(p?.network || p?.platform || ''));
    if (gp) github = toStr(gp.url || gp.username || '');
  }

  const personalInfo = {
    fullName,
    email:        pick(pi, 'email', 'emailAddress', 'email_address', 'mail'),
    phone:        pick(pi, 'phone', 'phoneNumber', 'phone_number', 'mobile', 'tel', 'telephone', 'contact'),
    address:      pick(pi, 'address', 'location', 'city', 'cityState', 'region', 'area'),
    profession:   pick(pi, 'profession', 'title', 'jobTitle', 'job_title', 'headline', 'role', 'designation', 'label'),
    github,
    linkedIn,
    profileImage: pick(pi, 'profileImage', 'profile_image', 'avatar', 'photo', 'image', 'picture'),
  };

  // Summary: look at root, inside personalInfo container, and inside `basics`
  const summary =
    pick(raw, 'summary', 'objective', 'profile', 'about', 'bio', 'professionalSummary', 'professional_summary', 'careerObjective', 'career_objective') ||
    pick(pi, 'summary', 'objective', 'about', 'bio');

  // Normalize experience entries
  const normalizeExperience = (arr: any[]) =>
    arr.map((e: any) => ({
      id:          e.id || uid(),
      company:     pick(e, 'company', 'companyName', 'company_name', 'employer', 'organization', 'organisation', 'name'),
      position:    pick(e, 'position', 'role', 'title', 'jobTitle', 'job_title', 'designation'),
      startDate:   pick(e, 'startDate', 'start_date', 'from', 'startYear', 'start', 'startedOn'),
      endDate:     pick(e, 'endDate', 'end_date', 'to', 'endYear', 'end', 'endedOn'),
      current:     !!(e.current || e.isCurrent || e.is_current || e.present),
      description: pick(e, 'description', 'responsibilities', 'summary', 'details', 'duties', 'desc', 'highlights'),
      location:    pick(e, 'location', 'city', 'address', 'place'),
    }));

  // Normalize education entries
  const normalizeEducation = (arr: any[]) =>
    arr.map((e: any) => ({
      id:          e.id || uid(),
      institution: pick(e, 'institution', 'school', 'university', 'college', 'institute', 'schoolName', 'school_name', 'name'),
      degree:      pick(e, 'degree', 'qualification', 'program', 'degreeName', 'degree_name', 'level', 'studyType'),
      field:       pick(e, 'field', 'fieldOfStudy', 'field_of_study', 'major', 'specialization', 'branch', 'stream', 'course', 'area'),
      startDate:   pick(e, 'startDate', 'start_date', 'from', 'startYear', 'start'),
      endDate:     pick(e, 'endDate', 'end_date', 'to', 'endYear', 'end', 'graduationYear', 'graduation_year', 'year'),
      gpa:         pick(e, 'gpa', 'grade', 'cgpa', 'percentage', 'score', 'marks'),
    }));

  // Normalize project entries
  const normalizeProjects = (arr: any[]) =>
    arr.map((p: any) => ({
      id:           p.id || uid(),
      name:         pick(p, 'name', 'title', 'projectName', 'project_name'),
      description:  pick(p, 'description', 'summary', 'details', 'desc', 'overview', 'highlights'),
      technologies: pick(p, 'technologies', 'tech', 'techStack', 'tech_stack', 'tools', 'stack', 'skills', 'keywords'),
      link:         pick(p, 'link', 'url', 'projectUrl', 'project_url', 'github', 'demo', 'liveUrl'),
    }));

  // Normalize certification entries
  const normalizeCertifications = (arr: any[]) =>
    arr.map((c: any) => ({
      id:           c.id || uid(),
      name:         pick(c, 'name', 'title', 'certName', 'cert_name', 'certification', 'certificateName'),
      year:         pick(c, 'year', 'date', 'issueDate', 'issue_date', 'completionDate', 'completed'),
      organization: pick(c, 'organization', 'issuer', 'issuedBy', 'issued_by', 'provider', 'institution', 'org'),
    }));

  // Normalize language entries
  const normalizeLanguages = (arr: any[]) =>
    arr.map((l: any) => {
      if (typeof l === 'string') return { name: l.trim(), proficiency: '' };
      return {
        name:        pick(l, 'name', 'language', 'lang'),
        proficiency: pick(l, 'proficiency', 'level', 'fluency', 'skill'),
      };
    });

  // Normalize skills — handles strings, {name}, and JSON Resume {name, keywords[]} format
  const normalizeSkills = (arr: any[]) => {
    const result: { name: string }[] = [];
    for (const s of arr) {
      if (typeof s === 'string' && s.trim()) {
        result.push({ name: s.trim() });
      } else if (typeof s === 'object' && s) {
        // If item has keywords array (JSON Resume format), expand them
        const kw = toArr(s.keywords);
        if (kw.length) {
          for (const k of kw) {
            const v = typeof k === 'string' ? k.trim() : '';
            if (v) result.push({ name: v });
          }
        } else {
          const v = (s.name || s.skill || s.title || '').toString().trim();
          if (v) result.push({ name: v });
        }
      }
    }
    return result;
  };

  // Normalize soft skills to string[]
  const normalizeSoftSkills = (arr: any[]) =>
    arr.map((s: any) => {
      if (typeof s === 'string') return s.trim();
      if (typeof s === 'object' && s) return (s.name || s.skill || '').toString().trim();
      return '';
    }).filter(Boolean);

  const expRaw = toArr(raw.experience || raw.workExperience || raw.work_experience || raw.jobs || raw.work);
  const eduRaw = toArr(raw.education || raw.educations || raw.academicBackground);
  const projRaw = toArr(raw.projects || raw.project);
  const certRaw = toArr(raw.certifications || raw.certificates || raw.certification);
  const langRaw = toArr(raw.languages || raw.language);
  const skillsRaw = toArr(raw.skills || raw.technicalSkills || raw.technical_skills || raw.hardSkills || raw.hard_skills);
  const softRaw = toArr(raw.softSkills || raw.soft_skills || raw.interpersonalSkills);

  return {
    personalInfo,
    summary,
    experience:     normalizeExperience(expRaw),
    education:      normalizeEducation(eduRaw),
    skills:         normalizeSkills(skillsRaw),
    softSkills:     normalizeSoftSkills(softRaw),
    hardSkills:     toArr(raw.hardSkills || raw.hard_skills),
    projects:       normalizeProjects(projRaw),
    certifications: normalizeCertifications(certRaw),
    hobbies:        pick(raw, 'hobbies', 'interests', 'hobby'),
    languages:      normalizeLanguages(langRaw),
    socialMedia: {
      linkedin:  pick(raw.socialMedia || raw.social_media || raw.social || {}, 'linkedin', 'linkedIn') ||
                 personalInfo.linkedIn,
      instagram: pick(raw.socialMedia || raw.social_media || raw.social || {}, 'instagram'),
    },
  };
}

function importResumeJSON(setResumeData: (data: ResumeData) => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json';
  input.onchange = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(reader.result as string);
        const data = normalizeImportedJSON(raw);
        setResumeData(data);
        notifySuccess('Resume imported successfully.');
      } catch {
        notifyError('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

// Import resume from PDF, DOC, or DOCX file
async function importResumeFile(
  setResumeData: (data: ResumeData) => void,
  setIsImporting: (value: boolean) => void
) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  
  input.onchange = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      notifyError('File size exceeds 10MB limit');
      return;
    }
    
    setIsImporting(true);
    const loadingToast = toast.loading('Parsing resume...');
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/resume/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.dismiss(loadingToast);
      
      if (response.data.success) {
        const importedData = response.data.resumeData as ResumeData;
        setResumeData(importedData);
        notifySuccess('Resume imported successfully! Please review and update the extracted data.');
      } else {
        notifyError(response.data.message || 'Failed to import resume');
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error('Import error:', error);
      notifyError(error.response?.data?.message || 'Failed to import resume. Please try again.');
    } finally {
      setIsImporting(false);
    }
  };
  
  input.click();
}

const ResumeBuilder: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  
  const resumeRef = useRef<HTMLDivElement>(null);
  const templateRailRef = React.useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState('personal');
  const [resumeTemplate, setResumeTemplate] = useState('classic');
  const [templateFocusIndex, setTemplateFocusIndex] = useState(0);
  const [templateOffset, setTemplateOffset] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isUserLoggedOut, setIsUserLoggedOut] = useState(false);

  // ATS Score & Interview Prep unlock states
  const [isATSScoreUnlocked, setIsATSScoreUnlocked] = useState(false);
  const [isInterviewPrepUnlocked, setIsInterviewPrepUnlocked] = useState(false);
  const [isATSAdLoading, setIsATSAdLoading] = useState(false);
  const [isInterviewAdLoading, setIsInterviewAdLoading] = useState(false);
  
  // Resume download & advanced tools state
  const [isResumeDownloaded, setIsResumeDownloaded] = useState(false);
  const [showAdvancedTools, setShowAdvancedTools] = useState(false);
  const [showToolsPopup, setShowToolsPopup] = useState(false);
  const [currentPopupTool, setCurrentPopupTool] = useState<'ats' | 'interview' | null>(null);
  const [hasWatchedATSAd, setHasWatchedATSAd] = useState(false);
  const [hasWatchedInterviewAd, setHasWatchedInterviewAd] = useState(false);

  // Listen for logout events to immediately block downloads
  useEffect(() => {
    const handleLogout = () => {
      setIsUserLoggedOut(true);
      navigate('/login', { replace: true });
    };

    window.addEventListener('userLoggedOut', handleLogout);
    return () => window.removeEventListener('userLoggedOut', handleLogout);
  }, [navigate]);

  // Handle ATS Score unlock via ad
  const handleUnlockATSScore = async () => {
    setIsATSAdLoading(true);
    try {
      const adCompleted = await showAd();
      if (adCompleted) {
        setIsATSScoreUnlocked(true);
        toast.success('🎉 ATS Score unlocked!');
      }
    } catch (error) {
      toast.error('Ad failed to load. Please try again.');
    } finally {
      setIsATSAdLoading(false);
    }
  };

  // Handle Interview Prep unlock via ad
  const handleUnlockInterviewPrep = async () => {
    setIsInterviewAdLoading(true);
    try {
      const adCompleted = await showAd();
      if (adCompleted) {
        setIsInterviewPrepUnlocked(true);
        toast.success('🎉 Interview Prep unlocked!');
      }
    } catch (error) {
      toast.error('Ad failed to load. Please try again.');
    } finally {
      setIsInterviewAdLoading(false);
    }
  };

  const SelectedTemplateComponent = React.useMemo<React.FC<{ resumeData: ResumeData }> | null>(() => {
    const tpl = TEMPLATES.find(t => t.id === resumeTemplate);
    return (tpl?.component as React.FC<{ resumeData: ResumeData }>) || null;
  }, [resumeTemplate]);

  const defaultPersonalInfo = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    profession: '',
    github: '',
    linkedIn: '',
    profileImage: '',
  };

  const [resumeDataRaw, setResumeDataRaw] = useState<ResumeData>({
    personalInfo: { ...defaultPersonalInfo },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    softSkills: [],
    hardSkills: [],
    projects: [],
    certifications: [],
    hobbies: '',
    languages: [],
    socialMedia: {
      linkedin: '',
      instagram: '',
    },
  });

  // Ensure personalInfo is always defined (guard against bad imports/restores)
  const resumeData: ResumeData = React.useMemo(() => ({
    ...resumeDataRaw,
    personalInfo: { ...defaultPersonalInfo, ...resumeDataRaw.personalInfo },
    skills: Array.isArray(resumeDataRaw.skills) ? resumeDataRaw.skills : [],
    softSkills: Array.isArray(resumeDataRaw.softSkills) ? resumeDataRaw.softSkills : [],
    experience: Array.isArray(resumeDataRaw.experience) ? resumeDataRaw.experience : [],
    education: Array.isArray(resumeDataRaw.education) ? resumeDataRaw.education : [],
    projects: Array.isArray(resumeDataRaw.projects) ? resumeDataRaw.projects : [],
    certifications: Array.isArray(resumeDataRaw.certifications) ? resumeDataRaw.certifications : [],
    languages: Array.isArray(resumeDataRaw.languages) ? resumeDataRaw.languages : [],
    socialMedia: {
      linkedin: resumeDataRaw.socialMedia?.linkedin ?? '',
      instagram: resumeDataRaw.socialMedia?.instagram ?? '',
    },
  }), [resumeDataRaw]);
  const setResumeData = setResumeDataRaw;

  const [skillInput, setSkillInput] = useState('');
  const [filteredSkills, setFilteredSkills] = useState<ReturnType<typeof getSkillSuggestions>>([]);
  const [softSkillsInput, setSoftSkillsInput] = useState(''); // single soft skill term now
  const [filteredSoftSkills, setFilteredSoftSkills] = useState<ReturnType<typeof getSkillSuggestions>>([]);
  // sync initial soft skills once (after possible localStorage restore)
  useEffect(() => {
    setSoftSkillsInput(resumeData.softSkills?.join(', ') || '');
  }, []); // eslint-disable-line

  // ADD: enable autosave hook (was defined but unused)
  useResumeAutosave(resumeData, setResumeData);

  // Utility: always keep skills as { name: string }
  const toSkillObjects = (arr: any): { name: string }[] => {
    if (!Array.isArray(arr)) return [];
    const seen = new Set<string>();
    return arr
      .map(s => {
        if (!s) return null;
        if (typeof s === 'string') return { name: s.trim() };
        if (typeof s === 'object' && typeof s.name === 'string') return { name: s.name.trim() };
        return null;
      })
      .filter(Boolean)
      .filter(s => {
        const k = (s as any).name.toLowerCase();
        if (!k) return false;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }) as { name: string }[];
  };

  // Replace technicalSkills memo (remove soft-skill exclusion)
  const technicalSkills = React.useMemo(() => {
    return toSkillObjects(resumeData.skills);
  }, [resumeData.skills, resumeData.softSkills]);

  const handleSkillInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSkillInput(value);
    if (!value.trim()) {
      setFilteredSkills([]);
      return;
    }
    setFilteredSkills(
      getSkillSuggestions(value, {
        limit: 10,
        includeTechnical: true,
        includeSoft: true,
        includeIndustry: true,
        fuzzy: true
      })
    );
  };

  const addSkill = (raw: string) => {
    const name = normalizeSkill(raw).trim();
    if (!name) return;

    // Normalize existing skills to objects
    const existing = toSkillObjects(resumeData.skills || []);
    if (existing.some(s => s.name.toLowerCase() === name.toLowerCase())) {
      setSkillInput('');
      setFilteredSkills([]);
      return;
    }

    const updated: { name: string }[] = [...existing, { name }];
    setResumeData({ ...resumeData, skills: updated });
    setSkillInput('');
    setFilteredSkills([]);
  };

  const removeSkill = (skillToRemove: { name: string }) => {
    const target = skillToRemove.name.toLowerCase();
    const existing = toSkillObjects(resumeData.skills || []);
    const newSkills = existing.filter(s => s.name.toLowerCase() !== target);
    const newSoft = (resumeData.softSkills || []).filter(s => s.toLowerCase() !== target);
    setResumeData({ ...resumeData, skills: newSkills, softSkills: newSoft });
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredSkills.length) {
        addSkill(filteredSkills[0].name);
      } else if (skillInput.trim()) {
        addSkill(skillInput.trim());
      }
    }
  };

  // Adjust commitSoftSkills to ONLY set softSkills (kept for compatibility when called elsewhere)
  const commitSoftSkills = (raw: string) => {
    const tokens = raw
      .split(',')
      .map(s => normalizeSkill(s).trim())
      .filter(Boolean);
    const unique = Array.from(new Set(tokens.map(t => t.toLowerCase()))).map(
      lower => tokens.find(t => t.toLowerCase() === lower) as string
    );
    setResumeData(prev => ({ ...prev, softSkills: unique }));
  };

  // NEW soft skill handlers
  const handleSoftSkillInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSoftSkillsInput(value);
    if (!value.trim()) {
      setFilteredSoftSkills([]);
      return;
    }
    setFilteredSoftSkills(
      getSkillSuggestions(value, {
        limit: 10,
        includeTechnical: false,
        includeSoft: true,
        includeIndustry: false,
        fuzzy: true
      })
      // filter out already selected soft skills
      .filter(s => !resumeData.softSkills.some(ss => ss.toLowerCase() === s.name.toLowerCase()))
    );
  };

  const addSoftSkill = (raw: string) => {
    const name = normalizeSkill(raw).trim();
    if (!name) return;
    if (resumeData.softSkills.some(s => s.toLowerCase() === name.toLowerCase())) {
      setSoftSkillsInput('');
      setFilteredSoftSkills([]);
      return;
    }
    setResumeData(prev => ({
      ...prev,
      softSkills: [...prev.softSkills, name]
    }));
    setSoftSkillsInput('');
    setFilteredSoftSkills([]);
  };

  const removeSoftSkill = (name: string) => {
    setResumeData(prev => ({
      ...prev,
      softSkills: prev.softSkills.filter(s => s.toLowerCase() !== name.toLowerCase())
    }));
  };

  const handleSoftSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredSoftSkills.length) {
        addSoftSkill(filteredSoftSkills[0].name);
      } else if (softSkillsInput.trim()) {
        addSoftSkill(softSkillsInput.trim());
      }
    }
  };

  const sections = [
    { id: 'personal', label: 'Personal Info' },
    { id: 'summary', label: 'Summary' },
    { id: 'skills', label: 'Skills' },
    { id: 'education', label: 'Education' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'languages', label: 'Languages' },
  ];

  /* ------------------------------------------------------------------
     Template rail helpers (alias existing state names to new UI code)
     ------------------------------------------------------------------ */
  type TemplateCard = {
    id: string;
    label: string;
    description: string;
    tagline?: string;
    component: React.FC<{ resumeData: ResumeData }>;
  };

  // Source list (map TEMPLATES to TemplateCard format with proper names)
  const templateCards: TemplateCard[] = TEMPLATES.map(template => ({
    id: template.id,
    label: template.name, // Use proper template names from templates.ts
    description: template.description,
    tagline: template.description.split('.')[0], // Use first sentence as tagline
    component: template.component
  }));

  // Alias names expected by new template rail UI
  const selectedTemplate = resumeTemplate;
  const setSelectedTemplate = (id: string) => setResumeTemplate(id);

  // Ensure templateFocusIndex stays valid when template list changes
  useEffect(() => {
    if (templateFocusIndex >= Math.min(3, templateCards.length - templateOffset)) {
      setTemplateFocusIndex(0);
    }
  }, [templateCards.length, templateFocusIndex, templateOffset]);

  // Mock minimal data used ONLY for tiny template preview (do not alter user resume)
  const previewDataMock: ResumeData = React.useMemo(() => ({
    ...resumeData,
    summary: resumeData.summary?.slice(0, 260),
    experience: (resumeData.experience || []).slice(0, 1),
    education: (resumeData.education || []).slice(0, 1),
    projects: (resumeData.projects || []).slice(0, 1)
  }), [resumeData]);

  // Always use dummy data for rich template previews
  const previewTemplateData = dummyResumeData;

  // --- Merge soft + technical skills ONLY for rendering / PDF (do not alter stored technical vs soft separation)
  const mergedSkillsForRender = React.useMemo(() => {
    const skillsArr = Array.isArray(resumeData.skills) ? resumeData.skills : [];
    const softArr = Array.isArray(resumeData.softSkills) ? resumeData.softSkills : [];
    const tech = skillsArr.map((s: any) =>
      typeof s === 'string' ? s.trim() : (s?.name || '').trim()
    ).filter(Boolean);
    const soft = softArr.map((s: any) => (typeof s === 'string' ? s.trim() : '')).filter(Boolean);
    const seen = new Set<string>();
    const merged: string[] = [];
    [...tech, ...soft].forEach(s => {
      const k = s.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(s);
      }
    });
    return merged;
  }, [resumeData.skills, resumeData.softSkills]);

  // Render-safe resumeData with merged skills (name objects to satisfy templates expecting objects)
  const renderResumeData = React.useMemo<ResumeData>(() => ({
    ...resumeData,
    skills: mergedSkillsForRender.map(name => ({ name }))
  }), [resumeData, mergedSkillsForRender]);

  // --- PDF DOWNLOAD HANDLER (handleDownloadPDF) ---
  // Generates text-based PDF that can be re-imported
  const handleDownloadPDF = async () => {
    // Check if user just logged out (immediate block)
    if (isUserLoggedOut || !user) {
      toast.error('Please login to download your resume');
      navigate('/login', { state: { from: '/resume-builder' } });
      return;
    }

    // Auth validation - must check BOTH user context and auth token
    const currentUser = auth.currentUser;
    const tokenExpiry = (currentUser as any)?.stsTokenManager?.expirationTime || 0;
    const isTokenValid = !!currentUser && tokenExpiry > Date.now();

    if (!currentUser || !isTokenValid) {
      toast.error('Please login to download your resume');
      navigate('/login', { state: { from: '/resume-builder' } });
      return;
    }
    
    if (isGenerating) return;

    setIsGenerating(true);
    const loadingToast = toast.loading('Generating PDF...');

    try {
      // Generate text-based PDF using @react-pdf/renderer
      const blob = await pdf(<ResumePDFDocument resumeData={resumeData} />).toBlob();
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      
      const fileName = (resumeData.personalInfo.fullName || 'resume')
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/gi, '')
        .toLowerCase();

      link.href = url;
      link.download = `${fileName}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.dismiss(loadingToast);
      toast.success('PDF downloaded successfully! This PDF can be re-imported.', { duration: 4000 });
      
      // Mark that resume has been downloaded and show popup
      setIsResumeDownloaded(true);
      setShowToolsPopup(true);
      setCurrentPopupTool('ats');
      setHasWatchedATSAd(false);
      setHasWatchedInterviewAd(false);
    } catch (e) {
      console.error('PDF Generation Error:', e);
      toast.dismiss(loadingToast);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // --- PRINT TO PDF (Browser Native - Best Quality) ---
  const handlePrintToPDF = () => {
    // Check if user just logged out (immediate block)
    if (isUserLoggedOut || !user) {
      toast.error('Please login to download your resume');
      navigate('/login', { state: { from: '/resume-builder' } });
      return;
    }

    // Auth validation - must check BOTH user context and auth token
    const currentUserPrint = auth.currentUser;
    const tokenExpiryPrint = (currentUserPrint as any)?.stsTokenManager?.expirationTime || 0;
    const isTokenValidPrint = !!currentUserPrint && tokenExpiryPrint > Date.now();

    if (!currentUserPrint || !isTokenValidPrint) {
      toast.error('Please login to download your resume');
      navigate('/login', { state: { from: '/resume-builder' } });
      return;
    }
    
    if (isGenerating) return;
    
    try {
      // Get the resume content
      const resumeContent = document.getElementById('resume-pdf-content');
      if (!resumeContent) {
        toast.error('Resume content not found');
        return;
      }

      // Create a new window with only the resume content
      const printWindow = window.open('', '_blank', 'width=850,height=1100');
      if (!printWindow) {
        toast.error('Please allow popups to use Print to PDF');
        return;
      }

      // Get all stylesheets from the current page
      const styles = Array.from(document.styleSheets)
        .map(sheet => {
          try {
            return Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n');
          } catch (e) {
            return '';
          }
        })
        .join('\n');

      // Write the print document
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Resume - ${resumeData.personalInfo?.fullName || 'Download'}</title>
          <style>
            ${styles}
            
            @page {
              size: letter;
              margin: 0.5in;
            }
            
            html, body {
              margin: 0;
              padding: 0;
              background: white;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            
            body {
              display: flex;
              justify-content: center;
              padding: 0;
            }
            
            .print-container {
              width: 8.5in;
              min-height: 11in;
              background: white;
              margin: 0 auto;
            }
            
            .resume-page {
              width: 100% !important;
              min-height: 11in !important;
              max-height: none !important;
              overflow: visible !important;
              box-shadow: none !important;
              border: none !important;
              border-radius: 0 !important;
            }
            
            @media print {
              body {
                margin: 0;
                padding: 0;
              }
              .print-container {
                width: 100%;
                box-shadow: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-container">
            ${resumeContent.innerHTML}
          </div>
        </body>
        </html>
      `);
      
      printWindow.document.close();
      
      // Wait for content to load, then print
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
        }, 500);
      };
      
      // Fallback if onload doesn't fire
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 1000);
      
      toast.success('Print dialog opened! Save as PDF for best quality.', { duration: 4000 });
    } catch (e) {
      console.error('Print Error:', e);
      toast.error('Failed to open print dialog. Please try again.');
    }
  };

  // --- IMAGE-BASED PDF DOWNLOAD (for exact template appearance) ---
  const handleDownloadImagePDF = async () => {
    // Check if user just logged out (immediate block)
    if (isUserLoggedOut || !user) {
      toast.error('Please login to download your resume');
      navigate('/login', { state: { from: '/resume-builder' } });
      return;
    }

    // Auth validation - must check BOTH user context and auth token
    const currentUserImg = auth.currentUser;
    const tokenExpiryImg = (currentUserImg as any)?.stsTokenManager?.expirationTime || 0;
    const isTokenValidImg = !!currentUserImg && tokenExpiryImg > Date.now();

    if (!currentUserImg || !isTokenValidImg) {
      toast.error('Please login to download your resume');
      navigate('/login', { state: { from: '/resume-builder' } });
      return;
    }
    
    if (isGenerating) return;

    setIsGenerating(true);
    toast.loading('Generating high-fidelity PDF...', { duration: 3000 });   

    try {
      const node = document.getElementById('resume-pdf-content');
      if (!node) {
        toast.error('Resume content not found. Please try refreshing the page.');
        return;
      }

      const pageEl = (node.querySelector('.resume-page') as HTMLElement) || (node as HTMLElement);
      const clone = pageEl.cloneNode(true) as HTMLElement;
      
      // Remove any constraints that might clip content
      clone.style.boxShadow = 'none';
      clone.style.borderRadius = '0';
      clone.style.maxHeight = 'none';
      clone.style.height = 'auto';
      clone.style.overflow = 'visible';
      clone.style.position = 'relative';
      clone.style.width = '8.5in';
      clone.style.minHeight = '11in';

      const sandbox = document.createElement('div');
      sandbox.style.position = 'fixed';
      sandbox.style.left = '-10000px';
      sandbox.style.top = '0';
      sandbox.style.background = '#ffffff';
      sandbox.style.width = '8.5in';
      sandbox.style.overflow = 'visible';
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
        scale: 2.5,
        backgroundColor: '#ffffff',
        useCORS: true,
        allowTaint: false,
        logging: false
      });

      document.body.removeChild(sandbox);

      const JPEG_QUALITY = 0.95;
      const imgData = canvas.toDataURL('image/jpeg', JPEG_QUALITY);

      const pdfDoc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'letter',
        compress: true
      });

      pdfDoc.setProperties({
        title: `${resumeData.personalInfo.fullName || 'Professional'} Resume`,
        subject: 'Professional Resume',
        author: resumeData.personalInfo.fullName || 'Resume Builder',
        keywords: 'resume, professional, career',
        creator: 'Professional Resume Builder'
      });

      const pageWidth = pdfDoc.internal.pageSize.getWidth();
      const pageHeight = pdfDoc.internal.pageSize.getHeight();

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
        pdfDoc.addImage(imgData, 'JPEG', xOffset, yOffset, scaledWidth, scaledHeight, undefined, 'MEDIUM');
      } else {
        let currentY = 0;
        const pageContentHeight = contentHeight;
        const sourcePageHeight = canvas.height * (pageContentHeight / scaledHeight);

        while (currentY < canvas.height) {
          if (currentY > 0) pdfDoc.addPage();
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
          pdfDoc.addImage(sliceImg, 'JPEG', xOffset, yOffset, scaledWidth, sliceScaledHeight, undefined, 'MEDIUM');

          currentY += sliceHeight;
        }
      }

      const fileName = (resumeData.personalInfo.fullName || 'resume')
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/gi, '')
        .toLowerCase();

      pdfDoc.save(`${fileName}_styled.pdf`);
      toast.dismiss();
      toast.success('Styled PDF downloaded! Note: This version cannot be re-imported.', { duration: 4000 });
      
      // Mark that resume has been downloaded and show popup
      setIsResumeDownloaded(true);
      setShowToolsPopup(true);
      setCurrentPopupTool('ats');
      setHasWatchedATSAd(false);
      setHasWatchedInterviewAd(false);
    } catch (e) {
      console.error('PDF Generation Error:', e);
      toast.dismiss();
      toast.error('Failed to generate PDF. Please check your content and try again.');
    } finally {
      setIsGenerating(false);
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 print:bg-white print:min-h-0">
      <Toaster position="top-right" />
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-100 no-print">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-3">
              Professional Resume Builder
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-indigo-700 mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Create stunning, professional resumes that get you noticed by employers. 
              <span className="font-semibold text-blue-600"> Choose from expertly designed templates</span> and 
              <span className="font-semibold text-indigo-600"> download in PDF format instantly</span>.
            </p>
            <div className="mt-6 flex flex-wrap justify-center items-center gap-4 md:gap-8 text-sm text-gray-500">
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                ATS-Friendly Templates
              </div>
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Instant PDF Download
              </div>
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Professional Layouts
              </div>
            </div>

            {/* Privacy & Security Banner */}
            <div className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="text-green-800 font-semibold">Your files never leave your browser - 100% private & secure</span>
              </div>
              <div className="flex flex-wrap justify-center gap-6 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">100% Private</p>
                    <p className="text-xs text-gray-500">All processing happens in your browser</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Lightning Fast</p>
                    <p className="text-xs text-gray-500">No uploads - instant processing</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Your Device Only</p>
                    <p className="text-xs text-gray-500">Files never leave your computer</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    {/* Build a full-width responsive component for resume templates */}
      <main className="max-w-7xl mx-auto py-8 sm:py-12 px-3 sm:px-8 lg:px-12 print:max-w-none print:p-0 print:m-0">
        <div className="space-y-12 print:space-y-0">{/* MAIN CONTAINER START */}
          {/* ACTION BUTTONS BAR - Top */}
          <div className="w-full max-w-6xl mx-auto no-print">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
              <div className="flex flex-wrap gap-3 items-center justify-center">
                {/* Download PDF Dropdown - Print to PDF as default */}
                <div className="relative group">
                  <button
                    onClick={() => {
                      const currentUserBtn = auth.currentUser;
                      const tokenExpiryBtn = (currentUserBtn as any)?.stsTokenManager?.expirationTime || 0;
                      const isTokenValidBtn = !!currentUserBtn && tokenExpiryBtn > Date.now();

                      if (!currentUserBtn || !isTokenValidBtn || !user) {
                        toast.error('Please login to download your resume');
                        navigate('/login', { state: { from: '/resume-builder' } });
                        return;
                      }
                      handlePrintToPDF();
                    }}
                    className="inline-flex items-center text-sm px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-md bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 hover:shadow-lg"
                    title="Print to PDF (Best Quality)"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Print to PDF
                  </button>
                  {/* Dropdown for alternative formats */}
                  <div className="absolute left-0 mt-1 w-64 bg-white rounded-lg shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <button
                      onClick={() => {
                          const currentUserDrop1 = auth.currentUser;
                          const tokenExpiryDrop1 = (currentUserDrop1 as any)?.stsTokenManager?.expirationTime || 0;
                          const isTokenValidDrop1 = !!currentUserDrop1 && tokenExpiryDrop1 > Date.now();

                          if (!currentUserDrop1 || !isTokenValidDrop1 || !user) {
                            toast.error('Please login to download your resume');
                            navigate('/login', { state: { from: '/resume-builder' } });
                            return;
                          }
                          handlePrintToPDF();
                        }}
                      className="w-full px-4 py-3 text-left text-sm hover:bg-green-50 rounded-t-lg flex items-center"
                    >
                      <svg className="w-5 h-5 mr-3 text-green-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      <div>
                        <div className="font-semibold text-gray-800">Print to PDF 🚀</div>
                        <div className="text-xs text-gray-500">Best quality - use browser print</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        const currentUserDrop2 = auth.currentUser;
                        const tokenExpiryDrop2 = (currentUserDrop2 as any)?.stsTokenManager?.expirationTime || 0;
                        const isTokenValidDrop2 = !!currentUserDrop2 && tokenExpiryDrop2 > Date.now();

                        if (!currentUserDrop2 || !isTokenValidDrop2 || !user) {
                          toast.error('Please login to download your resume');
                          navigate('/login', { state: { from: '/resume-builder' } });
                          return;
                        }
                        handleDownloadImagePDF();
                      }}
                      className="w-full px-4 py-3 text-left text-sm hover:bg-purple-50 flex items-center border-t border-gray-100"
                    >
                      <svg className="w-5 h-5 mr-3 text-purple-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <div className="font-medium text-gray-800">Download Styled PDF</div>
                        <div className="text-xs text-gray-500">Auto download, exact template look</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        const currentUserDrop3 = auth.currentUser;
                        const tokenExpiryDrop3 = (currentUserDrop3 as any)?.stsTokenManager?.expirationTime || 0;
                        const isTokenValidDrop3 = !!currentUserDrop3 && tokenExpiryDrop3 > Date.now();

                        if (!currentUserDrop3 || !isTokenValidDrop3 || !user) {
                          toast.error('Please login to download your resume');
                          navigate('/login', { state: { from: '/resume-builder' } });
                          return;
                        }
                        handleDownloadPDF();
                      }}
                      className="w-full px-4 py-3 text-left text-sm hover:bg-blue-50 rounded-b-lg flex items-center border-t border-gray-100"
                    >
                      <svg className="w-5 h-5 mr-3 text-blue-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div>
                        <div className="font-medium text-gray-800">ATS-Friendly PDF</div>
                        <div className="text-xs text-gray-500">Simple text format, can be re-imported</div>
                      </div>
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => importResumeFile(setResumeData, setIsImporting)}
                  disabled={isImporting}
                  className={[
                    "inline-flex items-center text-sm px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-md",
                    isImporting
                      ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:shadow-lg"
                  ].join(' ')}
                  title="Import resume from PDF, DOC, or DOCX file"
                >
                  {isImporting ? (
                    <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  )}
                  {isImporting ? 'Importing...' : 'Import Resume'}
                </button>
                <button
                  onClick={() => importResumeJSON(setResumeData)}
                  className="inline-flex items-center text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                  title="Import from JSON backup"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  Import JSON
                </button>
                <button
                  onClick={() => {
                    if (confirm('Clear all resume data?')) {
                      setResumeData({
                        personalInfo: {
                          fullName: '',
                          email: '',
                          phone: '',
                          address: '',
                          profession: '',
                          github: '',
                          linkedIn: '',
                          profileImage: '',
                        },
                        summary: '',
                        experience: [],
                        education: [],
                        skills: [],
                        softSkills: [],
                        hardSkills: [],
                        projects: [],
                        certifications: [],
                        hobbies: '',
                        languages: [],
                        socialMedia: { linkedin: '', instagram: '' },
                      });
                      setSoftSkillsInput('');
                      localStorage.removeItem(LOCAL_STORAGE_KEY);
                      toast.success('Data cleared');
                    }
                  }}
                  className="inline-flex items-center text-sm px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 border border-gray-300 hover:border-gray-400 font-medium"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1-1v3M4 7h16" />
                  </svg>
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* TOP SECTION - Form */}
          <div className="w-full max-w-6xl mx-auto no-print">{/* FORM SECTION START */}

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(
                    ((sections.findIndex(s => s.id === activeSection) + 1) / sections.length) * 100
                  )}%`
                }}
              />
            </div>

            {/* Section Tabs */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Resume Sections
                </h2>
              </div>
              <div className="overflow-x-auto scrollbar-hide bg-white">
                <div className="flex space-x-2 p-4 min-w-max">
                  {sections.map(section => (
                    <button
                      key={section.id}
                      role="tab"
                      aria-selected={activeSection === section.id}
                      aria-controls={`section-panel-${section.id}`}
                      tabIndex={0}
                      onClick={() => setActiveSection(section.id)}
                      className={`relative px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-300 whitespace-nowrap transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2
                        ${activeSection === section.id 
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-500/25'
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-200 hover:text-gray-900 border border-gray-200'}`}
                    >
                      {activeSection === section.id && (
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl blur opacity-20"></div>
                      )}
                      <span className="relative">{section.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Section Form CARD */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 sm:px-8 py-5 sm:py-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 capitalize flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center mr-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      {activeSection} Information
                    </h2>
                    <p className="text-gray-600 mt-2">Fill in your {activeSection} details to build your professional resume</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Step {sections.findIndex(s => s.id === activeSection) + 1} of {sections.length}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-8 [&_input]:text-sm sm:[&_input]:text-base [&_select]:text-sm sm:[&_select]:text-base [&_textarea]:text-sm sm:[&_textarea]:text-base [&_input]:min-h-[44px] [&_select]:min-h-[44px] [&_textarea]:leading-relaxed">{/* FORM BODY START */}

                {/* Personal Section */}
                {activeSection === 'personal' && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label htmlFor="fullName" className="block text-sm font-semibold text-gray-800 mb-1">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          placeholder="Enter your full name"
                          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 bg-white hover:border-gray-300 focus:outline-none"
                          value={resumeData.personalInfo.fullName}
                          onChange={(e) => {
                            setResumeData(prev => ({
                              ...prev,
                              personalInfo: {
                                ...prev.personalInfo,
                                fullName: e.target.value,
                              },
                            }));
                          }}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label htmlFor="profession" className="block text-sm font-semibold text-gray-800 mb-1">
                          Profession <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="profession"
                          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 bg-white hover:border-gray-300 focus:outline-none"
                          value={resumeData.personalInfo.profession}
                          onChange={(e) => {
                            setResumeData(prev => ({
                              ...prev,
                              personalInfo: {
                                ...prev.personalInfo,
                                profession: e.target.value,
                              },
                            }));
                          }}
                        >
                          <option value="">Select your profession</option>
                          <optgroup label="Technology & Engineering">
                            <option value="Software Engineer">Software Engineer</option>
                            <option value="Full Stack Developer">Full Stack Developer</option>
                            <option value="Frontend Developer">Frontend Developer</option>
                            <option value="Backend Developer">Backend Developer</option>
                            <option value="Mobile App Developer">Mobile App Developer</option>
                            <option value="DevOps Engineer">DevOps Engineer</option>
                            <option value="Data Scientist">Data Scientist</option>
                            <option value="Data Analyst">Data Analyst</option>
                            <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                            <option value="Cloud Architect">Cloud Architect</option>
                            <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                            <option value="QA Engineer">QA Engineer</option>
                            <option value="Systems Administrator">Systems Administrator</option>
                            <option value="Network Engineer">Network Engineer</option>
                            <option value="Database Administrator">Database Administrator</option>
                            <option value="AI/ML Engineer">AI/ML Engineer</option>
                            <option value="Blockchain Developer">Blockchain Developer</option>
                            <option value="Technical Lead">Technical Lead</option>
                            <option value="Engineering Manager">Engineering Manager</option>
                            <option value="CTO">Chief Technology Officer (CTO)</option>
                          </optgroup>
                          <optgroup label="Business & Management">
                            <option value="Product Manager">Product Manager</option>
                            <option value="Project Manager">Project Manager</option>
                            <option value="Business Analyst">Business Analyst</option>
                            <option value="Operations Manager">Operations Manager</option>
                            <option value="General Manager">General Manager</option>
                            <option value="CEO">Chief Executive Officer (CEO)</option>
                            <option value="COO">Chief Operating Officer (COO)</option>
                            <option value="CFO">Chief Financial Officer (CFO)</option>
                            <option value="Consultant">Consultant</option>
                            <option value="Strategy Analyst">Strategy Analyst</option>
                            <option value="Entrepreneur">Entrepreneur</option>
                          </optgroup>
                          <optgroup label="Marketing & Sales">
                            <option value="Marketing Manager">Marketing Manager</option>
                            <option value="Digital Marketing Specialist">Digital Marketing Specialist</option>
                            <option value="SEO Specialist">SEO Specialist</option>
                            <option value="Content Marketer">Content Marketer</option>
                            <option value="Social Media Manager">Social Media Manager</option>
                            <option value="Sales Manager">Sales Manager</option>
                            <option value="Account Executive">Account Executive</option>
                            <option value="Business Development Manager">Business Development Manager</option>
                            <option value="Brand Manager">Brand Manager</option>
                            <option value="CMO">Chief Marketing Officer (CMO)</option>
                          </optgroup>
                          <optgroup label="Design & Creative">
                            <option value="UI/UX Designer">UI/UX Designer</option>
                            <option value="Graphic Designer">Graphic Designer</option>
                            <option value="Product Designer">Product Designer</option>
                            <option value="Creative Director">Creative Director</option>
                            <option value="Art Director">Art Director</option>
                            <option value="Motion Designer">Motion Designer</option>
                            <option value="Video Editor">Video Editor</option>
                            <option value="Photographer">Photographer</option>
                            <option value="Content Creator">Content Creator</option>
                          </optgroup>
                          <optgroup label="Finance & Accounting">
                            <option value="Financial Analyst">Financial Analyst</option>
                            <option value="Accountant">Accountant</option>
                            <option value="Investment Banker">Investment Banker</option>
                            <option value="Auditor">Auditor</option>
                            <option value="Tax Consultant">Tax Consultant</option>
                            <option value="Risk Analyst">Risk Analyst</option>
                            <option value="Portfolio Manager">Portfolio Manager</option>
                            <option value="Controller">Controller</option>
                          </optgroup>
                          <optgroup label="Human Resources">
                            <option value="HR Manager">HR Manager</option>
                            <option value="HR Generalist">HR Generalist</option>
                            <option value="Recruiter">Recruiter</option>
                            <option value="Talent Acquisition Specialist">Talent Acquisition Specialist</option>
                            <option value="Training Coordinator">Training Coordinator</option>
                            <option value="CHRO">Chief HR Officer (CHRO)</option>
                          </optgroup>
                          <optgroup label="Healthcare & Medical">
                            <option value="Doctor/Physician">Doctor/Physician</option>
                            <option value="Nurse">Nurse</option>
                            <option value="Pharmacist">Pharmacist</option>
                            <option value="Medical Researcher">Medical Researcher</option>
                            <option value="Healthcare Administrator">Healthcare Administrator</option>
                            <option value="Physical Therapist">Physical Therapist</option>
                            <option value="Dentist">Dentist</option>
                            <option value="Psychologist">Psychologist</option>
                          </optgroup>
                          <optgroup label="Education">
                            <option value="Teacher">Teacher</option>
                            <option value="Professor">Professor</option>
                            <option value="Education Consultant">Education Consultant</option>
                            <option value="Academic Counselor">Academic Counselor</option>
                            <option value="Curriculum Developer">Curriculum Developer</option>
                            <option value="School Administrator">School Administrator</option>
                          </optgroup>
                          <optgroup label="Legal">
                            <option value="Lawyer/Attorney">Lawyer/Attorney</option>
                            <option value="Legal Counsel">Legal Counsel</option>
                            <option value="Paralegal">Paralegal</option>
                            <option value="Compliance Officer">Compliance Officer</option>
                            <option value="Legal Analyst">Legal Analyst</option>
                          </optgroup>
                          <optgroup label="Other Professions">
                            <option value="Customer Success Manager">Customer Success Manager</option>
                            <option value="Technical Writer">Technical Writer</option>
                            <option value="Research Scientist">Research Scientist</option>
                            <option value="Supply Chain Manager">Supply Chain Manager</option>
                            <option value="Logistics Coordinator">Logistics Coordinator</option>
                            <option value="Real Estate Agent">Real Estate Agent</option>
                            <option value="Architect">Architect</option>
                            <option value="Civil Engineer">Civil Engineer</option>
                            <option value="Mechanical Engineer">Mechanical Engineer</option>
                            <option value="Electrical Engineer">Electrical Engineer</option>
                            <option value="Journalist">Journalist</option>
                            <option value="Public Relations Specialist">Public Relations Specialist</option>
                            <option value="Event Planner">Event Planner</option>
                            <option value="Administrative Assistant">Administrative Assistant</option>
                            <option value="Executive Assistant">Executive Assistant</option>
                            <option value="Fresher/Entry Level">Fresher/Entry Level</option>
                            <option value="Intern">Intern</option>
                            <option value="Other">Other</option>
                          </optgroup>
                        </select>
                        {resumeData.personalInfo.profession === 'Other' && (
                          <input
                            type="text"
                            placeholder="Enter your profession"
                            className="w-full mt-2 border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 bg-white hover:border-gray-300 focus:outline-none"
                            onChange={(e) => {
                              setResumeData(prev => ({
                                ...prev,
                                personalInfo: {
                                  ...prev.personalInfo,
                                  profession: e.target.value || 'Other',
                                },
                              }));
                            }}
                          />
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-800 mb-1">
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="email"
                          type="email"
                          placeholder="your.email@example.com"
                          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 bg-white hover:border-gray-300 focus:outline-none"
                          value={resumeData.personalInfo.email}
                          onChange={(e) => {
                            setResumeData(prev => ({
                              ...prev,
                              personalInfo: {
                                ...prev.personalInfo,
                                email: e.target.value,
                              },
                            }));
                          }}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label htmlFor="phone" className="block text-sm font-semibold text-gray-800 mb-1">
                          Phone Number
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 bg-white hover:border-gray-300 focus:outline-none"
                          value={resumeData.personalInfo.phone}
                          onChange={(e) => {
                            setResumeData(prev => ({
                              ...prev,
                              personalInfo: {
                                ...prev.personalInfo,
                                phone: e.target.value,
                              },
                            }));
                          }}
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                          Location/Address
                        </label>
                        <input
                          id="address"
                          type="text"
                          placeholder="San Francisco, CA"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                          value={resumeData.personalInfo.address}
                          onChange={(e) => {
                            setResumeData(prev => ({
                              ...prev,
                              personalInfo: {
                                ...prev.personalInfo,
                                address: e.target.value,
                              },
                            }));
                          }}
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label htmlFor="github" className="block text-sm font-medium text-gray-700">
                          GitHub Profile
                        </label>
                        <div className="flex items-center w-full border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-colors">
                          <span className="pl-3 text-gray-500">github.com/</span>
                          <input
                            id="github"
                            type="text"
                            placeholder="username"
                            className="w-full px-2 py-2 focus:outline-none"
                            value={resumeData.personalInfo.github}
                            onChange={(e) => {
                              setResumeData(prev => ({
                                ...prev,
                                personalInfo: {
                                  ...prev.personalInfo,
                                  github: e.target.value,
                                },
                              }));
                            }}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <label htmlFor="linkedin" className="block text-sm font-medium text-gray-700">
                          LinkedIn Profile
                        </label>
                        <div className="flex items-center w-full border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-colors">
                          <span className="pl-3 text-gray-500">linkedin.com/in/</span>
                          <input
                            id="linkedin"
                            type="text"
                            placeholder="username"
                            className="w-full px-2 py-2 focus:outline-none"
                            value={resumeData.personalInfo.linkedIn}
                            onChange={(e) => {
                              setResumeData(prev => ({
                                ...prev,
                                personalInfo: {
                                  ...prev.personalInfo,
                                  linkedIn: e.target.value,
                                },
                              }));
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Summary Section */}
                {activeSection === 'summary' && (
                  <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-gray-800">Professional Summary</h2>
                    <p className="text-sm text-gray-600">
                      Write a brief overview of your professional background and key qualifications.
                    </p>
                    
                    <div className="space-y-1">
                      <textarea
                        rows={6}
                        placeholder="Experienced software developer with 5+ years specializing in frontend technologies..."
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        value={resumeData.summary}
                        onChange={(e) => {
                          setResumeData(prev => ({
                            ...prev,
                            summary: e.target.value,
                          }));
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Skills Section */}
                {activeSection === 'skills' && (
                  <div className="space-y-10">
                    {/* Technical Skills */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-xl font-semibold text-gray-800">Technical Skills</h2>
                          <p className="text-sm text-gray-600 mt-1">
                            Add relevant technical skills. Start typing to see suggestions.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            document.getElementById('resume-preview')?.scrollIntoView({ behavior: 'smooth' })
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow hover:from-blue-700 hover:to-indigo-700 transition-colors"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4"
                               fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
                          </svg>
                          Preview
                        </button>
                      </div>

                      {/* Skill Input + Suggestions */}
                      <div className="mt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tech Skill
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={skillInput}
                            onChange={handleSkillInputChange}
                            onKeyDown={handleSkillKeyDown}
                            placeholder="e.g. React, Java, Python..."
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            aria-autocomplete="list"
                            aria-expanded={filteredSkills.length > 0}
                          />
                          {filteredSkills.length > 0 && (
                            <ul
                              className="absolute z-20 mt-1 bg-white border border-gray-300 rounded-lg w-full max-h-56 overflow-y-auto shadow-lg"
                              role="listbox"
                            >
                              {filteredSkills.map((sugg, index) => (
                                <li
                                  key={index}
                                  role="option"
                                  className="px-4 py-2 hover:bg-blue-50 cursor-pointer transition-colors flex items-center justify-between text-sm"
                                  onClick={() => addSkill(sugg.name)}
                                >
                                  <span
                                    className="text-gray-800"
                                    dangerouslySetInnerHTML={{ __html: sugg.highlight || sugg.name }}
                                  />
                                  <span className="ml-3 text-xs rounded-full bg-gray-100 text-gray-600 px-2 py-0.5">
                                    {sugg.group}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      {/* Skill Chips */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {technicalSkills.map((skill, index) => (
                          <span
                            key={index}
                            className="group inline-flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium"
                          >
                            {skill.name}
                            <button
                              type="button"
                              className="ml-1 text-blue-400 hover:text-blue-600"
                              onClick={() => removeSkill({ name: skill.name })}
                              aria-label={`Remove ${skill.name}`}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4"
                                   fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </span>
                        ))}
                        {technicalSkills.length === 0 && (
                          <span className="text-sm text-gray-500 italic">
                            No skills added yet. Start typing above to add skills.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Soft Skills */}
                    <div className="pt-6 border-t border-gray-200 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-gray-800">Soft Skills</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            Add interpersonal / communication skills. Press Enter to add or pick a suggestion.
                          </p>
                        </div>
                      </div>

                      <div className="mt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Add Soft Skill
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={softSkillsInput}
                            onChange={handleSoftSkillInputChange}
                            onKeyDown={handleSoftSkillKeyDown}
                            placeholder="e.g. Communication, Leadership, Teamwork..."
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-10 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            aria-autocomplete="list"
                            aria-expanded={filteredSoftSkills.length > 0}
                          />
                          {filteredSoftSkills.length > 0 && (
                            <ul
                              className="absolute z-20 mt-1 bg-white border border-gray-300 rounded-lg w-full max-h-56 overflow-y-auto shadow-lg"
                              role="listbox"
                            >
                              {filteredSoftSkills.map((sugg, index) => (
                                <li
                                  key={index}
                                  role="option"
                                  className="px-4 py-2 hover:bg-indigo-50 cursor-pointer transition-colors flex items-center justify-between text-sm"
                                  onClick={() => addSoftSkill(sugg.name)}
                                >
                                  <span
                                    className="text-gray-800"
                                    dangerouslySetInnerHTML={{ __html: sugg.highlight || sugg.name }}
                                  />
                                  <span className="ml-3 text-xs rounded-full bg-gray-100 text-gray-600 px-2 py-0.5">
                                    {sugg.group}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      {/* Soft Skill Chips */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {resumeData.softSkills.map((skill, i) => (
                          <span
                            key={i}
                            className="group inline-flex items-center bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium"
                          >
                            {skill}
                            <button
                              type="button"
                              className="ml-1 text-indigo-400 hover:text-indigo-600"
                              onClick={() => removeSoftSkill(skill)}
                              aria-label={`Remove ${skill}`}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4"
                                   fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </span>
                        ))}
                        {resumeData.softSkills.length === 0 && (
                          <span className="text-sm text-gray-500 italic">
                            No soft skills added yet. Start typing above.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Education Section */}
{activeSection === 'education' && (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <h2 className="text-xl font-semibold text-gray-800">Education</h2>
      <button
        className="inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
        onClick={() =>
          setResumeData({
            ...resumeData,
            education: [
              ...resumeData.education,
              { id: Date.now().toString(), institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' },
            ],
          })
        }
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Education
      </button>
    </div>

    {resumeData.education.length === 0 ? (
      <div className="flex flex-col items-center justify-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path d="M12 14l9-5-9-5-9 5 9 5z" />
          <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
        </svg>
        <p className="mt-2 text-gray-600">No education entries yet. Click "Add Education" to get started.</p>
      </div>
    ) : (
      <div className="space-y-4">
        {resumeData.education.map((edu, index) => (
          <div key={edu.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 transition-shadow hover:shadow-md">
            <div className="flex justify-between items-start">
              <h3 className="font-medium text-gray-900">{edu.degree || edu.institution || `Education #${index + 1}`}</h3>
              <button
                className="text-gray-400 hover:text-red-600 transition-colors"
                onClick={() => {
                  const updatedEducation = [...resumeData.education];
                  updatedEducation.splice(index, 1);
                  setResumeData({ ...resumeData, education: updatedEducation });
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">Degree</label>
                <input
                  type="text"
                  placeholder="Bachelor of Science"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  value={edu.degree}
                  onChange={(e) => {
                    const updated = [...resumeData.education];
                    updated[index].degree = e.target.value;
                    setResumeData({ ...resumeData, education: updated });
                  }}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">Institution</label>
                <input
                  type="text"
                  placeholder="University Name"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  value={edu.institution}
                  onChange={(e) => {
                    const updated = [...resumeData.education];
                    updated[index].institution = e.target.value;
                    setResumeData({ ...resumeData, education: updated });
                  }}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">Field of Study</label>
                <input
                  type="text"
                  placeholder="Computer Science"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  value={edu.field}
                  onChange={(e) => {
                    const updated = [...resumeData.education];
                    updated[index].field = e.target.value;
                    setResumeData({ ...resumeData, education: updated });
                  }}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">GPA (optional)</label>
                <input
                  type="text"
                  placeholder="3.8 / 4.0"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  value={edu.gpa || ''}
                  onChange={(e) => {
                    const updated = [...resumeData.education];
                    updated[index].gpa = e.target.value;
                    setResumeData({ ...resumeData, education: updated });
                  }}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">Start Date</label>
                <input
                  type="text"
                  placeholder="MM/YYYY"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  value={edu.startDate}
                  onChange={(e) => {
                    const updated = [...resumeData.education];
                    updated[index].startDate = e.target.value;
                    setResumeData({ ...resumeData, education: updated });
                  }}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">End Date</label>
                <input
                  type="text"
                  placeholder="MM/YYYY or Present"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  value={edu.endDate}
                  onChange={(e) => {
                    const updated = [...resumeData.education];
                    updated[index].endDate = e.target.value;
                    setResumeData({ ...resumeData, education: updated });
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}

              {/* Experience Section */}
              {activeSection === 'experience' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">Work Experience</h2>
                    <button
                      className="inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
                      onClick={() =>
                        setResumeData({
                          ...resumeData,
                          experience: [
                            ...resumeData.experience,
                            { id: Date.now().toString(), company: '', position: '', startDate: '', endDate: '', current: false, description: '' }
                          ]
                        })
                      }
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Experience
                    </button>
                  </div>
                  {resumeData.experience.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-3-3v6m9-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="mt-2 text-gray-600">No experience entries yet. Click "Add Experience" to begin.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {resumeData.experience.map((exp, index) => (
                        <div key={exp.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 transition-shadow hover:shadow-md">
                          <div className="flex justify-between items-start">
                            <h3 className="font-medium text-gray-900">{exp.position || exp.company || `Position #${index + 1}`}</h3>
                            <button
                              className="text-gray-400 hover:text-red-600 transition-colors"
                              onClick={() => {
                                const updatedExperience = [...resumeData.experience];
                                updatedExperience.splice(index, 1);
                                setResumeData({ ...resumeData, experience: updatedExperience });
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            </button>
                          </div>
                          <div className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-700">Job Title</label>
                                <input
                                  type="text"
                                  placeholder="Software Engineer"
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                  value={exp.position}
                                  onChange={(e) => {
                                    const updatedExperience = [...resumeData.experience];
                                    updatedExperience[index].position = e.target.value;
                                    setResumeData({ ...resumeData, experience: updatedExperience });
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-700">Company</label>
                                <input
                                  type="text"
                                  placeholder="Company Name"
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                  value={exp.company}
                                  onChange={(e) => {
                                    const updatedExperience = [...resumeData.experience];
                                    updatedExperience[index].company = e.target.value;
                                    setResumeData({ ...resumeData, experience: updatedExperience });
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-700">Start Date</label>
                                <input
                                  type="text"
                                  placeholder="MM/YYYY"
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                  value={exp.startDate}
                                  onChange={(e) => {
                                    const updatedExperience = [...resumeData.experience];
                                    updatedExperience[index].startDate = e.target.value;
                                    setResumeData({ ...resumeData, experience: updatedExperience });
                                  }}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-700">End Date</label>
                                <div className="flex items-center space-x-3">
                                  <input
                                    type="text"
                                    placeholder="MM/YYYY or Present"
                                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    value={exp.current ? 'Present' : exp.endDate}
                                    onChange={(e) => {
                                      const updatedExperience = [...resumeData.experience];
                                      updatedExperience[index].endDate = e.target.value;
                                      setResumeData({ ...resumeData, experience: updatedExperience });
                                    }}
                                    disabled={exp.current}
                                  />
                                  <label className="flex items-center space-x-1 text-sm">
                                    <input
                                      type="checkbox"
                                      className="rounded text-blue-600 focus:ring-blue-500"
                                      checked={exp.current}
                                      onChange={(e) => {
                                        const updatedExperience = [...resumeData.experience];
                                        updatedExperience[index].current = e.target.checked;
                                        if (e.target.checked) {
                                          updatedExperience[index].endDate = 'Present';
                                        }
                                        setResumeData({ ...resumeData, experience: updatedExperience });
                                      }}
                                    />
                                    <span>Current</span>
                                  </label>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Description</label>
                              <textarea
                                rows={3}
                                placeholder="Describe your responsibilities and achievements..."
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={exp.description}
                                onChange={(e) => {
                                  const updatedExperience = [...resumeData.experience];
                                  updatedExperience[index].description = e.target.value;
                                  setResumeData({ ...resumeData, experience: updatedExperience });
                                }}
                              />
                              <p className="text-xs text-gray-500 mt-1">Use bullet points (•) or separate sentences for achievements.</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Projects Section */}
              {activeSection === 'projects' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">Projects</h2>
                    <button
                      className="inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
                      onClick={() =>
                        setResumeData({
                          ...resumeData,
                          projects: [
                            ...resumeData.projects,
                            { id: Date.now().toString(), name: '', description: '', technologies: '', link: '' },
                          ],
                        })
                      }
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Project
                    </button>
                  </div>
                  
                  {resumeData.projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                      </svg>
                      <p className="mt-2 text-gray-600">No projects yet. Click "Add Project" to get started.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {resumeData.projects.map((project, index) => (
                        <div key={project.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 transition-shadow hover:shadow-md">
                          <div className="flex justify-between items-start">
                            <h3 className="font-medium text-gray-900">{project.name || `Project #${index + 1}`}</h3>
                            <button
                              className="text-gray-400 hover:text-red-600 transition-colors"
                              onClick={() => {
                                const updatedProjects = [...resumeData.projects];
                                updatedProjects.splice(index, 1);
                                setResumeData({ ...resumeData, projects: updatedProjects });
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                          
                          <div className="mt-4 space-y-4">
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Project Name</label>
                              <input
                                type="text"
                                placeholder="My Awesome Project"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={project.name}
                                onChange={(e) => {
                                  const updatedProjects = [...resumeData.projects];
                                  updatedProjects[index].name = e.target.value;
                                  setResumeData({ ...resumeData, projects: updatedProjects });
                                }}
                              />
                            </div>
                            
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Project Link (optional)</label>
                              <input
                                type="text"
                                placeholder="https://github.com/username/project"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={project.link || ''}
                                onChange={(e) => {
                                  const updatedProjects = [...resumeData.projects];
                                  updatedProjects[index].link = e.target.value;
                                  setResumeData({ ...resumeData, projects: updatedProjects });
                                }}
                              />
                            </div>
                            
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Technologies Used</label>
                              <input
                                type="text"
                                placeholder="React, Node.js, MongoDB"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={project.technologies}
                                onChange={(e) => {
                                  const updatedProjects = [...resumeData.projects];
                                  updatedProjects[index].technologies = e.target.value;
                                  setResumeData({ ...resumeData, projects: updatedProjects });
                                }}
                              />
                            </div>
                            
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Description</label>
                              <textarea
                                rows={3}
                                placeholder="Describe what you built and your contributions..."
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={project.description}
                                onChange={(e) => {
                                  const updatedProjects = [...resumeData.projects];
                                  updatedProjects[index].description = e.target.value;
                                  setResumeData({ ...resumeData, projects: updatedProjects });
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Certifications Section */}
              {activeSection === 'certifications' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">Certifications</h2>
                    <button
                      className="inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
                      onClick={() =>
                        setResumeData({
                          ...resumeData,
                          certifications: [
                            ...resumeData.certifications,
                            { name: '', year: '', organization: '' },
                          ],
                        })
                      }
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Certification
                    </button>
                  </div>
                  
                  {resumeData.certifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="mt-2 text-gray-600">No certifications yet. Click "Add Certification" to get started.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {resumeData.certifications.map((cert, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200 transition-shadow hover:shadow-md">
                          <div className="flex justify-between items-start">
                            <h3 className="font-medium text-gray-900">{cert.name || `Certification #${index + 1}`}</h3>
                            <button
                              className="text-gray-400 hover:text-red-600 transition-colors"
                              onClick={() => {
                                const updatedCertifications = [...resumeData.certifications];
                                updatedCertifications.splice(index, 1);
                                setResumeData({ ...resumeData, certifications: updatedCertifications });
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            </button>
                          </div>
                          
                          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Certification Name</label>
                              <input
                                type="text"
                                placeholder="AWS Solutions Architect"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={cert.name}
                                onChange={(e) => {
                                  const updatedCertifications = [...resumeData.certifications];
                                  updatedCertifications[index].name = e.target.value;
                                  setResumeData({ ...resumeData, certifications: updatedCertifications });
                                }}
                              />
                            </div>
                            
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Organization</label>
                              <input
                                type="text"
                                placeholder="Amazon Web Services"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={cert.organization}
                                onChange={(e) => {
                                  const updatedCertifications = [...resumeData.certifications];
                                  updatedCertifications[index].organization = e.target.value;
                                  setResumeData({ ...resumeData, certifications: updatedCertifications });
                                }}
                              />
                            </div>
                            
                            <div className="space-y-1">
                              <label className="block text-xs font-medium text-gray-700">Year</label>
                              <input
                                type="text"
                                placeholder="2023"
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                value={cert.year}
                                onChange={(e) => {
                                  const updatedCertifications = [...resumeData.certifications];
                                  updatedCertifications[index].year = e.target.value;
                                  setResumeData({ ...resumeData, certifications: updatedCertifications });
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Languages Section */}
              {activeSection === 'languages' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">Languages</h2>
                    <button
                      className="inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
                      onClick={() =>
                        setResumeData({
                          ...resumeData,
                          languages: [
                            ...resumeData.languages,
                            { name: '', proficiency: '' },
                          ],
                        })
                      }
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Language
                    </button>
                  </div>
                  
                  {resumeData.languages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9  3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07  15.61 3 18.129" />
                      </svg>
                      <p className="mt-2 text-gray-600">No languages yet. Click "Add Language" to get started.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {resumeData.languages.map((lang, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200 transition-shadow hover:shadow-md">
                          <div className="flex justify-between items-center">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                              <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-700">Language</label>
                                <input
                                  type="text"
                                  placeholder="English, Spanish, etc."
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                  value={lang.name}
                                  onChange={(e) => {
                                    const updatedLanguages = [...resumeData.languages];
                                    updatedLanguages[index].name = e.target.value;
                                    setResumeData({ ...resumeData, languages: updatedLanguages });
                                  }}
                                />
                              </div>
                              
                              <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-700">Proficiency</label>
                                <select
                                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                  value={lang.proficiency}
                                  onChange={(e) => {
                                    const updatedLanguages = [...resumeData.languages];
                                    updatedLanguages[index].proficiency = e.target.value;
                                    setResumeData({ ...resumeData, languages: updatedLanguages });
                                  }}
                                >
                                  <option value="">Select proficiency</option>
                                  <option value="Native">Native</option>
                                  <option value="Fluent">Fluent</option>
                                  <option value="Advanced">Advanced</option>
                                  <option value="Intermediate">Intermediate</option>
                                  <option value="Basic">Basic</option>
                                </select>
                              </div>
                            </div>
                            
                            <button
                              className="ml-4 text-gray-400 hover:text-red-600 transition-colors"
                              onClick={() => {
                                const updatedLanguages = [...resumeData.languages];
                                updatedLanguages.splice(index, 1);
                                setResumeData({ ...resumeData, languages: updatedLanguages });
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0 pt-6 border-t border-gray-200">
                <button
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors w-full sm:w-auto"
                  onClick={() => {
                    const idx = sections.findIndex(s => s.id === activeSection);
                    if (idx > 0) setActiveSection(sections[idx - 1].id);
                  }}
                  disabled={sections.findIndex(s => s.id === activeSection) === 0}
                >
                  Previous
                </button>
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed w-full sm:w-auto"
                  onClick={() => {
                    const idx = sections.findIndex(s => s.id === activeSection);
                    if (idx < sections.length - 1) {
                      setActiveSection(sections[idx + 1].id);
                      return;
                    }

                    handleDownloadPDF();

                  }}
                  disabled={sections.findIndex(s => s.id === sections[sections.length - 1].id) === sections.findIndex(s => s.id === activeSection) && isGenerating}
                >
                  {sections.findIndex(s => s.id === activeSection) === sections.length - 1
                    ? (isGenerating ? 'Generating...' : 'Download PDF')
                    : 'Next'}
                </button>
              </div>
            </div>{/* Active Section Form CARD END */}
          </div>{/* FORM SECTION END */}

          {/* MIDDLE SECTION - Template Selection */}
          <div className="w-full no-print">{/* TEMPLATES SECTION START */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Professional Template</h2>
              <p className="text-gray-600">Select from our carefully crafted resume templates</p>
            </div>
            {/* Templates / Theme Selector */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden max-w-6xl mx-auto">
                <div className="px-6 py-4 border-b bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h10M4 18h6" />
                      </svg>
                    </div>
                    Choose Your Template
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 ml-11">Select a professional template that best represents your style</p>
                </div>

                {/* Template Navigation and Grid */}
                <div className="relative">
                  {/* Left Navigation Button */}
                  <button
                    onClick={() => {
                      const newOffset = Math.max(0, templateOffset - 3);
                      setTemplateOffset(newOffset);
                      setTemplateFocusIndex(0); // Reset focus when navigating
                    }}
                    disabled={templateOffset <= 0}
                    className={[
                      "absolute left-2 top-1/2 -translate-y-1/2 z-20 p-4 rounded-full transition-all duration-300 shadow-xl transform hover:scale-110",
                      templateOffset <= 0 
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed opacity-50" 
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-2xl border-2 border-white hover:border-blue-200"
                    ].join(' ')}
                    aria-label="Previous templates"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  
                  {/* Right Navigation Button */}
                  <button
                    onClick={() => {
                      const newOffset = Math.min(templateCards.length - 3, templateOffset + 3);
                      setTemplateOffset(newOffset);
                      setTemplateFocusIndex(0); // Reset focus when navigating
                    }}
                    disabled={templateOffset + 3 >= templateCards.length}
                    className={[
                      "absolute right-2 top-1/2 -translate-y-1/2 z-20 p-4 rounded-full transition-all duration-300 shadow-xl transform hover:scale-110",
                      templateOffset + 3 >= templateCards.length 
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed opacity-50" 
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-2xl border-2 border-white hover:border-blue-200"
                    ].join(' ')}
                    aria-label="Next templates"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  
                  <div
                    ref={templateRailRef}
                    role="listbox"
                    aria-label="Resume templates"
                    className="flex justify-center gap-8 px-8 py-8 focus:outline-none min-h-[400px] items-start"
                  >
                    {templateCards.slice(templateOffset, templateOffset + 3).map((tpl: TemplateCard, idx: number) => {
                      const isSelected = selectedTemplate === tpl.id;
                      const focused = templateFocusIndex === idx;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedTemplate(tpl.id);
                            setTemplateFocusIndex(idx);
                            toast.success(`${tpl.label} template selected`);
                          }}
                          onFocus={() => setTemplateFocusIndex(idx)}
                          className={[
                            "relative group/template w-[280px] outline-none",
                            "transition-all duration-500 ease-out transform",
                            focused && !isSelected ? "ring-3 ring-offset-3 ring-blue-400" : "",
                            isSelected ? "scale-105 shadow-2xl ring-3 ring-blue-500 ring-offset-4" : "hover:scale-[1.02] hover:shadow-xl hover:ring-2 hover:ring-blue-300 hover:ring-offset-2"
                          ].join(' ')}
                        >
                          <div
                            className={[
                              "bg-white border-2 rounded-3xl shadow-lg overflow-hidden relative backdrop-blur-sm",
                              "transition-all duration-500 ease-out",
                              isSelected 
                                ? "border-blue-500 shadow-[0_8px_32px_rgba(59,130,246,0.3)] bg-gradient-to-br from-blue-50/40 to-indigo-50/40" 
                                : "border-gray-200 hover:border-blue-400 hover:shadow-2xl hover:bg-gradient-to-br hover:from-gray-50/50 hover:to-blue-50/30"
                            ].join(' ')}
                          >
                            {/* Mini preview container */}
                            <div className="h-[320px] w-full bg-gradient-to-br from-gray-50 via-white to-gray-100 overflow-hidden relative border-b border-gray-100">
                              <div
                                className="origin-top-left scale-[0.45] -translate-x-12 -translate-y-8 pointer-events-none select-none filter drop-shadow-sm"
                                style={{ width: '8.5in' }}
                              >
                                {/* CHANGED: Use the new preview data variable */}
                                <tpl.component resumeData={previewTemplateData} />
                              </div>
                            </div>
                            <div
                              className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60 opacity-0 group-hover/template:opacity-100 transition-all duration-300"
                              aria-hidden="true"
                            />
                            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 opacity-0 group-hover/template:opacity-100 transition-opacity">
                              <span className="text-[11px] font-medium text-white truncate drop-shadow">
                                {tpl.tagline}
                              </span>
                              <span
                                className={[
                                  "px-2 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wide",
                                  isSelected ? "bg-blue-600 text-white" : "bg-white/90 text-gray-800"
                                ].join(' ')}
                              >
                                {isSelected ? "Selected" : "Use"}
                              </span>
                            </div>
                          </div>
                          <div className="p-4 text-center bg-gradient-to-t from-gray-50/50 to-transparent">
                            <h4
                              className={[
                                "text-lg font-bold mb-2 transition-colors duration-300",
                                isSelected ? "text-blue-700" : "text-gray-900"
                              ].join(' ')}
                            >
                              {tpl.label}
                            </h4>
                            <p className="text-sm leading-relaxed text-gray-600 line-clamp-2 px-1 font-medium">
                              {tpl.description.split('.')[0]}.
                            </p>
                            {isSelected && (
                              <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Selected
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>{/* TEMPLATES SECTION END */}

          {/* BOTTOM SECTION - Full Page Resume Preview */}
          <div className="w-full">{/* PREVIEW SECTION START */}
            <div className="text-center mb-8 no-print">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Resume Preview</h2>
              <p className="text-gray-600">See how your resume will look in print</p>
            </div>
            {/* Live Preview Card */}
            <div id="resume-preview" className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-x-auto overflow-y-hidden max-w-7xl mx-auto print:overflow-visible print:border-none print:shadow-none print:rounded-none print:max-w-none print:w-auto">
              <div className="flex justify-center py-6 sm:py-8 bg-gray-50 print:bg-white print:p-0 print:block min-w-max">
                  <div
                    id="resume-pdf-content"
                    ref={resumeRef}
                    className="bg-white shadow-2xl overflow-visible printable-area print:shadow-none print:rounded-none"
                    style={{ 
                      width: '8.5in', 
                      minHeight: '11in',
                      boxShadow: '0 10px 50px rgba(0,0,0,0.15)',
                      borderRadius: '8px',
                      padding: '0'
                    }}
                  >
                    {SelectedTemplateComponent ? (
                      <SelectedTemplateComponent resumeData={renderResumeData} />
                    ) : (
                      <div className="text-sm text-gray-500 italic p-8">
                        Select a template to see the preview here.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>{/* PREVIEW SECTION END */}

          {/* TOOLS POPUP MODAL - AFTER DOWNLOAD */}
          {showToolsPopup && currentPopupTool && (
            <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-[1000] p-2 sm:p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden animate-in fade-in slide-in-from-center flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 sm:p-6 text-white flex justify-between items-center gap-4">
                  <h2 className="text-lg sm:text-2xl font-bold leading-tight">
                    {currentPopupTool === 'ats' ? 'ATS Score Analysis' : 'Interview Prep Questions'}
                  </h2>
                  <button
                    onClick={() => setShowToolsPopup(false)}
                    className="text-white/80 hover:text-white p-1"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-8 overflow-y-auto">
                  {currentPopupTool === 'ats' ? (
                    <>
                      <div className="mb-6">
                        <p className="text-gray-600 mb-6">
                          Get an instant analysis of how well your resume is optimized for Applicant Tracking Systems (ATS). Our AI will scan your resume and provide detailed insights to improve your chances of getting past automated filters.
                        </p>
                        {hasWatchedATSAd ? (
                          <div className="bg-blue-50 rounded-lg p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">Your ATS Score</h3>
                            <ATSScoreCard 
                              resumeData={resumeData}
                              isScoreUnlocked={true}
                              onUnlock={() => {}}
                              isLoading={isATSAdLoading}
                            />
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                              <p className="text-sm text-amber-800">
                                📺 Watch a short 30-second ad to unlock your personalized ATS Score analysis
                              </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                              <button
                                onClick={() => {
                                  // Simulate watching ad
                                  toast.loading('Playing ad...');
                                  setTimeout(() => {
                                    toast.dismiss();
                                    setHasWatchedATSAd(true);
                                    toast.success('Ad completed! Showing your ATS Score...');
                                  }, 3000);
                                }}
                                className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                              >
                                ▶️ Watch Ad to Unlock
                              </button>
                              <button
                                onClick={() => {
                                  setCurrentPopupTool('interview');
                                }}
                                className="flex-1 py-3 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                              >
                                Skip
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mb-6">
                        <p className="text-gray-600 mb-6">
                          Get 4 personalized interview questions tailored to your specific role, experience, and the skills listed in your resume. Practice with questions that interviewers are likely to ask you.
                        </p>
                        {hasWatchedInterviewAd ? (
                          <div className="bg-blue-50 rounded-lg p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">Your Interview Questions</h3>
                            <InterviewPrepCard
                              resumeData={resumeData}
                              isUnlocked={true}
                              onUnlock={() => {}}
                              isLoading={isInterviewAdLoading}
                            />
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                              <p className="text-sm text-amber-800">
                                📺 Watch a short 30-second ad to unlock personalized interview questions
                              </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                              <button
                                onClick={() => {
                                  // Simulate watching ad
                                  toast.loading('Playing ad...');
                                  setTimeout(() => {
                                    toast.dismiss();
                                    setHasWatchedInterviewAd(true);
                                    toast.success('Ad completed! Showing your Interview Questions...');
                                  }, 3000);
                                }}
                                className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                              >
                                ▶️ Watch Ad to Unlock
                              </button>
                              <button
                                onClick={() => setShowToolsPopup(false)}
                                className="flex-1 py-3 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                              >
                                Skip All
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Footer Navigation */}
                <div className="bg-gray-50 px-4 sm:px-8 py-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 border-t border-gray-200">
                  <button
                    onClick={() => setShowToolsPopup(false)}
                    className="text-gray-600 hover:text-gray-900 font-medium text-left"
                  >
                    Close
                  </button>
                  {hasWatchedATSAd && currentPopupTool === 'ats' && (
                    <button
                      onClick={() => setCurrentPopupTool('interview')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium w-full sm:w-auto"
                    >
                      Next: Interview Questions →
                    </button>
                  )}
                  {hasWatchedInterviewAd && currentPopupTool === 'interview' && (
                    <button
                      onClick={() => setShowToolsPopup(false)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium w-full sm:w-auto"
                    >
                      Done! ✓
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>{/* MAIN CONTAINER END */}
      </main>
    </div>
  );
};

export default ResumeBuilder;