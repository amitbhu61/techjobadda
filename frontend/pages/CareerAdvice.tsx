import { Link } from 'react-router-dom';

const articles = [
  {
    id: 1,
    category: 'Resume Tips',
    title: 'How to Write an ATS-Friendly Resume',
    excerpt: 'Learn the secrets to creating a resume that passes Applicant Tracking Systems and lands on recruiters\' desks.',
    readTime: '5 min read',
    icon: '📄',
    color: 'blue',
    tips: [
      'Use standard section headings like "Experience" and "Education"',
      'Avoid tables, graphics, and complex formatting',
      'Include keywords from the job description',
      'Use a clean, simple font like Arial or Calibri',
      'Save your resume as a .docx or PDF file'
    ]
  },
  {
    id: 2,
    category: 'Interview Prep',
    title: 'Top 10 Technical Interview Questions',
    excerpt: 'Prepare for your next tech interview with these commonly asked questions and expert tips on how to answer them.',
    readTime: '8 min read',
    icon: '💼',
    color: 'green',
    tips: [
      'Practice data structures and algorithms daily',
      'Explain your thought process while solving problems',
      'Ask clarifying questions before diving in',
      'Review your past projects and be ready to discuss them',
      'Prepare questions to ask the interviewer'
    ]
  },
  {
    id: 3,
    category: 'Career Growth',
    title: 'Negotiating Your Tech Salary',
    excerpt: 'Don\'t leave money on the table. Learn effective strategies to negotiate a better compensation package.',
    readTime: '6 min read',
    icon: '💰',
    color: 'purple',
    tips: [
      'Research market rates using sites like Glassdoor and Levels.fyi',
      'Never give the first number - let them make an offer',
      'Consider the total package: base, bonus, equity, benefits',
      'Practice your negotiation pitch beforehand',
      'Get offers in writing before making decisions'
    ]
  },
  {
    id: 4,
    category: 'Job Search',
    title: 'How to Get Referrals at Top Tech Companies',
    excerpt: 'Referrals significantly increase your chances of landing an interview. Here\'s how to get them the right way.',
    readTime: '7 min read',
    icon: '🤝',
    color: 'orange',
    tips: [
      'Build genuine relationships before asking for referrals',
      'Use LinkedIn to find connections at target companies',
      'Attend tech meetups and conferences',
      'Contribute to open source projects',
      'Be specific about the role when requesting a referral'
    ]
  },
  {
    id: 5,
    category: 'Skills Development',
    title: 'Top Skills to Learn in 2025',
    excerpt: 'Stay ahead of the curve by mastering these in-demand technologies and skills that employers are actively seeking.',
    readTime: '6 min read',
    icon: '🚀',
    color: 'pink',
    tips: [
      'AI/ML and Large Language Models',
      'Cloud platforms (AWS, Azure, GCP)',
      'Kubernetes and container orchestration',
      'System design and architecture',
      'Cybersecurity fundamentals'
    ]
  },
  {
    id: 6,
    category: 'Remote Work',
    title: 'Thriving in Remote Tech Jobs',
    excerpt: 'Master the art of remote work with productivity tips, communication strategies, and work-life balance advice.',
    readTime: '5 min read',
    icon: '🏠',
    color: 'teal',
    tips: [
      'Create a dedicated workspace free from distractions',
      'Over-communicate with your team via async updates',
      'Set clear boundaries between work and personal time',
      'Invest in good equipment: monitor, keyboard, chair',
      'Schedule regular video calls to maintain connections'
    ]
  }
];

const getColorClasses = (color: string) => {
  const colors: Record<string, { bg: string; text: string; badge: string; border: string }> = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700', border: 'border-blue-200' },
    green: { bg: 'bg-green-50', text: 'text-green-600', badge: 'bg-green-100 text-green-700', border: 'border-green-200' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', badge: 'bg-purple-100 text-purple-700', border: 'border-purple-200' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', badge: 'bg-orange-100 text-orange-700', border: 'border-orange-200' },
    pink: { bg: 'bg-pink-50', text: 'text-pink-600', badge: 'bg-pink-100 text-pink-700', border: 'border-pink-200' },
    teal: { bg: 'bg-teal-50', text: 'text-teal-600', badge: 'bg-teal-100 text-teal-700', border: 'border-teal-200' }
  };
  return colors[color] || colors.blue;
};

export default function CareerAdvice() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 sm:py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-r from-green-600 to-teal-600 rounded-full mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 sm:h-8 sm:w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Career Advice</h1>
          <p className="text-base sm:text-xl text-gray-600 max-w-2xl mx-auto px-2">
            Expert tips and insights to help you land your dream tech job and accelerate your career growth
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-12">
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-blue-600">6</div>
            <div className="text-gray-600 text-sm">Articles</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-green-600">30+</div>
            <div className="text-gray-600 text-sm">Pro Tips</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-purple-600">37</div>
            <div className="text-gray-600 text-sm">Min Read</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-orange-600">100%</div>
            <div className="text-gray-600 text-sm">Free</div>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {articles.map((article) => {
            const colors = getColorClasses(article.color);
            return (
              <div 
                key={article.id} 
                className={`bg-white rounded-2xl shadow-lg overflow-hidden border ${colors.border} hover:shadow-xl transition-shadow`}
              >
                <div className={`${colors.bg} p-6`}>
                  <div className="flex items-start justify-between mb-4">
                    <span className={`text-4xl`}>{article.icon}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors.badge}`}>
                      {article.category}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">{article.title}</h2>
                  <p className="text-gray-600 text-sm">{article.excerpt}</p>
                  <div className="mt-3 text-xs text-gray-500">{article.readTime}</div>
                </div>
                <div className="p-6">
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <svg className={`w-5 h-5 mr-2 ${colors.text}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    Key Takeaways
                  </h3>
                  <ul className="space-y-2">
                    {article.tips.map((tip, index) => (
                      <li key={index} className="flex items-start text-sm text-gray-600">
                        <svg className={`w-4 h-4 mr-2 mt-0.5 ${colors.text} flex-shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Ready to Put These Tips into Action?</h2>
          <p className="text-blue-100 mb-6 max-w-xl mx-auto">
            Create a professional resume with our free Resume Builder and start applying for your dream job today!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/resume-builder"
              className="inline-flex items-center justify-center px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Build Your Resume
            </Link>
            <Link 
              to="/jobs"
              className="inline-flex items-center justify-center px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-400 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Browse Jobs
            </Link>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center mt-8">
          <Link to="/" className="inline-flex items-center text-gray-600 hover:text-gray-900 font-medium">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
