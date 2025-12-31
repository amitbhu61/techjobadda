import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

interface Role {
  name: string;
}

interface User {
  id: number;
  username: string;
  email: string;
  displayName: string;
  roles: Role[];
}

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  salary?: string;
}

interface JobApplication {
  id: number;
  job: Job;
  status: string;
  appliedAt: string;
}

interface SavedJob {
  id: number;
  job: Job;
  savedAt: string;
  notes: string;
}

interface ReferralRequest {
  id: number;
  job: Job;
  status: string;
  createdAt: string;
  eligibilityMessage: string;
}

interface Statistics {
  totalApplications: number;
  totalSavedJobs: number;
  totalReferralRequests: number;
}

interface ProfileData {
  user: User;
  statistics: Statistics;
  jobApplications: JobApplication[];
  savedJobs: SavedJob[];
  referralRequests: ReferralRequest[];
}

export default function UserProfile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'applications' | 'saved' | 'referrals'>('applications');
  const [isEditingName, setIsEditingName] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState('');

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const userDataStr = localStorage.getItem('user');
      if (!userDataStr) {
        navigate('/login');
        return;
      }

      const userData = JSON.parse(userDataStr);
      const response = await API.get(`/user/profile/${userData.id}`);
      setProfileData(response.data);
      setNewDisplayName(response.data.user.displayName);
    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDisplayName = async () => {
    if (!profileData || !newDisplayName.trim()) return;

    try {
      const response = await API.put(`/user/profile/update-name/${profileData.user.id}`, {
        displayName: newDisplayName.trim()
      });

      if (response.data.success) {
        setProfileData({
          ...profileData,
          user: {
            ...profileData.user,
            displayName: response.data.displayName
          }
        });
        setIsEditingName(false);
      }
    } catch (err) {
      console.error('Error updating display name:', err);
      alert('Failed to update display name');
    }
  };

  const handleRemoveSavedJob = async (jobId: number) => {
    if (!profileData) return;

    try {
      await API.delete(`/user/profile/save-job/${profileData.user.id}/${jobId}`);
      // Refresh profile data
      fetchUserProfile();
    } catch (err) {
      console.error('Error removing saved job:', err);
      alert('Failed to remove saved job');
    }
  };

  const getStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      'SUBMITTED': 'bg-blue-100 text-blue-800',
      'UNDER_REVIEW': 'bg-yellow-100 text-yellow-800',
      'SHORTLISTED': 'bg-purple-100 text-purple-800',
      'INTERVIEW_SCHEDULED': 'bg-indigo-100 text-indigo-800',
      'OFFERED': 'bg-green-100 text-green-800',
      'REJECTED': 'bg-red-100 text-red-800',
      'WITHDRAWN': 'bg-gray-100 text-gray-800',
      'ACCEPTED': 'bg-emerald-100 text-emerald-800',
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'ELIGIBLE': 'bg-green-100 text-green-800',
      'INELIGIBLE': 'bg-red-100 text-red-800',
      'APPROVED': 'bg-green-100 text-green-800',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">{error || 'Failed to load profile'}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-0">
            <div className="flex flex-col sm:flex-row items-center sm:space-x-6 text-center sm:text-left">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl sm:text-3xl font-bold flex-shrink-0">
                {profileData.user.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="mt-4 sm:mt-0">
                <div className="flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3">
                  {isEditingName ? (
                    <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                      <input
                        type="text"
                        value={newDisplayName}
                        onChange={(e) => setNewDisplayName(e.target.value)}
                        className="border border-gray-300 rounded px-3 py-1 text-xl sm:text-2xl font-bold w-full sm:w-auto text-center sm:text-left"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleUpdateDisplayName}
                          className="px-4 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingName(false);
                            setNewDisplayName(profileData.user.displayName);
                          }}
                          className="px-4 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                        {profileData.user.displayName}
                      </h1>
                      <button
                        onClick={() => setIsEditingName(true)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
                <p className="text-gray-600 mt-1">@{profileData.user.username}</p>
                <p className="text-gray-600 text-sm sm:text-base break-all">{profileData.user.email}</p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
                  {profileData.user.roles.map((role) => (
                    <span
                      key={role.name}
                      className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                    >
                      {role.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-blue-600">
                {profileData.statistics.totalApplications}
              </p>
              <p className="text-gray-600 mt-1">Jobs Applied</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-purple-600">
                {profileData.statistics.totalSavedJobs}
              </p>
              <p className="text-gray-600 mt-1">Saved Jobs</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-green-600">
                {profileData.statistics.totalReferralRequests}
              </p>
              <p className="text-gray-600 mt-1">Referral Requests</p>
            </div>
          </div>
        </div>

        {/* Activity Tabs */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b border-gray-200 overflow-x-auto">
            <nav className="flex min-w-max">
              <button
                onClick={() => setActiveTab('applications')}
                className={`px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === 'applications'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Applications ({profileData.jobApplications.length})
              </button>
              <button
                onClick={() => setActiveTab('saved')}
                className={`px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === 'saved'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Saved ({profileData.savedJobs.length})
              </button>
              <button
                onClick={() => setActiveTab('referrals')}
                className={`px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === 'referrals'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Referrals ({profileData.referralRequests.length})
              </button>
            </nav>
          </div>

          <div className="p-4 sm:p-6">
            {/* Job Applications Tab */}
            {activeTab === 'applications' && (
              <div className="space-y-4">
                {profileData.jobApplications.length === 0 ? (
                  <div className="text-center py-8 sm:py-12">
                    <p className="text-gray-500 text-base sm:text-lg">No job applications yet</p>
                    <button
                      onClick={() => navigate('/jobs')}
                      className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Browse Jobs
                    </button>
                  </div>
                ) : (
                  profileData.jobApplications.map((application) => (
                    <div
                      key={application.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                        <div className="flex-1">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                            {application.job.title}
                          </h3>
                          <p className="text-gray-600 text-sm sm:text-base">{application.job.company}</p>
                          <p className="text-xs sm:text-sm text-gray-500">{application.job.location}</p>
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:text-right">
                          <span
                            className={`px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(
                              application.status
                            )}`}
                          >
                            {application.status.replace('_', ' ')}
                          </span>
                          <p className="text-xs sm:text-sm text-gray-500 sm:mt-2">
                            {formatDate(application.appliedAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Saved Jobs Tab */}
            {activeTab === 'saved' && (
              <div className="space-y-4">
                {profileData.savedJobs.length === 0 ? (
                  <div className="text-center py-8 sm:py-12">
                    <p className="text-gray-500 text-base sm:text-lg">No saved jobs yet</p>
                    <button
                      onClick={() => navigate('/jobs')}
                      className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Browse Jobs
                    </button>
                  </div>
                ) : (
                  profileData.savedJobs.map((saved) => (
                    <div
                      key={saved.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                        <div className="flex-1">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                            {saved.job.title}
                          </h3>
                          <p className="text-gray-600 text-sm sm:text-base">{saved.job.company}</p>
                          <p className="text-xs sm:text-sm text-gray-500">{saved.job.location}</p>
                          {saved.job.salary && (
                            <p className="text-xs sm:text-sm text-green-600 font-medium mt-1">
                              {saved.job.salary}
                            </p>
                          )}
                          {saved.notes && (
                            <p className="text-xs sm:text-sm text-gray-600 mt-2 italic">
                              Note: {saved.notes}
                            </p>
                          )}
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0">
                          <p className="text-xs sm:text-sm text-gray-500">
                            {formatDate(saved.savedAt)}
                          </p>
                          <button
                            onClick={() => handleRemoveSavedJob(saved.job.id)}
                            className="px-3 py-1.5 sm:px-4 sm:py-2 bg-red-600 text-white rounded hover:bg-red-700 text-xs sm:text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Referral Requests Tab */}
            {activeTab === 'referrals' && (
              <div className="space-y-4">
                {profileData.referralRequests.length === 0 ? (
                  <div className="text-center py-8 sm:py-12">
                    <p className="text-gray-500 text-base sm:text-lg">No referral requests yet</p>
                    <button
                      onClick={() => navigate('/referral-jobs')}
                      className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Browse Referral Jobs
                    </button>
                  </div>
                ) : (
                  profileData.referralRequests.map((request) => (
                    <div
                      key={request.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                        <div className="flex-1">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                            {request.job.title}
                          </h3>
                          <p className="text-gray-600 text-sm sm:text-base">{request.job.company}</p>
                          {request.eligibilityMessage && (
                            <p className="text-xs sm:text-sm text-gray-600 mt-2">
                              {request.eligibilityMessage}
                            </p>
                          )}
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0">
                          <span
                            className={`px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(
                              request.status
                            )}`}
                          >
                            {request.status}
                          </span>
                          <p className="text-xs sm:text-sm text-gray-500">
                            {formatDate(request.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
