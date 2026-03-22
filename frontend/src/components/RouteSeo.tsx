import { useLocation } from 'react-router-dom';
import Seo from './Seo';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  SITE_NAME,
  createOrganizationSchema,
  createWebsiteSchema,
} from '../seo/site';

function getRouteSeo(pathname: string) {
  const organizationSchema = createOrganizationSchema();
  const websiteSchema = createWebsiteSchema();

  if (pathname === '/') {
    return {
      title: `${SITE_NAME} | Jobs, Resume Builder, Referrals, and Career Tools`,
      description: 'Find jobs, explore referral openings, build ATS-friendly resumes, and use practical career tools on Techcareeradda.',
      keywords: DEFAULT_KEYWORDS,
      structuredData: [organizationSchema, websiteSchema],
    };
  }

  if (pathname === '/jobs') {
    return {
      title: `Jobs | ${SITE_NAME}`,
      description: 'Browse job openings by company, location, and job type. Find your next opportunity on Techcareeradda.',
      keywords: 'jobs, job openings, hiring, remote jobs, career opportunities, job search',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Jobs',
        description: 'Browse job openings by company, location, and job type.',
      },
    };
  }

  if (pathname.startsWith('/jobs/')) {
    return {
      title: `Job Details | ${SITE_NAME}`,
      description: 'View job details, requirements, and application information on Techcareeradda.',
      keywords: 'job details, careers, employment, hiring',
    };
  }

  if (pathname === '/referral-jobs') {
    return {
      title: `Referral Jobs | ${SITE_NAME}`,
      description: 'Explore referral-based job openings and increase your chances of landing interviews.',
      keywords: 'referral jobs, employee referrals, referred jobs, career opportunities',
    };
  }

  if (pathname === '/resume-builder') {
    return {
      title: `Resume Builder | ${SITE_NAME}`,
      description: 'Create an ATS-friendly resume with guided sections, templates, and export options.',
      keywords: 'resume builder, ATS resume, CV builder, professional resume',
    };
  }

  if (pathname === '/career-advice') {
    return {
      title: `Career Advice | ${SITE_NAME}`,
      description: 'Read resume, interview, salary negotiation, and job search guidance for your next career move.',
      keywords: 'career advice, interview tips, resume tips, salary negotiation, job search advice',
    };
  }

  if (pathname === '/tools') {
    return {
      title: `Career Tools | ${SITE_NAME}`,
      description: 'Use free tools for PDFs, resumes, and job search workflows on Techcareeradda.',
      keywords: 'career tools, PDF tools, resume tools, job search tools',
    };
  }

  if (pathname.startsWith('/tools/')) {
    return {
      title: `Tool | ${SITE_NAME}`,
      description: 'Use practical PDF and career utilities on Techcareeradda.',
      keywords: 'PDF tools, online tools, career utilities',
    };
  }

  if (pathname === '/about') {
    return {
      title: `About | ${SITE_NAME}`,
      description: 'Learn about Techcareeradda, our platform, and how we help professionals find better opportunities.',
      keywords: 'about Techcareeradda, career platform, job platform',
      structuredData: organizationSchema,
    };
  }

  if (pathname === '/contact') {
    return {
      title: `Contact | ${SITE_NAME}`,
      description: 'Get in touch with Techcareeradda for support, questions, and platform assistance.',
      keywords: 'contact Techcareeradda, support, help desk, customer support',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact Techcareeradda',
        description: 'Get in touch with Techcareeradda for support and questions.',
      },
    };
  }

  if (pathname === '/privacy-policy') {
    return {
      title: `Privacy Policy | ${SITE_NAME}`,
      description: 'Read the Techcareeradda privacy policy and how your data is handled.',
      keywords: 'privacy policy, data privacy, Techcareeradda privacy',
    };
  }

  if (pathname === '/terms-of-service') {
    return {
      title: `Terms of Service | ${SITE_NAME}`,
      description: 'Review the Techcareeradda terms of service and platform usage terms.',
      keywords: 'terms of service, terms and conditions, Techcareeradda terms',
    };
  }

  if (pathname === '/login') {
    return {
      title: `Login | ${SITE_NAME}`,
      description: DEFAULT_DESCRIPTION,
      keywords: DEFAULT_KEYWORDS,
      robots: 'noindex, nofollow',
    };
  }

  if (pathname === '/register') {
    return {
      title: `Register | ${SITE_NAME}`,
      description: DEFAULT_DESCRIPTION,
      keywords: DEFAULT_KEYWORDS,
      robots: 'noindex, nofollow',
    };
  }

  if (pathname === '/profile' || pathname.startsWith('/admin')) {
    return {
      title: `${SITE_NAME}`,
      description: DEFAULT_DESCRIPTION,
      keywords: DEFAULT_KEYWORDS,
      robots: 'noindex, nofollow',
    };
  }

  return {
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    keywords: DEFAULT_KEYWORDS,
  };
}

export default function RouteSeo() {
  const location = useLocation();
  const seo = getRouteSeo(location.pathname);

  return <Seo path={location.pathname} {...seo} />;
}