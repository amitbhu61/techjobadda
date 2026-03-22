import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot, orderBy, addDoc, serverTimestamp, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../src/config/firebase';
import API, { aiJobAPI } from '../services/api';

// Types
interface ChatSession {
  id: string;
  userName: string;
  userEmail: string;
  lastMessage: string;
  lastMessageTime: Timestamp;
  status: 'active' | 'closed';
  createdAt: Timestamp;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'admin';
  timestamp: Timestamp;
  read: boolean;
}

interface User {
  id: number;
  username: string;
  email: string;
  roles: string[];
  createdAt: string;
}

export default function AdminDashboard() {
  // Navigation & Auth
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Active Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'users' | 'chat' | 'referrals'>('overview');
  
  // Stats
  const [stats, setStats] = useState({
    totalJobs: 0,
    companiesHiring: 0,
    applicationsToday: 0
  });
  const [userStats, setUserStats] = useState({
    totalUsers: 0,
    adminCount: 0,
    regularUsers: 0
  });
  
  // Jobs
  const [jobs, setJobs] = useState<any[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState<any>(null);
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
    requiredSkills: '',
    applyUrl: ''
  });
  
  // AI Job
  const [showAIJobForm, setShowAIJobForm] = useState(false);
  const [aiJobUrl, setAiJobUrl] = useState('');
  const [aiPreview, setAiPreview] = useState<any>(null);
  
  // Paste Content
  const [showPasteForm, setShowPasteForm] = useState(false);
  const [pasteContent, setPasteContent] = useState('');
  const [pasteCompany, setPasteCompany] = useState('');
  const [pasteApplyUrl, setPasteApplyUrl] = useState('');
  const [pasteProcessing, setPasteProcessing] = useState(false);

  // Admin Job Filters
  const [jobFilter, setJobFilter] = useState({
    sortBy: 'newest',
    company: '',
    searchQuery: ''
  });
  const [uniqueCompanies, setUniqueCompanies] = useState<string[]>([]);
  const [aiProcessing, setAiProcessing] = useState(false);
  
  // Users
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  
  // Chat
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Sidebar collapsed
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Referrals
  const [referralRequests, setReferralRequests] = useState<any[]>([]);
  const [referralStats, setReferralStats] = useState({ 
    total: 0, 
    pending: 0, 
    eligible: 0, 
    approved: 0, 
    rejected: 0 
  });

  // Auth Check
  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userData || !token) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userData);
      const isAdmin = user.roles?.some((role: any) => role.name === 'ADMIN');
      
      if (!isAdmin) {
        alert('Access denied. Admin privileges required.');
        navigate('/');
        return;
      }

      setCurrentUser(user);
      fetchAllData();
    } catch (error) {
      navigate('/login');
    }
  }, [navigate]);

  // Fetch All Data
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, jobsRes, userStatsRes, referralRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/jobs'),
        API.get('/admin/users/stats').catch(() => ({ data: { totalUsers: 0, adminCount: 0, regularUsers: 0 } })),
        API.get('/admin/referral/requests').catch(() => ({ data: [] }))
      ]);
      
      setStats(statsRes.data);
      setJobs(jobsRes.data);
      setUserStats(userStatsRes.data);
      
      // Extract unique companies for filter dropdown
      const companies = [...new Set(jobsRes.data.map((j: any) => j.company).filter(Boolean))].sort();
      setUniqueCompanies(companies as string[]);
      
      // Process referral data
      const referrals = Array.isArray(referralRes.data) ? referralRes.data : [];
      setReferralRequests(referrals);
      setReferralStats({
        total: referrals.length,
        pending: referrals.filter((r: any) => r.status === 'PENDING').length,
        eligible: referrals.filter((r: any) => r.status === 'ELIGIBLE').length,
        approved: referrals.filter((r: any) => r.status === 'APPROVED').length,
        rejected: referrals.filter((r: any) => r.status === 'REJECTED').length
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Chat Sessions Listener
  useEffect(() => {
    const sessionsRef = collection(db, 'chatSessions');
    const q = query(sessionsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessions: ChatSession[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        sessions.push({
          id: doc.id,
          userName: data.userName || 'Unknown',
          userEmail: data.userEmail || '',
          lastMessage: data.lastMessage || '',
          lastMessageTime: data.lastMessageTime,
          status: data.status || 'active',
          createdAt: data.createdAt
        });
      });
      setChatSessions(sessions);
    }, (error) => {
      console.log('Chat not available:', error.message);
    });

    return () => unsubscribe();
  }, []);

  // Messages Listener
  useEffect(() => {
    if (!selectedChat) {
      setMessages([]);
      return;
    }

    const messagesRef = collection(db, 'chatSessions', selectedChat.id, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        msgs.push({
          id: doc.id,
          text: data.text,
          sender: data.sender,
          timestamp: data.timestamp,
          read: data.read
        });
      });
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedChat]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Fetch Users
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await API.get('/admin/users');
      setUsers(res.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  // Job Handlers
  const handleJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const jobData = {
        ...jobForm,
        minExperience: jobForm.minExperience ? parseInt(jobForm.minExperience) : null,
        requiredSkills: jobForm.requiredSkills 
          ? jobForm.requiredSkills.split(',').map(skill => skill.trim()).filter(Boolean)
          : []
      };
      
      if (editingJob) {
        await API.put(`/admin/jobs/${editingJob.id}`, jobData);
      } else {
        await API.post('/admin/jobs', jobData);
      }
      
      setShowJobForm(false);
      setEditingJob(null);
      resetJobForm();
      fetchAllData();
    } catch (error) {
      console.error('Error saving job:', error);
      alert('Error saving job');
    }
  };

  const resetJobForm = () => {
    setJobForm({
      title: '', company: '', location: '', description: '',
      salary: '', requirements: '', jobType: 'FULL_TIME',
      isReferralJob: false, minExperience: '', requiredSkills: '', applyUrl: ''
    });
  };

  // Filter and sort jobs
  const getFilteredJobs = () => {
    let filtered = [...jobs];
    
    // Filter by search query
    if (jobFilter.searchQuery) {
      const query = jobFilter.searchQuery.toLowerCase();
      filtered = filtered.filter(job => 
        job.title?.toLowerCase().includes(query) ||
        job.company?.toLowerCase().includes(query) ||
        job.location?.toLowerCase().includes(query)
      );
    }
    
    // Filter by company
    if (jobFilter.company) {
      filtered = filtered.filter(job => job.company === jobFilter.company);
    }
    
    // Sort
    switch (jobFilter.sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.postedDate || 0).getTime() - new Date(a.postedDate || 0).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.postedDate || 0).getTime() - new Date(b.postedDate || 0).getTime());
        break;
      case 'company':
        filtered.sort((a, b) => (a.company || '').localeCompare(b.company || ''));
        break;
      case 'title':
        filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      default:
        break;
    }
    
    return filtered;
  };

  const filteredJobs = getFilteredJobs();

  const handleEditJob = (job: any) => {
    setEditingJob(job);
    setJobForm({
      title: job.title || '', company: job.company || '', location: job.location || '',
      description: job.description || '', salary: job.salary || '', requirements: job.requirements || '',
      jobType: job.jobType || 'FULL_TIME', isReferralJob: job.isReferralJob || false,
      minExperience: job.minExperience || '', requiredSkills: job.requiredSkills?.join(', ') || '',
      applyUrl: job.applyUrl || ''
    });
    setShowJobForm(true);
  };

  // Handle Paste Content Processing
  const handlePasteContentProcess = async () => {
    if (!pasteContent.trim() || pasteContent.length < 50) {
      alert('Please paste at least 50 characters of job content');
      return;
    }
    setPasteProcessing(true);
    try {
      const response = await aiJobAPI.processJobFromContent(pasteContent, pasteCompany, pasteApplyUrl);
      if (response.data.success) {
        const preview = response.data.preview;
        setJobForm({
          title: preview.title || '',
          company: preview.company || pasteCompany || '',
          location: preview.location || '',
          description: preview.description || '',
          salary: preview.salary || '',
          requirements: preview.requirements || '',
          jobType: preview.jobType || 'FULL_TIME',
          isReferralJob: false,
          minExperience: '',
          requiredSkills: '',
          applyUrl: pasteApplyUrl || preview.applyUrl || ''
        });
        setShowPasteForm(false);
        setShowJobForm(true);
        setPasteContent('');
        setPasteCompany('');
        setPasteApplyUrl('');
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error processing content');
    } finally {
      setPasteProcessing(false);
    }
  };

  const handleDeleteJob = async (jobId: number) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await API.delete(`/admin/jobs/${jobId}`);
        fetchAllData();
      } catch (error) {
        alert('Error deleting job');
      }
    }
  };

  // Update Referral Status
  const updateReferralStatus = async (requestId: number, newStatus: string) => {
    try {
      await API.put(`/admin/referral/requests/${requestId}/status`, { status: newStatus });
      fetchAllData();
    } catch (error) {
      console.error('Error updating referral status:', error);
      alert('Failed to update status');
    }
  };

  // AI Job Handlers
  const handleAIPreview = async () => {
    if (!aiJobUrl.trim()) return;
    setAiProcessing(true);
    try {
      const response = await aiJobAPI.previewJobFromUrl(aiJobUrl);
      if (response.data.success) {
        setAiPreview(response.data.preview);
      }
    } catch (error) {
      alert('Error processing job URL');
    } finally {
      setAiProcessing(false);
    }
  };

  const applyAIPreview = () => {
    if (aiPreview) {
      setJobForm({
        title: aiPreview.title || '', company: aiPreview.company || '', location: aiPreview.location || '',
        description: aiPreview.description || '', salary: aiPreview.salary || '', requirements: aiPreview.requirements || '',
        jobType: aiPreview.jobType || 'FULL_TIME', isReferralJob: false, minExperience: '', requiredSkills: '',
        applyUrl: aiJobUrl || ''
      });
      setShowAIJobForm(false);
      setShowJobForm(true);
      setAiPreview(null);
      setAiJobUrl('');
    }
  };

  // Chat Handlers
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    const text = newMessage.trim();
    setNewMessage('');

    try {
      await addDoc(collection(db, 'chatSessions', selectedChat.id, 'messages'), {
        text,
        sender: 'admin',
        timestamp: serverTimestamp(),
        read: false
      });
      await updateDoc(doc(db, 'chatSessions', selectedChat.id), {
        lastMessage: text,
        lastMessageTime: serverTimestamp()
      });
    } catch (error) {
      setNewMessage(text);
    }
  };

  const closeChat = async (sessionId: string) => {
    try {
      await updateDoc(doc(db, 'chatSessions', sessionId), { status: 'closed' });
      if (selectedChat?.id === sessionId) setSelectedChat(null);
    } catch (error) {
      console.error('Error closing chat:', error);
    }
  };

  // User Handlers
  const handleDeleteUser = async (userId: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await API.delete(`/admin/users/${userId}`);
        fetchUsers();
        fetchAllData();
      } catch (error) {
        alert('Error deleting user');
      }
    }
  };

  // Helpers
  const formatTime = (timestamp: Timestamp) => {
    if (!timestamp) return '';
    return timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp: Timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return formatTime(timestamp);
    if (diffDays === 1) return 'Yesterday';
    return date.toLocaleDateString();
  };

  const activeChats = chatSessions.filter(c => c.status === 'active').length;

  // Logout handler
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      navigate('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'} 
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
        fixed lg:relative
        inset-y-0 left-0
        w-64 lg:w-auto
        bg-gray-800 border-r border-gray-700 
        transition-all duration-300 
        flex flex-col
        z-50
      `}>
        {/* Logo */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              {!sidebarCollapsed && <span className="text-white font-semibold">Techcareeradda</span>}
            </div>
            {/* Mobile close button */}
            <button 
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'overview', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
            { id: 'jobs', label: 'Jobs', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
            { id: 'referrals', label: 'Referrals', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', badge: referralStats.pending + referralStats.eligible },
            { id: 'users', label: 'Users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
            { id: 'chat', label: 'Chat Support', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z', badge: activeChats }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id as any); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
              </svg>
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{item.badge}</span>
                  )}
                </>
              )}
              {sidebarCollapsed && item.badge && item.badge > 0 && (
                <span className="absolute left-12 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Collapse Button - Desktop only */}
        <div className="hidden lg:block p-4 border-t border-gray-700 space-y-2">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-700"
          >
            <svg className={`w-5 h-5 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:text-white hover:bg-red-600 rounded-lg transition-all"
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden lg:ml-0">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl lg:text-2xl font-bold text-white capitalize">{activeTab}</h1>
                <p className="text-gray-400 text-sm hidden sm:block">Welcome back, {currentUser?.username || 'Admin'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {activeTab === 'jobs' && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  <button
                    onClick={() => setShowAIJobForm(true)}
                    className="px-3 sm:px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 flex items-center gap-2 text-sm whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    AI Import
                  </button>
                  <button
                    onClick={() => setShowPasteForm(true)}
                    className="px-3 sm:px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 flex items-center gap-2 text-sm whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    Paste Content
                  </button>
                  <button
                    onClick={() => { resetJobForm(); setEditingJob(null); setShowJobForm(true); }}
                    className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Job
                  </button>
                </div>
              )}
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                {currentUser?.username?.charAt(0).toUpperCase() || 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-3 sm:p-4 lg:p-6 min-h-[calc(100vh-80px)] lg:h-[calc(100vh-80px)] overflow-y-auto">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Jobs</p>
                      <p className="text-3xl font-bold text-white mt-1">{stats.totalJobs}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Total Users</p>
                      <p className="text-3xl font-bold text-white mt-1">{userStats.totalUsers}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Companies</p>
                      <p className="text-3xl font-bold text-white mt-1">{stats.companiesHiring}</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setActiveTab('chat')}
                  className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-colors text-left"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Active Chats</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-3xl font-bold text-white">{activeChats}</p>
                        {activeChats > 0 && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>}
                      </div>
                    </div>
                    <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                  </div>
                </button>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Jobs */}
                <div className="bg-gray-800 rounded-xl border border-gray-700">
                  <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                    <h3 className="text-white font-semibold">Recent Jobs</h3>
                    <button onClick={() => setActiveTab('jobs')} className="text-blue-400 text-sm hover:text-blue-300">View All</button>
                  </div>
                  <div className="p-4 space-y-3">
                    {jobs.slice(0, 5).map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                        <div>
                          <p className="text-white font-medium">{job.title}</p>
                          <p className="text-gray-400 text-sm">{job.company}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${job.isReferralJob ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                          {job.isReferralJob ? 'Referral' : 'Normal'}
                        </span>
                      </div>
                    ))}
                    {jobs.length === 0 && <p className="text-gray-500 text-center py-4">No jobs yet</p>}
                  </div>
                </div>

                {/* Recent Chats */}
                <div className="bg-gray-800 rounded-xl border border-gray-700">
                  <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                    <h3 className="text-white font-semibold">Recent Chats</h3>
                    <button onClick={() => setActiveTab('chat')} className="text-blue-400 text-sm hover:text-blue-300">View All</button>
                  </div>
                  <div className="p-4 space-y-3">
                    {chatSessions.slice(0, 5).map((chat) => (
                      <div 
                        key={chat.id} 
                        onClick={() => { setSelectedChat(chat); setActiveTab('chat'); }}
                        className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg cursor-pointer hover:bg-gray-700"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                            {chat.userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white font-medium">{chat.userName}</p>
                            <p className="text-gray-400 text-xs truncate max-w-[150px]">{chat.lastMessage || 'No messages'}</p>
                          </div>
                        </div>
                        <span className={`w-2 h-2 rounded-full ${chat.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}`}></span>
                      </div>
                    ))}
                    {chatSessions.length === 0 && <p className="text-gray-500 text-center py-4">No chats yet</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Jobs Tab */}
          {activeTab === 'jobs' && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input
                        type="text"
                        value={jobFilter.searchQuery}
                        onChange={(e) => setJobFilter({...jobFilter, searchQuery: e.target.value})}
                        placeholder="Search jobs by title, company, location..."
                        className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  
                  {/* Company Filter */}
                  <div className="w-full lg:w-48">
                    <select
                      value={jobFilter.company}
                      onChange={(e) => setJobFilter({...jobFilter, company: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Companies</option>
                      {uniqueCompanies.map((company) => (
                        <option key={company} value={company}>{company}</option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Sort By */}
                  <div className="w-full lg:w-40">
                    <select
                      value={jobFilter.sortBy}
                      onChange={(e) => setJobFilter({...jobFilter, sortBy: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="company">By Company</option>
                      <option value="title">By Title</option>
                    </select>
                  </div>
                  
                  {/* Clear Filters */}
                  {(jobFilter.searchQuery || jobFilter.company || jobFilter.sortBy !== 'newest') && (
                    <button
                      onClick={() => setJobFilter({ sortBy: 'newest', company: '', searchQuery: '' })}
                      className="px-4 py-2 bg-red-600/20 text-red-400 border border-red-600/50 rounded-lg hover:bg-red-600/30"
                    >
                      Clear
                    </button>
                  )}
                </div>
                
                {/* Filter Stats */}
                <div className="mt-3 flex items-center gap-4 text-sm text-gray-400">
                  <span>Showing {filteredJobs.length} of {jobs.length} jobs</span>
                  {jobFilter.company && <span className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded">Company: {jobFilter.company}</span>}
                  {jobFilter.searchQuery && <span className="px-2 py-1 bg-green-600/20 text-green-400 rounded">Search: "{jobFilter.searchQuery}"</span>}
                </div>
              </div>

              {/* Jobs Table */}
              <div className="bg-gray-800 rounded-xl border border-gray-700">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Job Title</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Company</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Location</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Type</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Apply URL</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Posted</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {filteredJobs.map((job) => (
                        <tr key={job.id} className="hover:bg-gray-700/50">
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-white font-medium">{job.title}</p>
                              {job.id && <p className="text-gray-500 text-xs">ID: #{job.id}</p>}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-300">{job.company}</td>
                          <td className="px-6 py-4 text-gray-300">{job.location}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 text-xs rounded-full ${job.isReferralJob ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                              {job.isReferralJob ? 'Referral' : job.jobType?.replace('_', ' ') || 'Full Time'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {job.applyUrl ? (
                              <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:text-green-300 text-xs flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                External
                              </a>
                            ) : (
                              <span className="text-gray-500 text-xs">Internal</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-gray-400 text-sm">{job.postedDate ? new Date(job.postedDate).toLocaleDateString() : 'N/A'}</td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button onClick={() => handleEditJob(job)} className="text-blue-400 hover:text-blue-300">Edit</button>
                              <button onClick={() => handleDeleteJob(job.id)} className="text-red-400 hover:text-red-300">Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredJobs.length === 0 && <p className="text-gray-500 text-center py-8">No jobs found matching filters</p>}
                </div>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              {/* User Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <p className="text-gray-400 text-sm">Total Users</p>
                  <p className="text-3xl font-bold text-white mt-1">{userStats.totalUsers}</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <p className="text-gray-400 text-sm">Regular Users</p>
                  <p className="text-3xl font-bold text-green-400 mt-1">{userStats.regularUsers}</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <p className="text-gray-400 text-sm">Admins</p>
                  <p className="text-3xl font-bold text-purple-400 mt-1">{userStats.adminCount}</p>
                </div>
              </div>

              {/* Users Table */}
              <div className="bg-gray-800 rounded-xl border border-gray-700">
                {usersLoading ? (
                  <div className="p-8 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div></div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-700/50">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">ID</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Username</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Email</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Role</th>
                          <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-700">
                        {users.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-700/50">
                            <td className="px-6 py-4 text-gray-400">#{user.id}</td>
                            <td className="px-6 py-4 text-white font-medium">{user.username}</td>
                            <td className="px-6 py-4 text-gray-300">{user.email}</td>
                            <td className="px-6 py-4">
                              {user.roles?.includes('ADMIN') ? (
                                <span className="px-2 py-1 text-xs rounded-full bg-purple-500/20 text-purple-400">Admin</span>
                              ) : (
                                <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400">User</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              {!user.roles?.includes('ADMIN') && (
                                <button onClick={() => handleDeleteUser(user.id)} className="text-red-400 hover:text-red-300 text-sm">Delete</button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {users.length === 0 && <p className="text-gray-500 text-center py-8">No users found</p>}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Referrals Tab */}
          {activeTab === 'referrals' && (
            <div className="space-y-6">
              {/* Referral Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <div className="bg-gray-800 rounded-xl p-4 lg:p-6 border border-gray-700">
                  <p className="text-gray-400 text-xs lg:text-sm">Pending</p>
                  <p className="text-2xl lg:text-3xl font-bold text-yellow-400 mt-1">{referralStats.pending}</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 lg:p-6 border border-gray-700">
                  <p className="text-gray-400 text-xs lg:text-sm">Eligible</p>
                  <p className="text-2xl lg:text-3xl font-bold text-blue-400 mt-1">{referralStats.eligible}</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 lg:p-6 border border-gray-700">
                  <p className="text-gray-400 text-xs lg:text-sm">Approved</p>
                  <p className="text-2xl lg:text-3xl font-bold text-green-400 mt-1">{referralStats.approved}</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 lg:p-6 border border-gray-700">
                  <p className="text-gray-400 text-xs lg:text-sm">Rejected</p>
                  <p className="text-2xl lg:text-3xl font-bold text-red-400 mt-1">{referralStats.rejected}</p>
                </div>
              </div>

              {/* Referrals Table - Mobile Card View / Desktop Table */}
              <div className="bg-gray-800 rounded-xl border border-gray-700">
                <div className="p-4 border-b border-gray-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <h3 className="text-white font-semibold">👥 Referral Requests ({referralRequests.length})</h3>
                  <button onClick={fetchAllData} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                    🔄 Refresh
                  </button>
                </div>
                
                {referralRequests.length === 0 ? (
                  <div className="p-8 lg:p-12 text-center">
                    <p className="text-gray-400 mb-2">No referral requests yet</p>
                    <p className="text-gray-500 text-sm">When candidates apply for referral jobs, they'll appear here.</p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card View */}
                    <div className="lg:hidden divide-y divide-gray-700">
                      {referralRequests.map((request: any) => (
                        <div key={request.id} className="p-4 space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-white font-medium">{request.candidate?.name}</p>
                              <p className="text-gray-400 text-sm">{request.candidate?.email}</p>
                            </div>
                            <select
                              value={request.status}
                              onChange={(e) => updateReferralStatus(request.id, e.target.value)}
                              className={`px-2 py-1 rounded-lg text-xs font-medium bg-gray-700 border border-gray-600 ${
                                request.status === 'APPROVED' ? 'text-green-400' :
                                request.status === 'REJECTED' ? 'text-red-400' :
                                request.status === 'ELIGIBLE' ? 'text-blue-400' :
                                'text-yellow-400'
                              }`}
                            >
                              <option value="PENDING">Pending</option>
                              <option value="ELIGIBLE">Eligible</option>
                              <option value="INELIGIBLE">Ineligible</option>
                              <option value="APPROVED">Approved</option>
                              <option value="REJECTED">Rejected</option>
                            </select>
                          </div>
                          <div className="text-sm">
                            <p className="text-gray-400">Job: <span className="text-white">{request.job?.title}</span></p>
                            <p className="text-gray-400">Company: <span className="text-white">{request.job?.company}</span></p>
                            <p className="text-gray-400">Experience: <span className="text-white">{request.candidate?.experienceYears || 0} years</span></p>
                          </div>
                          {(request.status === 'PENDING' || request.status === 'ELIGIBLE') && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => updateReferralStatus(request.id, 'APPROVED')}
                                className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm"
                              >
                                ✓ Approve
                              </button>
                              <button
                                onClick={() => updateReferralStatus(request.id, 'REJECTED')}
                                className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg text-sm"
                              >
                                ✕ Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden lg:block overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-700/50">
                          <tr>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Candidate</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Job</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Experience</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                          {referralRequests.map((request: any) => (
                            <tr key={request.id} className="hover:bg-gray-700/30">
                              <td className="px-6 py-4">
                                <div>
                                  <p className="text-white font-medium">{request.candidate?.name}</p>
                                  <p className="text-gray-400 text-sm">{request.candidate?.email}</p>
                                  {request.candidate?.phone && (
                                    <p className="text-gray-500 text-xs">{request.candidate?.phone}</p>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-white font-medium">{request.job?.title}</p>
                                <p className="text-gray-400 text-sm">{request.job?.company}</p>
                              </td>
                              <td className="px-6 py-4">
                                <p className="text-gray-300">{request.candidate?.experienceYears || 0} years</p>
                                {request.candidate?.skills && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {request.candidate.skills.slice(0, 3).map((skill: string, idx: number) => (
                                      <span key={idx} className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded text-xs">
                                        {skill}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <select
                                  value={request.status}
                                  onChange={(e) => updateReferralStatus(request.id, e.target.value)}
                                  className={`px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-700 border border-gray-600 cursor-pointer ${
                                    request.status === 'APPROVED' ? 'text-green-400' :
                                    request.status === 'REJECTED' ? 'text-red-400' :
                                    request.status === 'ELIGIBLE' ? 'text-blue-400' :
                                    request.status === 'INELIGIBLE' ? 'text-gray-400' :
                                    'text-yellow-400'
                                  }`}
                                >
                                  <option value="PENDING">Pending</option>
                                  <option value="ELIGIBLE">Eligible</option>
                                  <option value="INELIGIBLE">Ineligible</option>
                                  <option value="APPROVED">Approved</option>
                                  <option value="REJECTED">Rejected</option>
                                </select>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex gap-2">
                                  {(request.status === 'PENDING' || request.status === 'ELIGIBLE') && (
                                    <>
                                      <button
                                        onClick={() => updateReferralStatus(request.id, 'APPROVED')}
                                        className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                                      >
                                        ✓ Approve
                                      </button>
                                      <button
                                        onClick={() => updateReferralStatus(request.id, 'REJECTED')}
                                        className="px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                                      >
                                        ✕ Reject
                                      </button>
                                    </>
                                  )}
                                  {request.candidate?.resumeUrl && (
                                    <a
                                      href={request.candidate.resumeUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                                    >
                                      📄 Resume
                                    </a>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <div className="h-[calc(100vh-160px)] flex flex-col lg:flex-row gap-4 lg:gap-6">
              {/* Chat List */}
              <div className={`${selectedChat ? 'hidden lg:flex' : 'flex'} w-full lg:w-80 bg-gray-800 rounded-xl border border-gray-700 flex-col`}>
                <div className="p-4 border-b border-gray-700">
                  <h3 className="text-white font-semibold">Conversations ({chatSessions.length})</h3>
                </div>
                <div className="flex-1 overflow-y-auto max-h-[60vh] lg:max-h-none">
                  {chatSessions.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => setSelectedChat(chat)}
                      className={`p-4 border-b border-gray-700 cursor-pointer hover:bg-gray-700/50 transition-colors ${
                        selectedChat?.id === chat.id ? 'bg-blue-600/20 border-l-2 border-l-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {chat.userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-white font-medium truncate">{chat.userName}</p>
                            <span className={`w-2 h-2 rounded-full ${chat.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}`}></span>
                          </div>
                          <p className="text-gray-400 text-xs truncate">{chat.userEmail}</p>
                          <p className="text-gray-500 text-xs mt-1 truncate">{chat.lastMessage || 'No messages'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {chatSessions.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      <svg className="w-12 h-12 mx-auto mb-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <p>No conversations yet</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Messages */}
              <div className={`${selectedChat ? 'flex' : 'hidden lg:flex'} flex-1 bg-gray-800 rounded-xl border border-gray-700 flex-col`}>
                {selectedChat ? (
                  <>
                    {/* Chat Header */}
                    <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {/* Mobile back button */}
                        <button
                          onClick={() => setSelectedChat(null)}
                          className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {selectedChat.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-medium">{selectedChat.userName}</p>
                          <p className="text-gray-400 text-xs">{selectedChat.userEmail}</p>
                        </div>
                      </div>
                      {selectedChat.status === 'active' && (
                        <button
                          onClick={() => closeChat(selectedChat.id)}
                          className="px-3 py-1 text-sm text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          Close Chat
                        </button>
                      )}
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[85%] lg:max-w-[70%] px-4 py-2 rounded-2xl ${
                            msg.sender === 'admin'
                              ? 'bg-blue-600 text-white rounded-br-md'
                              : 'bg-gray-700 text-white rounded-bl-md'
                          }`}>
                            <p className="text-sm">{msg.text}</p>
                            <p className="text-xs mt-1 opacity-70">{formatTime(msg.timestamp)}</p>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Reply Input */}
                    {selectedChat.status === 'active' ? (
                      <form onSubmit={sendMessage} className="p-4 border-t border-gray-700">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type your reply..."
                            className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                          />
                          <button
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50"
                          >
                            Send
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="p-4 border-t border-gray-700 text-center text-gray-500">
                        This conversation has been closed
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <svg className="w-16 h-16 mx-auto mb-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <p className="text-lg">Select a conversation</p>
                      <p className="text-sm">Choose a chat from the list to start replying</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Job Form Modal */}
      {showJobForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">{editingJob ? 'Edit Job' : 'Add New Job'}</h2>
              <button onClick={() => setShowJobForm(false)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleJobSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Job Title</label>
                  <input type="text" value={jobForm.title} onChange={(e) => setJobForm({...jobForm, title: e.target.value})} required
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Company</label>
                  <input type="text" value={jobForm.company} onChange={(e) => setJobForm({...jobForm, company: e.target.value})} required
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Location</label>
                  <input type="text" value={jobForm.location} onChange={(e) => setJobForm({...jobForm, location: e.target.value})} required
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Salary</label>
                  <input type="text" value={jobForm.salary} onChange={(e) => setJobForm({...jobForm, salary: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Description</label>
                <textarea value={jobForm.description} onChange={(e) => setJobForm({...jobForm, description: e.target.value})} rows={4} required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Requirements</label>
                <textarea value={jobForm.requirements} onChange={(e) => setJobForm({...jobForm, requirements: e.target.value})} rows={3}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Apply URL (External Link)</label>
                <input type="url" value={jobForm.applyUrl} onChange={(e) => setJobForm({...jobForm, applyUrl: e.target.value})}
                  placeholder="https://company.com/careers/apply"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                <p className="text-gray-500 text-xs mt-1">Users will be redirected to this URL when they click "Apply Now"</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Job Type</label>
                  <select value={jobForm.jobType} onChange={(e) => setJobForm({...jobForm, jobType: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white">
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input type="checkbox" id="referral" checked={jobForm.isReferralJob} 
                    onChange={(e) => setJobForm({...jobForm, isReferralJob: e.target.checked})}
                    className="w-4 h-4 rounded" />
                  <label htmlFor="referral" className="text-gray-300">Referral Job</label>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowJobForm(false)} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  {editingJob ? 'Update Job' : 'Create Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Job Modal */}
      {showAIJobForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl w-full max-w-xl">
            <div className="p-6 border-b border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">AI Job Import</h2>
              <button onClick={() => { setShowAIJobForm(false); setAiPreview(null); setAiJobUrl(''); }} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Job URL</label>
                <div className="flex gap-2">
                  <input type="url" value={aiJobUrl} onChange={(e) => setAiJobUrl(e.target.value)} placeholder="https://..."
                    className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                  <button type="button" onClick={handleAIPreview} disabled={aiProcessing || !aiJobUrl.trim()}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50">
                    {aiProcessing ? 'Processing...' : 'Fetch'}
                  </button>
                </div>
              </div>
              {aiPreview && (
                <div className="bg-gray-700/50 rounded-lg p-4 space-y-3">
                  <p className="text-white font-medium">{aiPreview.title}</p>
                  <p className="text-gray-400 text-sm">{aiPreview.company} • {aiPreview.location}</p>
                  <div className="bg-green-900/30 border border-green-600/50 rounded-lg p-3">
                    <p className="text-green-400 text-xs font-medium mb-1">✓ Apply URL (Auto-set)</p>
                    <p className="text-gray-300 text-sm truncate">{aiJobUrl}</p>
                    <p className="text-gray-500 text-xs mt-1">Users clicking "Apply Now" will be redirected here</p>
                  </div>
                  <button onClick={applyAIPreview} className="w-full mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    Use This Job
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Paste Content Modal */}
      {showPasteForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-white">📋 Paste Job Content</h2>
                <p className="text-gray-400 text-sm mt-1">Paste job details from any source. AI will extract & format it.</p>
              </div>
              <button 
                onClick={() => { setShowPasteForm(false); setPasteContent(''); setPasteCompany(''); setPasteApplyUrl(''); }} 
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Company Name (Optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Company Name (Optional)</label>
                <input
                  type="text"
                  value={pasteCompany}
                  onChange={(e) => setPasteCompany(e.target.value)}
                  placeholder="e.g., Google, Microsoft, Amazon..."
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              
              {/* Apply URL */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Apply URL (Original Job Link)</label>
                <input
                  type="url"
                  value={pasteApplyUrl}
                  onChange={(e) => setPasteApplyUrl(e.target.value)}
                  placeholder="https://company.com/careers/job-123"
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-gray-500 text-xs mt-1">Users will be redirected here when they click "Apply Now"</p>
              </div>

              {/* Job Content */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Job Content *</label>
                <textarea
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  placeholder="Paste the entire job description here...

Example:
Software Engineer - Google Cloud

Location: Bangalore, India
Experience: 3-5 years

About the role:
We are looking for a talented Software Engineer...

Requirements:
- Bachelor's degree in Computer Science
- Experience with distributed systems
..."
                  rows={12}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                />
                <p className="text-gray-500 text-xs mt-1">
                  {pasteContent.length} characters {pasteContent.length < 50 && pasteContent.length > 0 && '(minimum 50 required)'}
                </p>
              </div>

              {/* Process Button */}
              <button
                onClick={handlePasteContentProcess}
                disabled={pasteProcessing || pasteContent.length < 50}
                className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {pasteProcessing ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing with AI...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Extract & Format with AI
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
