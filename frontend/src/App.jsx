import { Routes, Route, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ChatWidget from '../components/ChatWidget';
import Home from '../pages/Home';
import Jobs from '../pages/Jobs';
import JobDetail from '../pages/JobDetail';
import ReferralJobs from '../pages/ReferralJobs';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ResumeBuilder from '../pages/ResumeBuilder';
import AdminDashboard from '../pages/AdminDashboardNew';
import UserProfile from '../pages/UserProfile';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Tools from '../pages/Tools';
import PdfEditor from '../pages/tools/PdfEditor';
import PdfMerger from '../pages/tools/PdfMerger';
import PdfSplitter from '../pages/tools/PdfSplitter';
import PdfCompressor from '../pages/tools/PdfCompressor';
import ImageToPdf from '../pages/tools/ImageToPdf';
import PdfToImage from '../pages/tools/PdfToImage';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import TermsOfService from '../pages/TermsOfService';
import CareerAdvice from '../pages/CareerAdvice';
import { AdminRoute, ProtectedRoute } from '../components/ProtectedRoute';

function App() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      {!isAdminPage && <Header />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/referral-jobs" element={<ReferralJobs />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tools/pdf-editor" element={<PdfEditor />} />
          <Route path="/tools/pdf-merger" element={<PdfMerger />} />
          <Route path="/tools/pdf-splitter" element={<PdfSplitter />} />
          <Route path="/tools/pdf-compressor" element={<PdfCompressor />} />
          <Route path="/tools/image-to-pdf" element={<ImageToPdf />} />
          <Route path="/tools/pdf-to-image" element={<PdfToImage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/career-advice" element={<CareerAdvice />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/resume-builder" 
            element={
              <ProtectedRoute>
                <ResumeBuilder />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } 
          />
        </Routes>
      </main>
      {!isAdminPage && <Footer />}
      {!isAdminPage && <ChatWidget />}
    </div>
  );
}

export default App;