import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../src/config/firebase';
import API, { aiJobAPI } from '../services/api';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalJobs: 0,
    companiesHiring: 0,
    applicationsToday: 0
  });
  const [chatStats, setChatStats] = useState({
    totalChats: 0,
    activeChats: 0,
    unreadMessages: 0
  });
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [showAIJobForm, setShowAIJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [jobForm, setJobForm] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    salary: '',
    requirements: '',
    jobType: 'FULL_TIME',
    isReferralJob: false,
    minExperience: '',
    requiredSkills: ''
  });
  const [aiJobUrl, setAiJobUrl] = useState('');
  const [aiPreview, setAiPreview] = useState(null);
  const [aiProcessing, setAiProcessing] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const hasAccess = checkAdminAccess();
    if (hasAccess) {
      fetchAdminData();
    }
  }, [navigate]);

  // Listen for chat sessions in real-time
  useEffect(() => {
    const sessionsRef = collection(db, 'chatSessions');
    const q = query(sessionsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let total = 0;
      let active = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        total++;
        if (data.status === 'active') {
          active++;
        }
      });
      setChatStats({
        totalChats: total,
        activeChats: active,
        unreadMessages: active // Simplified - in production, track actual unread count
      });
    }, (error) => {
      console.log('Chat stats not available:', error.message);
    });

    return () => unsubscribe();
  }, []);

  const checkAdminAccess = () => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userData || !token) {
      console.log('No user data or token found, redirecting to login');
      navigate('/login');
      return false;
    }

    try {
      const user = JSON.parse(userData);
      console.log('User data:', user);
      
      // Check if user has admin role
      const isAdmin = user.roles?.some(role => role.name === 'ADMIN');
      console.log('Is admin?', isAdmin);
      
      if (!isAdmin) {
        alert('Access denied. Admin privileges required.');
        navigate('/');
        return false;
      }

      setUser(user);
      return true;
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
      return false;
    }
  };

  const fetchAdminData = async () => {
    try {
      console.log('Fetching admin data...');
      const [statsResponse, jobsResponse] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/jobs')
      ]);

      console.log('Stats response:', statsResponse.data);
      console.log('Jobs response:', jobsResponse.data);

      setStats(statsResponse.data);
      setJobs(jobsResponse.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      
      // Only redirect if it's a real auth error, not a network error
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Session expired or access denied. Please login again.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } else {
        // For other errors, just show an alert but don't redirect
        alert('Error loading admin data. Please refresh the page.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare job data with proper formatting
      const jobData = {
        ...jobForm,
        minExperience: jobForm.minExperience ? parseInt(jobForm.minExperience) : null,
        requiredSkills: jobForm.requiredSkills 
          ? jobForm.requiredSkills.split(',').map(skill => skill.trim()).filter(Boolean)
          : []
      };
      
      if (editingJob) {
        await API.put(`/admin/jobs/${editingJob.id}`, jobData);
        alert('Job updated successfully!');
      } else {
        await API.post('/admin/jobs', jobData);
        alert('Job created successfully!');
      }
      
      setShowJobForm(false);
      setEditingJob(null);
      setJobForm({
        title: '',
        company: '',
        location: '',
        description: '',
        salary: '',
        requirements: '',
        jobType: 'FULL_TIME',
        isReferralJob: false,
        minExperience: '',
        requiredSkills: ''
      });
      fetchAdminData();
    } catch (error) {
      console.error('Error saving job:', error);
      alert('Error saving job. Please try again.');
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setJobForm({
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      description: job.description || '',
      salary: job.salary || '',
      requirements: job.requirements || '',
      jobType: job.jobType || 'FULL_TIME',
      isReferralJob: job.isReferralJob || false,
      minExperience: job.minExperience || '',
      requiredSkills: job.requiredSkills?.join(', ') || ''
    });
    setShowJobForm(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await API.delete(`/admin/jobs/${jobId}`);
        alert('Job deleted successfully!');
        fetchAdminData();
      } catch (error) {
        console.error('Error deleting job:', error);
        alert('Error deleting job. Please try again.');
      }
    }
  };

  // AI Job Processing Functions
  const handleAIPreview = async () => {
    if (!aiJobUrl.trim()) {
      alert('Please enter a job URL');
      return;
    }

    setAiProcessing(true);
    try {
      const response = await aiJobAPI.previewJobFromUrl(aiJobUrl);
      if (response.data.success) {
        setAiPreview(response.data.preview);
      } else {
        handleAIError(response.data);
      }
    } catch (error) {
      console.error('Error previewing job:', error);
      handleAIError(error.response?.data || { message: 'Network error. Please check your connection and try again.' });
    } finally {
      setAiProcessing(false);
    }
  };

  const handleAIPostJob = async () => {
    if (!aiJobUrl.trim()) {
      alert('Please enter a job URL');
      return;
    }

    setAiProcessing(true);
    try {
      const response = await aiJobAPI.processJobFromUrl(aiJobUrl);
      if (response.data.success) {
        alert('Job posted successfully using AI!');
        setShowAIJobForm(false);
        setAiJobUrl('');
        setAiPreview(null);
        fetchJobs(); // Refresh job list
      } else {
        handleAIError(response.data);
      }
    } catch (error) {
      console.error('Error processing job:', error);
      handleAIError(error.response?.data || { message: 'Network error. Please check your connection and try again.' });
    } finally {
      setAiProcessing(false);
    }
  };

  const handleAIError = (errorData) => {
    const { message, error } = errorData;
    
    switch (error) {
      case 'rate_limit_exceeded':
        alert('🤖 AI Service Busy\n\nThe AI service is currently processing many requests. Please wait a moment and try again.\n\nTip: Try again in 30-60 seconds.');
        break;
      case 'job_not_found':
        alert('❌ Job Not Found\n\nThe job posting could not be found at this URL. This might happen if:\n• The job has been removed or expired\n• The URL is incorrect\n• The job requires login to view\n\nPlease check the URL and try again.');
        break;
      case 'insufficient_content':
        alert('⚠️ Insufficient Content\n\nThe webpage doesn\'t contain enough job information to process. Please ensure:\n• The URL points to a complete job posting\n• The page has loaded fully\n• The job description is publicly viewable');
        break;
      default:
        alert(`Error: ${message || 'An unexpected error occurred. Please try again.'}`);
    }
  };

  const applyAIPreviewToForm = () => {
    if (aiPreview) {
      setJobForm({
        title: aiPreview.title || '',
        company: aiPreview.company || '',
        location: aiPreview.location || '',
        description: aiPreview.description || '',
        salary: aiPreview.salary || '',
        requirements: aiPreview.requirements || '',
        jobType: aiPreview.jobType || 'FULL_TIME'
      });
      setShowAIJobForm(false);
      setShowJobForm(true);
      setAiPreview(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.username}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAIJobForm(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                AI Post Job
              </button>
              <button
                onClick={() => setShowJobForm(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Manual Post Job
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Chat Notification Banner */}
        {chatStats.activeChats > 0 && (
          <Link 
            to="/admin/chat"
            className="block mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-4 text-white hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-lg">💬 {chatStats.activeChats} Active Chat{chatStats.activeChats > 1 ? 's' : ''}</h3>
                  <p className="text-white/80 text-sm">Users are waiting for your response</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium">
                  Open Chat Dashboard →
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Chat Stats Card */}
          <Link to="/admin/chat" className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow group">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Chats</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold text-gray-900">{chatStats.activeChats}</p>
                  {chatStats.activeChats > 0 && (
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  )}
                </div>
              </div>
            </div>
          </Link>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalJobs}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Companies</p>
                <p className="text-2xl font-bold text-gray-900">{stats.companiesHiring}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Applications Today</p>
                <p className="text-2xl font-bold text-gray-900">{stats.applicationsToday}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">All Job Postings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Posted Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{job.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{job.company}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{job.location}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {job.isReferralJob ? (
                        <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded-full">
                          Referral
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                          Normal
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(job.postedDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEditJob(job)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Job Form Modal */}
      {showJobForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingJob ? 'Edit Job' : 'Post New Job'}
              </h3>
            </div>
            <form onSubmit={handleJobSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  value={jobForm.title}
                  onChange={(e) => setJobForm({...jobForm, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                <input
                  type="text"
                  required
                  value={jobForm.company}
                  onChange={(e) => setJobForm({...jobForm, company: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={jobForm.location}
                  onChange={(e) => setJobForm({...jobForm, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="text"
                  value={jobForm.salary}
                  onChange={(e) => setJobForm({...jobForm, salary: e.target.value})}
                  placeholder="e.g., $50,000 - $70,000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                <select
                  value={jobForm.jobType}
                  onChange={(e) => setJobForm({...jobForm, jobType: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERN">Internship</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  required
                  rows={4}
                  value={jobForm.description}
                  onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Requirements</label>
                <textarea
                  rows={3}
                  value={jobForm.requirements}
                  onChange={(e) => setJobForm({...jobForm, requirements: e.target.value})}
                  placeholder="List the job requirements..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Referral Job Section */}
              <div className="border-t pt-4 mt-4">
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="isReferralJob"
                    checked={jobForm.isReferralJob}
                    onChange={(e) => setJobForm({...jobForm, isReferralJob: e.target.checked})}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <label htmlFor="isReferralJob" className="ml-2 text-sm font-medium text-gray-700">
                    This is a Referral Job
                  </label>
                  <span className="ml-2 px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                    Referral
                  </span>
                </div>

                {jobForm.isReferralJob && (
                  <div className="space-y-4 bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Minimum Experience (Years)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={jobForm.minExperience}
                        onChange={(e) => setJobForm({...jobForm, minExperience: e.target.value})}
                        placeholder="e.g., 2"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Required Skills (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={jobForm.requiredSkills}
                        onChange={(e) => setJobForm({...jobForm, requiredSkills: e.target.value})}
                        placeholder="e.g., React, Node.js, TypeScript"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingJob ? 'Update Job' : 'Post Job'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowJobForm(false);
                    setEditingJob(null);
                    setJobForm({
                      title: '',
                      company: '',
                      location: '',
                      description: '',
                      salary: '',
                      requirements: '',
                      jobType: 'FULL_TIME',
                      isReferralJob: false,
                      minExperience: '',
                      requiredSkills: ''
                    });
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Job Form Modal */}
      {showAIJobForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    AI-Powered Job Posting
                  </h3>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Demo Mode Active
                    </span>
                    <span className="text-xs text-gray-500">Mock AI processing (no API calls)</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowAIJobForm(false);
                    setAiJobUrl('');
                    setAiPreview(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* URL Input Section */}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-200">
                  <h4 className="font-medium text-gray-800 mb-3">Step 1: Enter Job URL</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Paste a job listing URL from LinkedIn, Indeed, company career pages, etc.
                  </p>
                  <div className="flex gap-3">
                    <input
                      type="url"
                      value={aiJobUrl}
                      onChange={(e) => setAiJobUrl(e.target.value)}
                      placeholder="https://www.linkedin.com/jobs/view/..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      disabled={aiProcessing}
                    />
                    <button
                      onClick={handleAIPreview}
                      disabled={aiProcessing || !aiJobUrl.trim()}
                      className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {aiProcessing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          AI Preview
                        </>
                      )}
                    </button>
                  </div>
                  
                  {/* Processing Status */}
                  {aiProcessing && (
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2 text-blue-800">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-sm">
                          AI is analyzing the job posting... This may take a few moments.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Preview Section */}
                {aiPreview && (
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Step 2: AI-Generated Preview
                    </h4>
                    
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Title:</p>
                          <p className="text-sm text-gray-900 bg-white p-2 rounded border">{aiPreview.title}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Company:</p>
                          <p className="text-sm text-gray-900 bg-white p-2 rounded border">{aiPreview.company}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Location:</p>
                          <p className="text-sm text-gray-900 bg-white p-2 rounded border">{aiPreview.location}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Job Type:</p>
                          <p className="text-sm text-gray-900 bg-white p-2 rounded border">{aiPreview.jobType}</p>
                        </div>
                      </div>
                      
                      {aiPreview.salary && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">Salary:</p>
                          <p className="text-sm text-gray-900 bg-white p-2 rounded border">{aiPreview.salary}</p>
                        </div>
                      )}
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700">Description:</p>
                        <div className="text-sm text-gray-900 bg-white p-3 rounded border max-h-32 overflow-y-auto">
                          {aiPreview.description.split('\n').map((line, index) => (
                            <p key={index} className="mb-1">{line}</p>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700">Requirements:</p>
                        <div className="text-sm text-gray-900 bg-white p-3 rounded border max-h-24 overflow-y-auto">
                          {aiPreview.requirements.split('\n').map((line, index) => (
                            <p key={index} className="mb-1">{line}</p>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={handleAIPostJob}
                        disabled={aiProcessing}
                        className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {aiProcessing ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Posting Job...
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Post Job Directly
                          </>
                        )}
                      </button>
                      <button
                        onClick={applyAIPreviewToForm}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit Before Posting
                      </button>
                    </div>
                  </div>
                )}

                {/* Instructions */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h4 className="font-medium text-blue-800 mb-2">How it works:</h4>
                  <ol className="text-sm text-blue-700 space-y-1">
                    <li>1. Paste a job URL from any job site (LinkedIn, Indeed, company careers page)</li>
                    <li>2. AI will extract and rewrite the content to avoid copyright issues</li>
                    <li>3. Review the AI-generated content</li>
                    <li>4. Either post directly or edit before posting</li>
                  </ol>
                  <p className="text-xs text-blue-600 mt-2">
                    Note: Make sure you have configured your OpenAI API key in the backend settings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
