import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function CareerAdvice() {
  return (
    <>
      <Helmet>
        <title>Career Advice for Freshers (2026 Guide) | TechCareerAdda</title>
        <meta
          name="description"
          content="Best career advice for freshers. Learn how to choose career path, improve skills, get jobs and grow faster."
        />
        <link
          rel="canonical"
          href="https://www.techcareeradda.com/blog/career-advice-for-freshers"
        />
      </Helmet>

      <div className="min-h-screen bg-gray-50 py-8 sm:py-12">
        <article className="max-w-3xl mx-auto px-4 sm:px-6">

          <Link to="/blog" className="text-orange-600 text-sm sm:text-base">
            ← Back to Blogs
          </Link>

          <h1 className="mt-4 text-2xl sm:text-4xl font-bold">
            Career Advice for Freshers (Complete Guide 2026)
          </h1>

          <div className="mt-6 space-y-6 text-sm sm:text-base text-gray-700 leading-relaxed">

            {/* INTRO */}
            <p>
              Career start karna har fresher ke liye confusing hota hai. Degree complete hone ke baad sabse bada sawal hota hai:
              “Ab kya kare?” Bahut log bina planning ke job apply karte hain aur baar-baar rejection face karte hain.
              Is blog me hum aapko ek clear roadmap denge jisse aap apna career smartly start kar sakte ho.
            </p>

            <p>
              Agar aap sahi direction me kaam karte ho to aap jaldi job pa sakte ho aur apni growth fast kar sakte ho.
              Isliye career planning bahut important hai.
            </p>

            {/* SECTION */}
            <h2 className="text-lg sm:text-xl font-semibold">
              1. Apna Career Goal Clear Kare
            </h2>
            <p>
              Sabse pehle ye decide karo ki aap kis field me jana chahte ho:
              Developer, Designer, Data Analyst ya Marketing.
              Clear goal hone se aap focused reh paoge.
            </p>

            <h2 className="text-lg sm:text-xl font-semibold">
              2. Skills Develop Kare
            </h2>
            <p>
              Degree ke saath skills bahut important hote hain.
              Aapko practical skills develop karne honge jaise coding, communication, problem-solving.
            </p>

            <h2 className="text-lg sm:text-xl font-semibold">
              3. Strong Resume Banaye
            </h2>
            <p>
              Resume aapka first impression hota hai. Isko simple aur ATS-friendly rakho.
            </p>

            {/* INTERNAL LINK */}
            <p>
              Resume banane ke liye use karo{" "}
              <Link to="/resume-builder" className="text-orange-600 underline">
                Free Resume Builder
              </Link>
            </p>

            <h2 className="text-lg sm:text-xl font-semibold">
              4. Projects Banaye
            </h2>
            <p>
              Freshers ke liye projects sabse important hote hain.
              Real-world projects banane se aapka confidence aur resume strong hota hai.
            </p>

            <h2 className="text-lg sm:text-xl font-semibold">
              5. Job Apply Strategy
            </h2>
            <p>
              Random apply karne ke bajay daily target set karo:
              10 jobs + 2 referrals + 1 skill improvement.
            </p>

            <h2 className="text-lg sm:text-xl font-semibold">
              6. Networking Aur Referral
            </h2>
            <p>
              LinkedIn par active raho aur professionals se connect karo.
              Referral se job milne ke chances badhte hain.
            </p>

            <h2 className="text-lg sm:text-xl font-semibold">
              7. Interview Preparation
            </h2>
            <p>
              Basic interview questions prepare karo aur apne projects explain karna seekho.
            </p>

            {/* LINKS */}
            <div className="bg-orange-50 p-4 rounded">
              <p className="font-medium">Important Links:</p>

              <Link to="/jobs" className="block text-orange-600">
                Latest Jobs
              </Link>

              <Link to="/referral-jobs" className="block text-orange-600">
                Referral Jobs
              </Link>

              <Link to="/blog/ats-resume-kaise-banaye" className="block text-orange-600">
                ATS Resume Guide
              </Link>

              <Link to="/blog/fresher-job-kaise-mile" className="block text-orange-600">
                Fresher Job Guide
              </Link>
            </div>

            {/* FAQ */}
            <h2 className="text-lg sm:text-xl font-semibold">FAQs</h2>

            <p>
              <b>Q1:</b> Fresher ko career kaise start karna chahiye?<br/>
              Clear goal set kare aur skills develop kare.
            </p>

            <p>
              <b>Q2:</b> Job kitne time me mil sakti hai?<br/>
              Consistent effort se 1–3 months me job mil sakti hai.
            </p>

            <p>
              <b>Q3:</b> Skills kaise improve kare?<br/>
              Practice aur projects ke through.
            </p>

            <p>
              <b>Q4:</b> Referral kaise milega?<br/>
              LinkedIn networking se.
            </p>

            {/* CONCLUSION */}
            <h2 className="text-lg sm:text-xl font-semibold">
              Conclusion
            </h2>
            <p>
              Career build karna ek process hai jo patience aur consistency maangta hai.
              Agar aap sahi strategy follow karte ho to aap jaldi success achieve kar sakte ho.
            </p>

          </div>
        </article>
      </div>
    </>
  );
}