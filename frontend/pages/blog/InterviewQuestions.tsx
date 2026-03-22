import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function InterviewQuestions() {
  return (
    <>
      <Helmet>
        <title>Top Interview Questions for Freshers (2026) | TechCareerAdda</title>
        <meta
          name="description"
          content="Common interview questions with answers for freshers. Prepare smartly and crack interviews easily."
        />
        <link
          rel="canonical"
          href="https://www.techcareeradda.com/blog/interview-questions-for-freshers"
        />
      </Helmet>

      <div className="min-h-screen bg-gray-50 py-8 sm:py-12">
        <article className="max-w-3xl mx-auto px-4 sm:px-6">

          <Link to="/blog" className="text-purple-600 text-sm sm:text-base">
            ← Back to Blogs
          </Link>

          <h1 className="mt-4 text-2xl sm:text-4xl font-bold">
            Top Interview Questions for Freshers
          </h1>

          <div className="mt-6 space-y-6 text-sm sm:text-base text-gray-700">

            <p>
              Interview crack karne ke liye sirf knowledge nahi, preparation strategy bhi important hoti hai.
              Is blog me aap common interview questions aur unke answers seekhenge.
            </p>

            <h2>Tell Me About Yourself</h2>
            <p>
              Intro concise aur structured hona chahiye.
            </p>

            <p>
              Strong resume banane ke liye use karo{" "}
              <Link to="/resume-builder" className="text-purple-600 underline">
                Resume Builder
              </Link>
            </p>

            <h2>Why Do You Want This Role</h2>
            <p>
              Company aur role ke saath apni skills align karo.
            </p>

            <h2>Strengths and Weaknesses</h2>
            <p>
              Honest answer do aur improvement dikhayo.
            </p>

            <h2>Project Explanation</h2>
            <p>
              Problem, solution aur result explain karo.
            </p>

            <h2>Questions To Ask</h2>
            <p>
              Team aur role expectations ke bare me pucho.
            </p>

            {/* FAQ */}
            <h2>FAQs</h2>
            <p><b>Q:</b> Interview me confidence kaise badhaye?<br/>Practice karo aur mock interviews do.</p>
            <p><b>Q:</b> Freshers kya prepare kare?<br/>Basics + projects.</p>

            {/* LINKS */}
            <div className="bg-purple-50 p-4 rounded">
              <Link to="/jobs" className="block text-purple-600">Jobs</Link>
              <Link to="/referral-jobs" className="block text-purple-600">Referral Jobs</Link>
              <Link to="/blog/fresher-job-kaise-mile" className="block text-purple-600">
                Fresher Job Guide
              </Link>
            </div>

          </div>
        </article>
      </div>
    </>
  );
}