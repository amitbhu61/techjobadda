import { useState, FormEvent, useEffect } from 'react';
import API from '../services/api';

interface JobPosting {
  id: number;
  title: string;
  company: string;
  minExperience?: number;
  requiredSkills?: string[];
}

interface ReferralRequestFormProps {
  job: JobPosting;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  resumeUrl: string;
  skills: string;
  experienceYears: number;
  linkedinUrl: string;
}

interface EligibilityResult {
  success: boolean;
  isEligible?: boolean;
  message?: string;
  error?: string;
  status?: string;
}

export default function ReferralRequestForm({ job, onClose, onSuccess }: ReferralRequestFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    resumeUrl: '',
    skills: '',
    experienceYears: 0,
    linkedinUrl: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);

  // Check if user is logged in on component mount
  useEffect(() => {
    const userDataStr = localStorage.getItem('user');
    const firebaseUser = localStorage.getItem('firebaseUser');
    
    if (!userDataStr && !firebaseUser) {
      // This shouldn't happen as handleRequestReferral already checks, but as a safety measure
      onClose();
      return;
    }
    
    setIsUserLoggedIn(true);
  }, [onClose]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'experienceYears' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const skillsArray = formData.skills
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const response = await API.post('/referral/request', {
        jobId: job.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        resumeUrl: formData.resumeUrl,
        skills: skillsArray,
        experienceYears: formData.experienceYears,
        linkedinUrl: formData.linkedinUrl
      });

      setResult(response.data);
      
      if (response.data.success && response.data.isEligible) {
        // Auto-close after success
        setTimeout(() => {
          onSuccess();
        }, 3000);
      }
    } catch (err: any) {
      setResult({
        success: false,
        error: err.response?.data?.error || 'Failed to submit referral request'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Request Referral</h2>
              <p className="text-sm text-gray-500 mt-1">
                {job.title} at {job.company}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Job Requirements Summary */}
          {(job.minExperience || job.requiredSkills?.length) && (
            <div className="mt-4 p-3 bg-purple-50 rounded-lg">
              <p className="text-sm font-medium text-purple-900 mb-2">Requirements:</p>
              <ul className="text-sm text-purple-700 space-y-1">
                {job.minExperience && (
                  <li>• Minimum {job.minExperience} years of experience</li>
                )}
                {job.requiredSkills && job.requiredSkills.length > 0 && (
                  <li>• Skills: {job.requiredSkills.join(', ')}</li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Result Display */}
        {result && (
          <div className={`mx-6 mt-4 p-4 rounded-lg ${
            result.success && result.isEligible 
              ? 'bg-green-50 border border-green-200' 
              : result.success && !result.isEligible
              ? 'bg-yellow-50 border border-yellow-200'
              : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-start gap-3">
              {result.success && result.isEligible ? (
                <svg className="w-6 h-6 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : result.success ? (
                <svg className="w-6 h-6 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <div>
                <p className={`font-medium ${
                  result.success && result.isEligible 
                    ? 'text-green-800' 
                    : result.success 
                    ? 'text-yellow-800'
                    : 'text-red-800'
                }`}>
                  {result.success && result.isEligible 
                    ? 'You are eligible!' 
                    : result.success 
                    ? 'Not eligible'
                    : 'Error'}
                </p>
                <p className={`text-sm mt-1 ${
                  result.success && result.isEligible 
                    ? 'text-green-700' 
                    : result.success 
                    ? 'text-yellow-700'
                    : 'text-red-700'
                }`}>
                  {result.message || result.error}
                </p>
                {result.success && result.isEligible && (
                  <p className="text-sm text-green-600 mt-2">
                    Your referral request has been submitted. We'll notify you when a referrer reviews your profile.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Contact Information Section */}
        {result?.success && result?.isEligible && (
          <div className="mx-6 mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm font-medium text-blue-900 mb-2">Need Help?</p>
            <p className="text-sm text-blue-700 mb-3">
              For any questions about referrals, you can:
            </p>
            <ul className="text-sm text-blue-700 space-y-1 ml-4">
              <li>• <a href="/contact" className="text-blue-600 hover:underline">Contact us</a> through our support team</li>
              <li>• <a href="#" className="text-blue-600 hover:underline">Chat with us</a> for immediate assistance</li>
              <li>• <a href="https://t.me/techjobadda" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Join our Telegram community</a> for updates and discussions</li>
            </ul>
          </div>
        )}

        {/* Form */}
        {!result?.success && (
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 [&_input]:text-sm sm:[&_input]:text-base [&_textarea]:text-sm sm:[&_textarea]:text-base [&_input]:min-h-[44px]">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="John Doe"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="john@example.com"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="+1 234 567 8900"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Years of Experience <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="experienceYears"
                value={formData.experienceYears}
                onChange={handleChange}
                min="0"
                max="50"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Skills <span className="text-red-500">*</span>
                <span className="text-gray-400 font-normal"> (comma-separated)</span>
              </label>
              <textarea
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                required
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="React, Node.js, TypeScript, AWS"
              />
            </div>

            {/* Resume URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resume URL
                <span className="text-gray-400 font-normal"> (Google Drive, Dropbox, etc.)</span>
              </label>
              <input
                type="url"
                name="resumeUrl"
                value={formData.resumeUrl}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="https://drive.google.com/..."
              />
            </div>

            {/* LinkedIn */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                LinkedIn Profile
              </label>
              <input
                type="url"
                name="linkedinUrl"
                value={formData.linkedinUrl}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="https://linkedin.com/in/johndoe"
              />
            </div>

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Checking Eligibility...
                  </>
                ) : (
                  'Submit Request'
                )}
              </button>
            </div>
          </form>
        )}

        {/* Close button for result state */}
        {result?.success && (
          <div className="p-6 pt-0">
            <button
              onClick={onClose}
              className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
