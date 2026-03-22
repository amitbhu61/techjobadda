import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const SITE_URL = 'https://www.techcareeradda.com';
const API_URL = 'https://api.techcareeradda.com/api/jobs';

const staticRoutes = [
  '/',
  '/jobs',
  '/referral-jobs',
  '/about',
  '/contact',
  '/tools',
  '/tools/pdf-editor',
  '/tools/pdf-merger',
  '/tools/pdf-splitter',
  '/tools/pdf-compressor',
  '/tools/image-to-pdf',
  '/tools/pdf-to-image',
  '/career-advice',
  '/resume-builder',
  '/privacy-policy',
  '/terms-of-service',
];

async function fetchJobRoutes() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(API_URL, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch jobs: ${response.status}`);
    }

    const payload = await response.json();
    const jobs = Array.isArray(payload) ? payload : payload?.jobs || [];

    return jobs
      .map((job) => job?.id)
      .filter((id) => id !== null && id !== undefined)
      .map((id) => `/jobs/${id}`);
  } catch (error) {
    console.warn('SEO generation: unable to fetch dynamic jobs, generating static sitemap only.');
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function buildSitemap(urls) {
  const uniqueUrls = [...new Set(urls)];

  const entries = uniqueUrls
    .map((route) => {
      const normalizedRoute = route === '/' ? '' : route;
      return [
        '  <url>',
        `    <loc>${SITE_URL}${normalizedRoute}</loc>`,
        '    <changefreq>weekly</changefreq>',
        route.startsWith('/jobs/') ? '    <priority>0.7</priority>' : '    <priority>0.8</priority>',
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n');
}

function buildRobotsTxt() {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /profile',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

async function writeSeoFile(relativeDir, filename, content) {
  const targetDir = path.join(projectRoot, relativeDir);
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, filename), content, 'utf8');
}

async function main() {
  const dynamicRoutes = await fetchJobRoutes();
  const sitemap = buildSitemap([...staticRoutes, ...dynamicRoutes]);
  const robots = buildRobotsTxt();

  await writeSeoFile('public', 'sitemap.xml', sitemap);
  await writeSeoFile('public', 'robots.txt', robots);
  await writeSeoFile('dist', 'sitemap.xml', sitemap);
  await writeSeoFile('dist', 'robots.txt', robots);
}

main().catch((error) => {
  console.error('SEO generation failed:', error);
  process.exitCode = 1;
});