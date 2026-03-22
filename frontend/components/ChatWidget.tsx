import { useState, useEffect, useRef } from 'react';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db, auth } from '../src/config/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

// Telegram Bot Configuration from environment variables
const TELEGRAM_BOT_TOKEN = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = import.meta.env.VITE_TELEGRAM_CHAT_ID;

// Send notification to Telegram
const sendTelegramNotification = async (userName: string, userEmail: string, message: string) => {
  try {
    const text = `🔔 *New Chat Message*\n\n👤 *From:* ${userName}\n📧 *Email:* ${userEmail}\n\n💬 *Message:*\n${message}\n\n🔗 [Open Admin Panel](http://localhost:5173/admin)`;
    
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text,
        parse_mode: 'Markdown'
      })
    });
  } catch (error) {
    console.log('Telegram notification failed:', error);
  }
};

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'admin';
  timestamp: Timestamp;
  read: boolean;
}

interface ChatSession {
  odisUserI: string;
  userEmail: string;
  userName: string;
  createdAt: Timestamp;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [guestInfo, setGuestInfo] = useState({ name: '', email: '' });
  const [chatSessionId, setChatSessionId] = useState<string | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check if user is admin - hide chat for admins
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        const adminCheck = parsedUser.roles?.some((role: any) => role.name === 'ADMIN');
        setIsAdmin(adminCheck);
      } catch {
        setIsAdmin(false);
      }
    }
  }, []);

  // Check auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        setGuestInfo({
          name: currentUser.displayName || 'User',
          email: currentUser.email || ''
        });
      }
    });
    return () => unsubscribe();
  }, []);

  // Load existing chat session from localStorage
  useEffect(() => {
    const savedSessionId = localStorage.getItem('chat_session_id');
    const savedGuestInfo = localStorage.getItem('guest_info');
    
    if (savedSessionId) {
      setChatSessionId(savedSessionId);
      setIsStarted(true);
    }
    
    if (savedGuestInfo) {
      try {
        const parsedGuestInfo = JSON.parse(savedGuestInfo);
        setGuestInfo(parsedGuestInfo);
      } catch (e) {
        console.error('Failed to parse guest info:', e);
      }
    }
  }, []);

  // Subscribe to messages when chat session exists
  useEffect(() => {
    if (!chatSessionId) return;

    const messagesRef = collection(db, 'chatSessions', chatSessionId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newMessages: Message[] = [];
      let unread = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        newMessages.push({
          id: doc.id,
          text: data.text,
          sender: data.sender,
          timestamp: data.timestamp,
          read: data.read
        });
        if (data.sender === 'admin' && !data.read && !isOpen) {
          unread++;
        }
      });
      setMessages(newMessages);
      setUnreadCount(unread);
    });

    return () => unsubscribe();
  }, [chatSessionId, isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Reset unread when opening
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  const startChat = async () => {
    if (!guestInfo.name.trim() || !guestInfo.email.trim()) {
      alert('Please enter your name and email');
      return;
    }

    setLoading(true);
    try {
      // Create a new chat session
      const sessionRef = await addDoc(collection(db, 'chatSessions'), {
        odisUserI: user?.uid || `guest_${Date.now()}`,
        userEmail: guestInfo.email,
        userName: guestInfo.name,
        createdAt: serverTimestamp(),
        lastMessage: '',
        lastMessageTime: serverTimestamp(),
        status: 'active'
      });

      setChatSessionId(sessionRef.id);
      localStorage.setItem('chat_session_id', sessionRef.id);
      localStorage.setItem('guest_info', JSON.stringify(guestInfo));
      setIsStarted(true);

      // Send welcome message
      await addDoc(collection(db, 'chatSessions', sessionRef.id, 'messages'), {
        text: `Hi ${guestInfo.name}! 👋 Welcome to Techcareeradda support. How can we help you today?`,
        sender: 'admin',
        timestamp: serverTimestamp(),
        read: false
      });
    } catch (error) {
      console.error('Error starting chat:', error);
      alert('Failed to start chat. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatSessionId) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    try {
      await addDoc(collection(db, 'chatSessions', chatSessionId, 'messages'), {
        text: messageText,
        sender: 'user',
        timestamp: serverTimestamp(),
        read: false
      });

      // Send Telegram notification to admin
      sendTelegramNotification(guestInfo.name, guestInfo.email, messageText);

      // Update last message in session
      // Note: In production, you'd update the session document here
    } catch (error) {
      console.error('Error sending message:', error);
      setNewMessage(messageText); // Restore message on error
    }
  };

  const formatTime = (timestamp: Timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const endChat = () => {
    localStorage.removeItem('chat_session_id');
    setChatSessionId(null);
    setIsStarted(false);
    setMessages([]);
    setIsOpen(false);
  };

  return (
    <>
      {/* Hide chat widget only for admin users */}
      {isAdmin ? null : (
        <>
          {/* Chat Button */}
          <div className="fixed bottom-36 right-4 sm:right-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-50 group flex items-center gap-3 flex-row-reverse">
            {/* Text Label - Outside Circle (Right side) */}
            {!isOpen && (
              <div className="flex flex-col items-start">
                <span className="hidden sm:block font-bold text-gray-800 text-sm bg-white px-4 py-2 rounded-lg shadow-md group-hover:shadow-lg transition-all">
                  Chat with us!
                </span>
                <div className="hidden sm:block w-2 h-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mt-1 mb-1 ml-2"></div>
              </div>
            )}
            
            {/* Icon Circle Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 flex items-center justify-center text-white hover:scale-110 flex-shrink-0"
              aria-label="Open chat"
            >
              {isOpen ? (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <>
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                      {unreadCount}
                    </span>
                  )}
                </>
              )}
            </button>
          </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold">Techcareeradda</h3>
                  <p className="text-xs text-white/80">We typically reply within minutes</p>
                </div>
              </div>
              {isStarted && (
                <button 
                  onClick={endChat}
                  className="text-white/80 hover:text-white text-xs underline"
                >
                  End Chat
                </button>
              )}
            </div>
          </div>

          {!isStarted ? (
            /* Show login/signup or start chat form based on auth */
            authLoading ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500 text-sm mt-2">Loading...</p>
              </div>
            ) : !user ? (
              /* Login/Signup Prompt */
              <div className="p-4 sm:p-6 [&_input]:text-sm sm:[&_input]:text-base [&_input]:min-h-[44px]">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Start a Conversation</h3>
                  <p className="text-sm text-gray-500 mt-1">Please login to chat with us</p>
                </div>

                <div className="space-y-3">
                  <a
                    href="/login"
                    className="w-full block py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all text-center"
                  >
                    Login
                  </a>
                  <a
                    href="/register"
                    className="w-full block py-3 bg-gray-100 text-gray-900 font-medium rounded-lg hover:bg-gray-200 transition-all text-center"
                  >
                    Sign Up
                  </a>
                </div>

                <p className="text-xs text-gray-400 text-center mt-4">
                  Login to access chat support
                </p>
              </div>
            ) : (
              /* Start Chat Form for logged-in users */
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Start a Conversation</h3>
                  <p className="text-sm text-gray-500 mt-1">We're here to help with any questions</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                    <input
                      type="text"
                      value={guestInfo.name}
                      onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
                      placeholder="Enter your name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={guestInfo.email}
                      onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
                      placeholder="Enter your email"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={startChat}
                    disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Starting...' : 'Start Chat'}
                  </button>
                </div>

                <p className="text-xs text-gray-400 text-center mt-4">
                  Your information is secure and never shared
                </p>
              </div>
            )
          ) : (
            /* Chat Messages */
              <>
                <div className="h-72 sm:h-80 overflow-y-auto p-3 sm:p-4 space-y-3 bg-gray-50">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 text-sm py-8">
                    Loading messages...
                  </div>
                )}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[80%] px-3 sm:px-4 py-2 rounded-2xl ${
                        msg.sender === 'user'
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-md'
                          : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm">{msg.text}</p>
                      <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-white/70' : 'text-gray-400'}`}>
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={sendMessage} className="p-3 sm:p-4 border-t border-gray-200 bg-white [&_input]:text-sm sm:[&_input]:text-base [&_input]:min-h-[44px]">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="w-11 h-11 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full flex items-center justify-center hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}
        </>
      )}
    </>
  );
}
