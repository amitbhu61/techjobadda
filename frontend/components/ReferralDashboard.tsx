import { useState, useEffect } from 'react';
import API from '../services/api';

interface Candidate {
  id: number;
  name: string;
  email: string;
  phone: string;
  resumeUrl: string;
  skills: string[];
  experienceYears: number;
  linkedinUrl: string;
}

interface JobPosting {
  id: number;
  title: string;
  company: string;
}

interface ReferralRequest {
  id: number;
  job: JobPosting;
  candidate: Candidate;
  status: 'PENDING' | 'ELIGIBLE' | 'INELIGIBLE' | 'APPROVED' | 'REJECTED';
  eligibilityMessage: string;
  createdAt: string;
  updatedAt: string;
}

export default function ReferralDashboard() {
  const [requests, setRequests] = useState<ReferralRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    fetchReferralRequests();
  }, []);

  const fetchReferralRequests = async () => {
    setLoading(true);
    try {
      const response = await API.get('/admin/referral/requests');
      setRequests(response.data || []);
    } catch (err) {
      setError('Failed to load referral requests');
      console.error('Error fetching referral requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (requestId: number, newStatus: string) => {
    setUpdating(requestId);
    try {
      await API.put(`/admin/referral/requests/${requestId}/status`, {
        status: newStatus
      });
      // Refresh the list
      await fetchReferralRequests();
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: 'bg-gray-100 text-gray-800',
      ELIGIBLE: 'bg-green-100 text-green-800',
      INELIGIBLE: 'bg-red-100 text-red-800',
      APPROVED: 'bg-blue-100 text-blue-800',
      REJECTED: 'bg-red-100 text-red-800'
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredRequests = filter === 'all' 
    ? requests 
    : requests.filter(r => r.status === filter);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <button 
          onClick={fetchReferralRequests}
          className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Referral Requests</h2>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Filter:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All ({requests.length})</option>
            <option value="ELIGIBLE">Eligible ({requests.filter(r => r.status === 'ELIGIBLE').length})</option>
            <option value="INELIGIBLE">Ineligible ({requests.filter(r => r.status === 'INELIGIBLE').length})</option>
            <option value="APPROVED">Approved ({requests.filter(r => r.status === 'APPROVED').length})</option>
            <option value="REJECTED">Rejected ({requests.filter(r => r.status === 'REJECTED').length})</option>
          </select>
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p>No referral requests found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Candidate</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Job</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Experience</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((request) => (
                <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div>
                      <p className="font-medium text-gray-900">{request.candidate.name}</p>
                      <p className="text-sm text-gray-500">{request.candidate.email}</p>
                      {request.candidate.linkedinUrl && (
                        <a 
                          href={request.candidate.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline"
                        >
                          LinkedIn ↗
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-medium text-gray-900">{request.job.title}</p>
                    <p className="text-sm text-gray-500">{request.job.company}</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-gray-900">{request.candidate.experienceYears} years</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {request.candidate.skills?.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                      {request.candidate.skills?.length > 3 && (
                        <span className="text-xs text-gray-400">+{request.candidate.skills.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(request.status)}`}>
                      {request.status}
                    </span>
                    {request.eligibilityMessage && (
                      <p className="text-xs text-gray-500 mt-1 max-w-xs truncate" title={request.eligibilityMessage}>
                        {request.eligibilityMessage}
                      </p>
                    )}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-500">
                    {formatDate(request.createdAt)}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      {request.candidate.resumeUrl && (
                        <a
                          href={request.candidate.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                        >
                          Resume
                        </a>
                      )}
                      {(request.status === 'ELIGIBLE' || request.status === 'PENDING') && (
                        <>
                          <button
                            onClick={() => updateStatus(request.id, 'APPROVED')}
                            disabled={updating === request.id}
                            className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                          >
                            {updating === request.id ? '...' : 'Approve'}
                          </button>
                          <button
                            onClick={() => updateStatus(request.id, 'REJECTED')}
                            disabled={updating === request.id}
                            className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                          >
                            {updating === request.id ? '...' : 'Reject'}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
