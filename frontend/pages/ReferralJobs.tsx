import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import ReferralRequestForm from '../components/ReferralRequestForm';

interface JobPosting {
  id: number;
  title: string;
  description: string;
  company: string;
  location: string;
  salary: string;
  requirements: string;
  jobType: string;
  postedDate: string;
  isReferralJob: boolean;
  minExperience: number;
  requiredSkills: string[];
  referrerId: number;
}

export default function ReferralJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<number>>(new Set());
  const [savingJobId, setSavingJobId] = useState<number | null>(null);

  useEffect(() => {
    fetchReferralJobs();
    fetchSavedJobs();
  }, []);

  const fetchReferralJobs = async () => {
    setLoading(true);
    try {
      const response = await API.get('/jobs/referral');
      // Ensure jobs is always an array
      const jobsData = Array.isArray(response.data) ? response.data : (response.data?.jobs || []);
      setJobs(jobsData);
    } catch (err) {
      setError('Failed to load referral jobs');
      setJobs([]); // Set empty array on error
      console.error('Error fetching referral jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const userDataStr = localStorage.getItem('user');
      if (!userDataStr) return;

      const userData = JSON.parse(userDataStr);
      const response = await API.get(`/user/profile/${userData.id}`);
      // Ensure savedJobs is an array before mapping
      const savedJobsData = response.data?.savedJobs || [];
      const saved = new Set<number>(Array.isArray(savedJobsData) ? savedJobsData.map((s: any) => Number(s.job.id)) : []);
      setSavedJobs(saved);
    } catch (err) {
      console.error('Error fetching saved jobs:', err);
      setSavedJobs(new Set()); // Set empty set on error
    }
  };

  const handleSaveJob = async (jobId: number) => {
    const userDataStr = localStorage.getItem('user');
    if (!userDataStr) {
      navigate('/login');
      return;
    }

    setSavingJobId(jobId);
    try {
      const userData = JSON.parse(userDataStr);
      
      if (savedJobs.has(jobId)) {
        // Unsave
        await API.delete(`/user/profile/save-job/${userData.id}/${jobId}`);
        setSavedJobs(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobId);
          return newSet;
        });
      } else {
        // Save
        await API.post('/user/profile/save-job', {
          userId: userData.id,
          jobId: jobId
        });
        setSavedJobs(prev => new Set([...prev, jobId]));
      }
    } catch (err: any) {
      console.error('Error saving job:', err);
      alert(err.response?.data?.error || 'Failed to save job');
    } finally {
      setSavingJobId(null);
    }
  };

  const handleRequestReferral = (job: JobPosting) => {
    // Check if user is logged in
    const userDataStr = localStorage.getItem('user');
    const firebaseUser = localStorage.getItem('firebaseUser');
    
    if (!userDataStr && !firebaseUser) {
      // User not logged in - store the job ID in sessionStorage and redirect to login
      sessionStorage.setItem('referralJobId', JSON.stringify(job));
      navigate('/login', { 
        state: { from: '/referral-jobs', referralJob: job } 
      });
      return;
    }
    
    // User is logged in - show the form
    setSelectedJob(job);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setSelectedJob(null);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button 
            onClick={fetchReferralJobs}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-purple-600 to-purple-700 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-block mb-4">
                <span className="px-4 py-2 bg-purple-500 bg-opacity-30 rounded-full text-sm font-semibold border border-purple-400">
                  Exclusive Opportunities
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
                Career Support & Profile Sharing
              </h1>
              <p className="text-lg text-purple-100 mb-6">
                We review your profile and provide career guidance. If appropriate, we'll share your resume through personal professional networks. This is our personal initiative to help you grow — not a recruitment agency.
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-200" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">Free Career Guidance</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-200" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">Fair Evaluation</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-200" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">Personal Networks</span>
                </div>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="hidden md:block">
              <div className="relative">
                <div className="absolute inset-0 bg-purple-500 rounded-full blur-3xl opacity-20"></div>
                <svg className="w-full h-auto relative z-10" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="200" cy="200" r="150" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
                  <rect x="150" y="150" width="100" height="100" rx="8" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.4)" strokeWidth="2"/>
                  <circle cx="200" cy="100" r="30" fill="rgba(255,255,255,0.3)"/>
                  <path d="M100 250 L200 300 L300 250" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
        {/* Disclaimer Banner */}
        <div className="mb-8 p-5 bg-blue-50 border border-blue-200 rounded-xl shadow-sm">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zm-11-1a1 1 0 11-2 0 1 1 0 012 0zM8 8a1 1 0 000 2h6a1 1 0 000-2H8zm0 4a1 1 0 000 2h3a1 1 0 000-2H8z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="text-sm text-blue-900">
              <p className="font-bold mb-2">Important Disclaimer</p>
              <p>
                <strong>This is a personal, non-commercial initiative</strong> to help professionals. We are <strong>NOT a recruitment agency, consultancy, or official hiring service</strong>. 
                We review CVs and provide career guidance. Profile sharing is through <strong>personal professional networks only</strong>, subject to company policies. 
                <strong>No guarantee of referrals, interviews, or job offers</strong>. Hiring decisions are made solely by employers. <strong>No fees - completely free.</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mb-12 grid md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-lg shadow-md border border-gray-100">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"></path>
                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 1 1 0 000-2 4 4 0 00-4 4v10a4 4 0 004 4h12a4 4 0 004-4V5a4 4 0 00-4-4 1 1 0 000 2 2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" clipRule="evenodd"></path>
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Resume Review</h3>
            <p className="text-gray-600 text-sm">Submit your CV and get honest feedback on your profile fit for roles and career guidance to help you grow.</p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-md border border-gray-100">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Profile Sharing</h3>
            <p className="text-gray-600 text-sm">If appropriate, we share your profile through personal professional networks. Subject to company policies - no guarantees.</p>
          </div>

          <div className="p-6 bg-white rounded-lg shadow-md border border-gray-100">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Completely Free</h3>
            <p className="text-gray-600 text-sm">No fees, no charges. This is a personal initiative to help professionals - completely free career support.</p>
          </div>
        </div>

        {/* Section Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Career Support Opportunities</h2>
          <div className="h-1 w-16 bg-gradient-to-r from-purple-600 to-purple-400 rounded"></div>
        </div>

        {/* Job count */}
        <div className="mb-8">
          <p className="text-gray-700 text-lg">
            <span className="font-bold text-gray-900">{jobs.length}</span> {jobs.length === 1 ? 'opportunity' : 'opportunities'} waiting for you
          </p>
        </div>

        {/* Jobs Grid */}
        {jobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-md">
            <div className="text-gray-300 mb-4">
              <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">No career support opportunities available</h3>
            <p className="text-gray-500 mb-6">Check back soon for new opportunities to submit your profile for review.</p>
            <Link to="/jobs" className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium">
              Browse All Jobs →
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col h-full hover:border-purple-200">
                {/* Top Border Accent */}
                <div className="h-1 bg-gradient-to-r from-purple-600 to-purple-400"></div>

                <div className="p-6 flex flex-col h-full">
                  {/* Referral Badge */}
                  <div className="flex items-start justify-between mb-3">
                    <span className="px-3 py-1 bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700 text-xs font-bold rounded-full flex items-center gap-1 border border-purple-200">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      REFERRAL ONLY
                    </span>
                    <span className="text-xs text-gray-400 font-medium">{formatDate(job.postedDate)}</span>
                  </div>

                  {/* Job Title & Company */}
                  <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-2">{job.title}</h3>
                  <p className="text-purple-600 font-semibold mb-3">{job.company}</p>

                  {/* Location */}
                  <div className="flex items-center text-gray-600 text-sm mb-4">
                    <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span>{job.location || 'Remote'}</span>
                  </div>

                  {/* Requirements */}
                  <div className="space-y-3 mb-6 flex-1">
                    {job.minExperience && (
                      <div className="flex items-center text-sm text-gray-700 bg-gray-50 p-2 rounded">
                        <svg className="w-4 h-4 mr-2 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v2a2 2 0 002 2V6h.586a1 1 0 00-.707.293l-2.414 2.414A2 2 0 00.586 10H2v5a2 2 0 002 2h12a2 2 0 002-2v-5h.414a2 2 0 001.414-3.414l-2.414-2.414A1 1 0 0017.414 4H18V2h-1v1a1 1 0 00-1-1H6zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">{job.minExperience}+ years exp</span>
                      </div>
                    )}
                    
                    {job.requiredSkills && job.requiredSkills.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-500 font-semibold mb-2">Required Skills:</p>
                        <div className="flex flex-wrap gap-2">
                          {job.requiredSkills.slice(0, 3).map((skill, idx) => (
                            <span key={idx} className="px-2.5 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                              {skill}
                            </span>
                          ))}
                          {job.requiredSkills.length > 3 && (
                            <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                              +{job.requiredSkills.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Salary if available */}
                  {job.salary && (
                    <p className="text-green-600 font-bold text-sm mb-4 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M8.16 5.314l4.897 4.897a1 1 0 001.414-1.414L9.574 3.9a1 1 0 00-1.414 1.414zM14.95 2.05a1 1 0 011.414 0l2.121 2.121a1 1 0 11-1.414 1.414L14.95 3.464a1 1 0 010-1.414zM1.414 9.9a1 1 0 000 1.414l11 11a1 1 0 001.414-1.414l-11-11a1 1 0 00-1.414 0z" />
                      </svg>
                      {job.salary}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col gap-3 mt-auto">
                    <button
                      onClick={() => handleRequestReferral(job)}
                      className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200 text-sm font-semibold shadow-md hover:shadow-lg"
                    >
                      Submit Profile for Review
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveJob(job.id)}
                        disabled={savingJobId === job.id}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center ${
                          savedJobs.has(job.id)
                            ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200'
                        } ${savingJobId === job.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={savedJobs.has(job.id) ? 'Unsave job' : 'Save job'}
                      >
                        <svg 
                          className="w-4 h-4" 
                          fill={savedJobs.has(job.id) ? 'currentColor' : 'none'} 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        <span className="ml-1">{savedJobs.has(job.id) ? 'Saved' : 'Save'}</span>
                      </button>
                      <Link 
                        to={`/jobs/${job.id}`}
                        className="flex-1 text-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* How It Works Section */}
        <div className="mt-16 bg-white rounded-xl p-8 sm:p-10 border border-gray-200 shadow-md">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 text-center">How We Help - Process Overview</h2>
          <p className="text-center text-gray-600 mb-10">Personal career support through profile review and network sharing</p>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-lg">
                  1
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Submit Your Profile</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Choose an opportunity and submit your CV for review. <span className="font-semibold text-purple-600">Completely free.</span>
                </p>
              </div>
              {/* Connector line */}
              <div className="hidden md:block absolute top-8 left-[calc(100%+1rem)] w-[calc(100%-4rem)] h-1 bg-gradient-to-r from-purple-300 to-transparent"></div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-lg">
                  2
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Profile & Career Review</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  We review your CV and provide honest feedback on your profile fit and career guidance.
                </p>
              </div>
              {/* Connector line */}
              <div className="hidden md:block absolute top-8 left-[calc(100%+1rem)] w-[calc(100%-4rem)] h-1 bg-gradient-to-r from-purple-300 to-transparent"></div>
            </div>

            {/* Step 3 */}
            <div>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-lg">
                  3
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Profile Sharing (If Appropriate)</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  If suitable, we share your profile through personal networks. No guarantees - hiring is employer's decision.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* What We Do / Don't Do Section */}
        <div className="mt-8 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-8 border border-amber-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <svg className="w-6 h-6 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            What We Do ✅ | What We Don't Do ❌
          </h2>
          <p className="text-gray-600 mb-6">Please understand our scope before submitting your profile</p>
          <div className="grid md:grid-cols-2 gap-6">
            {/* What We Do Section */}
            <div className="p-6 bg-green-50 rounded-lg border border-green-200">
              <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">✅</span> What We Do
              </h3>
              <ul className="space-y-3">
                <li className="flex gap-2 text-sm text-green-800">
                  <span className="font-bold">•</span>
                  <span>Honest CV/Resume review & feedback</span>
                </li>
                <li className="flex gap-2 text-sm text-green-800">
                  <span className="font-bold">•</span>
                  <span>Career guidance based on experience</span>
                </li>
                <li className="flex gap-2 text-sm text-green-800">
                  <span className="font-bold">•</span>
                  <span>Profile sharing through personal networks (if appropriate)</span>
                </li>
                <li className="flex gap-2 text-sm text-green-800">
                  <span className="font-bold">•</span>
                  <span>Professional support & feedback</span>
                </li>
                <li className="flex gap-2 text-sm text-green-800">
                  <span className="font-bold">•</span>
                  <span>Help understand role requirements</span>
                </li>
              </ul>
            </div>

            {/* What We Don't Do Section */}
            <div className="p-6 bg-red-50 rounded-lg border border-red-200">
              <h3 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">❌</span> What We Don't Do
              </h3>
              <ul className="space-y-3">
                <li className="flex gap-2 text-sm text-red-800">
                  <span className="font-bold">•</span>
                  <span>Guarantee referrals or interviews</span>
                </li>
                <li className="flex gap-2 text-sm text-red-800">
                  <span className="font-bold">•</span>
                  <span>Represent any company officially</span>
                </li>
                <li className="flex gap-2 text-sm text-red-800">
                  <span className="font-bold">•</span>
                  <span>Work as a recruitment agency</span>
                </li>
                <li className="flex gap-2 text-sm text-red-800">
                  <span className="font-bold">•</span>
                  <span>Guarantee job placement or offers</span>
                </li>
                <li className="flex gap-2 text-sm text-red-800">
                  <span className="font-bold">•</span>
                  <span>Charge any fees (ever)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact Support */}
        <div className="mt-8 text-center p-8 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-200">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Questions About Our Career Support Program?</h3>
          <p className="text-gray-600 mb-6">Our team is here to help and answer any questions you may have.</p>
          <Link to="/contact" className="inline-block px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold shadow-md hover:shadow-lg">
            Get in Touch →
          </Link>
        </div>
      </div>

      {/* Profile Review Form Modal */}
      {showForm && selectedJob && (
        <ReferralRequestForm 
          job={selectedJob as JobPosting}
          onClose={handleFormClose}
          onSuccess={() => {
            handleFormClose();
          }}
        />
      )}
    </div>
  );
}
