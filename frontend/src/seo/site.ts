export const SITE_URL = 'https://techcareeradda.com';

export const SITE_NAME = 'Techcareeradda';

export const SITE_LEGAL_NAME = 'Techcareeradda';

export const DEFAULT_TITLE = 'Techcareeradda | Jobs, Resume Builder, Referrals, and Career Tools';

export const DEFAULT_DESCRIPTION = 'Techcareeradda helps professionals find jobs, explore referral opportunities, build ATS-friendly resumes, and use practical career tools.';

export const DEFAULT_KEYWORDS = [
  'jobs',
  'job search',
  'career platform',
  'resume builder',
  'ATS resume',
  'referral jobs',
  'career advice',
  'job board',
  'career tools',
  'Techcareeradda',
  'techcareeradda.com'
].join(', ');

export function toAbsoluteUrl(path = '/') {
  if (!path) {
    return SITE_URL;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

export function createOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_LEGAL_NAME,
    alternateName: SITE_NAME,
    url: SITE_URL,
    sameAs: [
      'https://www.instagram.com/techcareeradda'
    ]
  };
}

export function createWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/jobs?search={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };
}