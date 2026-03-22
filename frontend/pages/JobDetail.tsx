import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import ReferralRequestForm from '../components/ReferralRequestForm';
import Seo from '../src/components/Seo';
import { SITE_LEGAL_NAME, SITE_NAME, toAbsoluteUrl } from '../src/seo/site';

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
  recruiterId: number;
  isReferralJob?: boolean;
  minExperience?: number;
  requiredSkills?: string[];
  referrerId?: number;
  applyUrl?: string;
  sourceUrl?: string;
}

function mapEmploymentType(jobType?: string) {
  switch (jobType?.toUpperCase()) {
    case 'FULL_TIME':
      return 'FULL_TIME';
    case 'PART_TIME':
      return 'PART_TIME';
    case 'CONTRACT':
      return 'CONTRACTOR';
    case 'INTERN':
      return 'INTERN';
    default:
      return 'OTHER';
  }
}

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [relatedJobs, setRelatedJobs] = useState<JobPosting[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [savingJob, setSavingJob] = useState(false);
  const [showReferralForm, setShowReferralForm] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await API.get(`/jobs/${id}`);
        setJob(response.data);
        
        // Check if job is saved
        checkIfSaved(response.data.id);
        
        // Fetch related jobs from same company
        if (response.data?.company) {
          try {
            const relatedResponse = await API.get(`/jobs?company=${encodeURIComponent(response.data.company)}&limit=3`);
            const filtered = relatedResponse.data?.filter((j: JobPosting) => j.id !== response.data.id) || [];
            setRelatedJobs(filtered.slice(0, 3));
          } catch (err) {
            console.error('Error fetching related jobs:', err);
          }
        }
      } catch (err) {
        setError('Failed to load job details');
        console.error('Error fetching job:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchJob();
    }
  }, [id]);

  const checkIfSaved = async (jobId: number) => {
    try {
      const userDataStr = localStorage.getItem('user');
      if (!userDataStr) return;

      const userData = JSON.parse(userDataStr);
      const response = await API.get(`/user/profile/${userData.id}`);
      const saved = response.data.savedJobs.some((s: any) => Number(s.job.id) === jobId);
      setIsSaved(saved);
    } catch (err) {
      console.error('Error checking saved status:', err);
    }
  };

  const handleSaveJob = async () => {
    const userDataStr = localStorage.getItem('user');
    if (!userDataStr) {
      navigate('/login');
      return;
    }

    if (!job) return;

    setSavingJob(true);
    try {
      const userData = JSON.parse(userDataStr);
      
      if (isSaved) {
        // Unsave
        await API.delete(`/user/profile/save-job/${userData.id}/${job.id}`);
        setIsSaved(false);
      } else {
        // Save
        await API.post('/user/profile/save-job', {
          userId: userData.id,
          jobId: job.id
        });
        setIsSaved(true);
      }
    } catch (err: any) {
      console.error('Error saving job:', err);
      alert(err.response?.data?.error || 'Failed to save job');
    } finally {
      setSavingJob(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatJobType = (jobType: string) => {
    return jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Full Time';
  };

  const getJobTypeColor = (jobType: string) => {
    switch (jobType?.toUpperCase()) {
      case 'FULL_TIME': return 'bg-green-100 text-green-800 border-green-200';
      case 'PART_TIME': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CONTRACT': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'INTERN': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleApply = () => {
    // If job has an external apply URL, redirect to it
    if (job?.applyUrl) {
      window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    
    if (job?.isReferralJob) {
      setShowReferralForm(true);
    } else {
      setShowApplyModal(true);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${job?.title} at ${job?.company}`,
        text: `Check out this job opportunity: ${job?.title} at ${job?.company}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Job link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium text-lg">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <svg className="mx-auto h-24 w-24 text-red-400 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h2>
          <p className="text-gray-600 mb-8">{error || 'The job you are looking for does not exist or has been removed.'}</p>
          <Link 
            to="/jobs"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Seo
        title={`${job.title} at ${job.company} | ${SITE_NAME}`}
        description={`${job.title} role at ${job.company} in ${job.location}. ${job.description?.substring(0, 150) || ''}`.trim()}
        keywords={`${job.title}, ${job.company}, ${job.location}, ${job.jobType}, job, career, employment`}
        path={`/jobs/${job.id}`}
        type="article"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: job.title,
          description: job.description,
          datePosted: job.postedDate,
          employmentType: mapEmploymentType(job.jobType),
          identifier: {
            '@type': 'PropertyValue',
            name: SITE_LEGAL_NAME,
            value: String(job.id),
          },
          hiringOrganization: {
            '@type': 'Organization',
            name: job.company || SITE_LEGAL_NAME,
            sameAs: toAbsoluteUrl('/'),
          },
          jobLocation: job.location
            ? {
                '@type': 'Place',
                address: {
                  '@type': 'PostalAddress',
                  addressLocality: job.location,
                },
              }
            : undefined,
          applicantLocationRequirements: job.location
            ? {
                '@type': 'Country',
                name: job.location,
              }
            : undefined,
          directApply: Boolean(job.applyUrl),
          url: toAbsoluteUrl(`/jobs/${job.id}`),
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header Section */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center text-gray-600 hover:text-gray-900 font-medium transition-colors text-sm sm:text-base"
              >
                <svg className="mr-1 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span className="hidden xs:inline">Back to</span> Jobs
              </button>
              
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={handleShare}
                  className="inline-flex items-center px-2 sm:px-4 py-2 text-gray-600 hover:text-gray-900 font-medium transition-colors text-sm"
                >
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                  <span className="hidden sm:inline">Share</span>
                </button>
                
                <button 
                  onClick={handleSaveJob}
                  disabled={savingJob}
                  className={`inline-flex items-center px-2 sm:px-4 py-2 font-medium transition-colors text-sm ${
                    isSaved 
                      ? 'text-red-600 hover:text-red-700' 
                      : 'text-gray-600 hover:text-red-600'
                  } ${savingJob ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <svg 
                    className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" 
                    fill={isSaved ? 'currentColor' : 'none'} 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Job Header */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                {/* Company Banner */}
                <div className="h-24 sm:h-32 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 relative">
                  <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                  <div className="absolute bottom-3 sm:bottom-4 left-4 sm:left-8 right-4 sm:right-8">
                    <div className="flex items-center text-white">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white bg-opacity-20 rounded-lg flex items-center justify-center backdrop-blur-sm mr-3 sm:mr-4 flex-shrink-0">
                        <span className="text-xl sm:text-2xl font-bold">{job.company.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-xl font-semibold truncate">{job.company}</h3>
                        <p className="text-blue-100 text-xs sm:text-base">Technology Company</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="flex-1 min-w-0">
                      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 leading-tight">
                        {job.title}
                      </h1>
                      
                      <div className="flex flex-wrap items-center gap-4 mb-6">
                        {job.isReferralJob && (
                          <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-purple-100 text-purple-800 border border-purple-200">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Referral Job
                          </span>
                        )}
                        {job.jobType && (
                          <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border ${getJobTypeColor(job.jobType)}`}>
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0H8m8 0v2a2 2 0 002 2h0a2 2 0 002-2V6" />
                            </svg>
                            {formatJobType(job.jobType)}
                          </span>
                        )}
                        
                        <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200">
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          Actively Hiring
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Location</p>
                            <p className="font-semibold text-gray-900">{job.location}</p>
                          </div>
                        </div>
                        
                        {job.salary && (
                          <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Salary</p>
                              <p className="font-semibold text-green-600">{job.salary}</p>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Posted</p>
                            <p className="font-semibold text-gray-900">{formatDate(job.postedDate)}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Job ID</p>
                            <p className="font-semibold text-gray-900">#{job.id}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
                    <button
                      onClick={handleApply}
                      className={`flex-1 sm:flex-none ${job?.isReferralJob ? 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'} text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center`}
                    >
                      {job?.isReferralJob ? (
                        <>
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          Request Referral
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                          Apply Now
                        </>
                      )}
                    </button>
                    <button className="flex-1 sm:flex-none border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-bold py-4 px-8 rounded-xl transition-all duration-200 flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      Save Job
                    </button>
                    <button 
                      onClick={handleShare}
                      className="flex-1 sm:flex-none border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold py-4 px-8 rounded-xl transition-all duration-200 flex items-center justify-center"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                      </svg>
                      Share
                    </button>
                  </div>
                </div>
              </div>

              {/* Job Description */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Job Description
                  </h2>
                  <p className="text-blue-100 mt-2">Learn what you'll be doing in this role</p>
                </div>
                <div className="p-8">
                  <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
                    {job.description ? (
                      job.description.split('\n').map((paragraph, index) => {
                        if (!paragraph.trim()) return null;
                        
                        // Check if it's a heading (contains ** or starts with #)
                        if (paragraph.includes('**') || paragraph.startsWith('#')) {
                          return (
                            <h3 key={index} className="text-xl font-bold text-gray-900 mt-6 mb-4 first:mt-0">
                              {paragraph.replace(/\*\*|#/g, '').trim()}
                            </h3>
                          );
                        }
                        
                        // Check if it's a bullet point
                        if (paragraph.trim().startsWith('•') || paragraph.trim().startsWith('-') || paragraph.trim().startsWith('*')) {
                          return (
                            <div key={index} className="flex items-start mb-3">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2.5 mr-4 flex-shrink-0"></div>
                              <p className="text-gray-700 leading-relaxed">
                                {paragraph.replace(/^[•\-*]\s*/, '').trim()}
                              </p>
                            </div>
                          );
                        }
                        
                        // Regular paragraph
                        return (
                          <p key={index} className="mb-4 text-gray-700 leading-relaxed">
                            {paragraph.trim()}
                          </p>
                        );
                      })
                    ) : (
                      <p className="text-gray-500 italic">No job description available.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Requirements */}
              {job.requirements && (
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-green-600 to-green-700 px-8 py-6">
                    <h2 className="text-2xl font-bold text-white flex items-center">
                      <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      Requirements & Qualifications
                    </h2>
                    <p className="text-green-100 mt-2">What we're looking for in an ideal candidate</p>
                  </div>
                  <div className="p-8">
                    <div className="space-y-6">
                      {job.requirements.split('\n').map((requirement, index) => {
                        if (!requirement.trim()) return null;
                        
                        // Check if it's a section heading
                        if (requirement.includes('**') || requirement.startsWith('#') || requirement.includes('Essential') || requirement.includes('Preferred') || requirement.includes('Required')) {
                          return (
                            <div key={index} className="border-l-4 border-green-500 pl-4 py-2 bg-green-50 rounded-r-lg">
                              <h3 className="text-lg font-bold text-green-800">
                                {requirement.replace(/\*\*|#/g, '').trim()}
                              </h3>
                            </div>
                          );
                        }
                        
                        // Check if it's a bullet point
                        if (requirement.trim().startsWith('•') || requirement.trim().startsWith('-') || requirement.trim().startsWith('*')) {
                          return (
                            <div key={index} className="flex items-start group hover:bg-gray-50 p-3 rounded-lg transition-colors">
                              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0 group-hover:bg-green-200 transition-colors">
                                <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                              <p className="text-gray-700 leading-relaxed font-medium">
                                {requirement.replace(/^[•\-*]\s*/, '').trim()}
                              </p>
                            </div>
                          );
                        }
                        
                        // Regular paragraph
                        if (requirement.trim()) {
                          return (
                            <p key={index} className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border-l-4 border-gray-300">
                              {requirement.trim()}
                            </p>
                          );
                        }
                        
                        return null;
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Benefits Section */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-8 py-6">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2m0 0V5.5A2.5 2.5 0 109.5 8H12m-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                    </svg>
                    What We Offer
                  </h2>
                  <p className="text-purple-100 mt-2">Benefits and perks of working with us</p>
                </div>
                <div className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center p-4 bg-purple-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Competitive Salary</h4>
                        <p className="text-sm text-gray-600">Market-leading compensation</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center p-4 bg-purple-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Health Benefits</h4>
                        <p className="text-sm text-gray-600">Comprehensive health coverage</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center p-4 bg-purple-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Learning & Development</h4>
                        <p className="text-sm text-gray-600">Continuous skill building</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center p-4 bg-purple-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Flexible Work</h4>
                        <p className="text-sm text-gray-600">Remote and hybrid options</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Apply Card */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden sticky top-8">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-6">
                  <h3 className="text-xl font-bold text-white">Ready to Apply?</h3>
                  <p className="text-blue-100 mt-1">Take the next step in your career</p>
                </div>
                <div className="p-6">
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Quick application process
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      No cover letter required
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Hear back within 48 hours
                    </div>
                  </div>
                  
                  <button
                    onClick={handleApply}
                    className={`w-full ${job?.isReferralJob ? 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800' : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'} text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 mb-4`}
                  >
                    {job?.isReferralJob ? 'Request Referral' : 'Apply Now'}
                  </button>
                  
                  <div className="text-sm text-gray-500 text-center">
                    <p>Join <span className="font-semibold text-gray-700">{job.company}</span> and grow your career</p>
                  </div>
                </div>
              </div>

              {/* Company Info */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-gray-600 to-gray-700 px-6 py-6">
                  <h3 className="text-xl font-bold text-white">About {job.company}</h3>
                  <p className="text-gray-200 mt-1">Company overview</p>
                </div>
                <div className="p-6">
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                        <span className="text-gray-600 font-medium">Industry</span>
                      </div>
                      <span className="font-semibold text-gray-900">Technology</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                        <span className="text-gray-600 font-medium">Company Size</span>
                      </div>
                      <span className="font-semibold text-gray-900">50-200 employees</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4m-4 12v-2m-6 6h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <span className="text-gray-600 font-medium">Founded</span>
                      </div>
                      <span className="font-semibold text-gray-900">2010</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
                          </svg>
                        </div>
                        <span className="text-gray-600 font-medium">Headquarters</span>
                      </div>
                      <span className="font-semibold text-gray-900">{job.location}</span>
                    </div>
                  </div>
                  
                  <button className="w-full text-blue-600 hover:text-blue-800 font-medium transition-colors py-3 px-4 border border-blue-200 rounded-lg hover:bg-blue-50">
                    View Company Profile
                  </button>
                </div>
              </div>

              {/* Related Jobs */}
              {relatedJobs.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-6">
                    <h3 className="text-xl font-bold text-white">More Jobs at {job.company}</h3>
                    <p className="text-green-100 mt-1">{relatedJobs.length} other positions available</p>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {relatedJobs.map((relatedJob) => (
                        <Link
                          key={relatedJob.id}
                          to={`/jobs/${relatedJob.id}`}
                          className="block p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all group"
                        >
                          <h4 className="font-semibold text-gray-900 mb-2 group-hover:text-green-700">{relatedJob.title}</h4>
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            {relatedJob.location}
                          </div>
                          {relatedJob.salary && (
                            <p className="text-sm text-green-600 font-medium">{relatedJob.salary}</p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Apply Modal */}
        {showApplyModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
              <div className="text-center">
                <svg className="mx-auto h-16 w-16 text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Application Feature</h3>
                <p className="text-gray-600 mb-8">
                  The job application feature is coming soon! For now, please contact the company directly or save this job for later.
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setShowApplyModal(false)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 px-6 rounded-lg transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setShowApplyModal(false);
                      // Add save job functionality here
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
                  >
                    Save Job
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Referral Request Form Modal */}
        {showReferralForm && job && (
          <ReferralRequestForm 
            job={job as any} 
            onClose={() => setShowReferralForm(false)}
            onSuccess={() => {
              setShowReferralForm(false);
              // Show success message or redirect
            }}
          />
        )}
      </div>
    </>
  );
}
