import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function FresherJobKaiseMile() {
  return (
    <>
      <Helmet>
        <title>Fresher Job Kaise Mile (2026 Guide) | TechCareerAdda</title>
        <meta
          name="description"
          content="Freshers ke liye job kaise mile? Resume, referrals, strategy aur interview tips ke saath complete guide."
        />
        <link
          rel="canonical"
          href="https://www.techcareeradda.com/blog/fresher-job-kaise-mile"
        />
      </Helmet>

      <div className="min-h-screen bg-gray-50 py-8 sm:py-12">
        <article className="max-w-3xl mx-auto px-4 sm:px-6">

          <Link to="/blog" className="text-green-600 text-sm sm:text-base font-medium hover:underline">
            ← Back to Blogs
          </Link>

          <h1 className="mt-4 text-2xl sm:text-4xl font-bold">
            Fresher Job Kaise Mile (Complete Guide)
          </h1>

          <div className="mt-6 space-y-6 text-sm sm:text-base text-gray-700">

            <p>
              Freshers ke liye job paana aaj ke time me tough lag sakta hai, lekin sahi strategy se aap easily job crack kar sakte ho.
              Bahut log random apply karte hain aur reject ho jate hain. Is blog me hum aapko ek clear roadmap denge jisse aapko direction milega.
            </p>

            <h2>Strong Resume Banaye</h2>
            <p>
              Resume aapka first impression hota hai. Simple aur ATS-friendly resume banaye.
            </p>

            <p>
              Resume banane ke liye use karo{" "}
              <Link to="/resume-builder" className="text-green-600 underline">
                Free Resume Builder
              </Link>
            </p>

            <h2>Daily Target Set Kare</h2>
            <p>
              Roz kam se kam 10 job apply karo aur 2 referral try karo.
            </p>

            <h2>Referral Strategy Use Kare</h2>
            <p>
              LinkedIn par employees se connect karo aur referral maango.
            </p>

            <h2>Skills Improve Kare</h2>
            <p>
              Jo job role target kar rahe ho uske hisab se skills improve karo.
            </p>

            <h2>Interview Preparation Kare</h2>
            <p>
              Basic questions aur project explanation prepare rakho.
            </p>

            <h2>Consistency Rakho</h2>
            <p>
              Daily effort sabse important hai. Rejection normal hai.
            </p>

            {/* FAQ */}
            <h2>FAQs</h2>
            <p><b>Q:</b> Fresher ko job kitne time me milti hai?<br/>Consistent effort se 1–3 months me mil sakti hai.</p>
            <p><b>Q:</b> Experience nahi hai to kya kare?<br/>Projects aur skills highlight karo.</p>

            {/* LINKS */}
            <div className="bg-green-50 p-4 rounded">
              <Link to="/jobs" className="block text-green-600">Latest Jobs</Link>
              <Link to="/referral-jobs" className="block text-green-600">Referral Jobs</Link>
              <Link to="/blog/ats-resume-kaise-banaye" className="block text-green-600">
                ATS Resume Guide
              </Link>
            </div>

          </div>
        </article>
      </div>
    </>
  );
}