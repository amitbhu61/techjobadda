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
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Referral Jobs</h1>
          <span className="px-2 sm:px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs sm:text-sm font-medium">
            Exclusive
          </span>
        </div>
        <p className="text-sm sm:text-base text-gray-600">
          These jobs are only available through employee referrals. Request a referral and 
          we'll check your eligibility based on experience and skills.
        </p>
      </div>

      {/* Job count */}
      <div className="mb-6">
        <p className="text-gray-600">
          Found <span className="font-semibold text-gray-900">{jobs.length}</span> referral {jobs.length === 1 ? 'opportunity' : 'opportunities'}
        </p>
      </div>

      {/* Jobs Grid */}
      {jobs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No referral jobs available</h3>
          <p className="text-gray-500">Check back later for new referral opportunities.</p>
          <Link to="/jobs" className="mt-4 inline-block text-blue-600 hover:underline">
            Browse all jobs →
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 flex flex-col">
              {/* Referral Badge */}
              <div className="flex items-start justify-between mb-3">
                <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  Referral Only
                </span>
                <span className="text-xs text-gray-500">{formatDate(job.postedDate)}</span>
              </div>

              {/* Job Title & Company */}
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{job.title}</h3>
              <p className="text-blue-600 font-medium mb-2">{job.company}</p>

              {/* Location */}
              <div className="flex items-center text-gray-500 text-sm mb-3">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {job.location || 'Remote'}
              </div>

              {/* Requirements */}
              <div className="space-y-2 mb-4 flex-1">
                {job.minExperience && (
                  <div className="flex items-center text-sm text-gray-600">
                    <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Min {job.minExperience}+ years experience
                  </div>
                )}
                
                {job.requiredSkills && job.requiredSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {job.requiredSkills.slice(0, 4).map((skill, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                        {skill}
                      </span>
                    ))}
                    {job.requiredSkills.length > 4 && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
                        +{job.requiredSkills.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Salary if available */}
              {job.salary && (
                <p className="text-green-600 font-medium text-sm mb-4">{job.salary}</p>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2 mt-auto">
                <button
                  onClick={() => handleSaveJob(job.id)}
                  disabled={savingJobId === job.id}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center sm:justify-start ${
                    savedJobs.has(job.id)
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  } ${savingJobId === job.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                  title={savedJobs.has(job.id) ? 'Unsave job' : 'Save job'}
                >
                  <svg 
                    className="w-4 h-4 sm:mr-0" 
                    fill={savedJobs.has(job.id) ? 'currentColor' : 'none'} 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span className="sm:hidden ml-2">{savedJobs.has(job.id) ? 'Saved' : 'Save'}</span>
                </button>
                <Link 
                  to={`/jobs/${job.id}`}
                  className="flex-1 text-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  View Details
                </Link>
                <button
                  onClick={() => handleRequestReferral(job)}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                >
                  Request Referral
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Referral Request Form Modal */}
      {showForm && selectedJob && (
        <ReferralRequestForm 
          job={selectedJob} 
          onClose={handleFormClose}
          onSuccess={() => {
            handleFormClose();
            // Optionally refresh or show success message
          }}
        />
      )}
    </div>
  );
}
