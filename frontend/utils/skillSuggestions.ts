// src/utils/skillSuggestions.ts
// Central skill suggestion sources + autocomplete + normalization

// --- Technical (sample; extend as needed) ---
export const technicalSkillSuggestions: string[] = [
  'Java','Python','JavaScript','TypeScript','C++','C#','Go','Kotlin','PHP','Ruby','Swift','Rust','Scala','R','Dart',
  'React','Angular','Vue.js','Next.js','Svelte','Node.js','Express.js','Django','Flask','Spring Boot','FastAPI','NestJS',
  'Laravel','Ruby on Rails','ASP.NET','GraphQL','REST API','gRPC','WebSockets',
  'HTML','HTML5','CSS','CSS3','SASS','SCSS','Tailwind CSS','Bootstrap','Material UI','Chakra UI',
  'MySQL','PostgreSQL','MongoDB','Redis','SQLite','Oracle DB','SQL Server','Cassandra','DynamoDB','Neo4j','Elasticsearch',
  'AWS','Azure','Google Cloud Platform','Firebase','Heroku','Netlify','Vercel','DigitalOcean','Cloudflare',
  'Docker','Kubernetes','Terraform','Ansible','Jenkins','Git','GitHub','GitLab','GitHub Actions','CI/CD','Prometheus','Grafana',
  'TensorFlow','PyTorch','Scikit-learn','Pandas','NumPy','Apache Spark','Hadoop','Tableau','Power BI','Jupyter',
  'Selenium','Cypress','Playwright','Jest','Mocha','Chai','JUnit','Postman','PyTest','ESLint','Prettier','Webpack','Vite','Babel'
];

// Soft / interpersonal skills (include Communication variants)
export const softSkillSuggestions: string[] = [
  'Communication','Verbal Communication','Written Communication','Active Listening','Presentation',
  'Interpersonal Skills','Collaboration','Teamwork','Leadership','Stakeholder Management','Negotiation',
  'Empathy','Adaptability','Problem Solving','Critical Thinking','Decision Making','Creativity',
  'Conflict Resolution','Time Management','Organization','Multitasking','Accountability','Ownership',
  'Attention to Detail','Emotional Intelligence','Influencing','Coaching','Mentoring','Resilience',
  'Customer Focus','Strategic Thinking','Analytical Thinking','Integrity','Work Ethic'
];

// Industry (sample – extend as needed)
export const industrySkillSuggestions: Record<string, string[]> = {
  Finance: ['Risk Analysis','Portfolio Management','Derivatives','Bloomberg Terminal'],
  Healthcare: ['HIPAA Compliance','EMR','Clinical Data'],
  ECommerce: ['Conversion Optimization','A/B Testing','Merchandising'],
  Marketing: ['SEO','SEM','Content Strategy','Marketing Analytics']
};

// ------------ Autocomplete logic ---------------

export interface SkillSuggestion {
  name: string;
  category: 'technical' | 'soft' | 'industry';
  group: string;
  score: number;
  highlight?: string;
}

interface SuggestionOptions {
  limit?: number;
  includeTechnical?: boolean;
  includeSoft?: boolean;
  includeIndustry?: boolean;
  fuzzy?: boolean;
}

// Helper to ensure proper literal typing
const make = (name: string, category: SkillSuggestion['category'], group: string): SkillSuggestion => ({
  name,
  category,
  group,
  score: 0
});

const TECH_POOL: SkillSuggestion[] = technicalSkillSuggestions.map(n => make(n, 'technical', 'Technical'));
const SOFT_POOL: SkillSuggestion[] = softSkillSuggestions.map(n => make(n, 'soft', 'Soft Skills'));
const INDUSTRY_POOL: SkillSuggestion[] = Object.entries(industrySkillSuggestions).flatMap(([grp, list]) =>
  list.map(n => make(n, 'industry', grp))
);

const TAXONOMY_POOL: SkillSuggestion[] = [...TECH_POOL, ...SOFT_POOL, ...INDUSTRY_POOL];

// Simple fuzzy scoring
function score(nameLower: string, q: string): number {
  if (nameLower === q) return 500;
  if (nameLower.startsWith(q)) return 350 - (nameLower.length - q.length);
  const idx = nameLower.indexOf(q);
  if (idx >= 0) return 210 - idx;
  // subsequence
  let qi = 0;
  for (let i = 0; i < nameLower.length && qi < q.length; i++) if (nameLower[i] === q[qi]) qi++;
  if (qi === q.length) return 90 - (nameLower.length - q.length);
  return 0;
}

export function getSkillSuggestions(
  query: string,
  {
    limit = 12,
    includeTechnical = true,
    includeSoft = true,
    includeIndustry = true,
    fuzzy = true
  }: SuggestionOptions = {}
): SkillSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const pool = TAXONOMY_POOL.filter(s =>
    (includeTechnical && s.category === 'technical') ||
    (includeSoft && s.category === 'soft') ||
    (includeIndustry && s.category === 'industry')
  );
  const out = pool
    .map(s => {
      const nl = s.name.toLowerCase();
      let sc = 0;
      if (fuzzy) sc = score(nl, q);
      else if (nl.includes(q)) sc = 100 - nl.indexOf(q);
      if (sc <= 0) return null;
      const idx = nl.indexOf(q);
      const highlight =
        idx >= 0
          ? s.name.slice(0, idx) + '<mark>' + s.name.slice(idx, idx + q.length) + '</mark>' + s.name.slice(idx + q.length)
          : s.name;
      return { ...s, score: sc, highlight };
    })
    .filter(Boolean) as SkillSuggestion[];

  return out
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}

// Normalization helper (canonical casing if known)
const CANON_MAP = new Map<string, string>(
  [...technicalSkillSuggestions, ...softSkillSuggestions].map(s => [s.toLowerCase(), s])
);
export function normalizeSkill(input: string) {
  const key = input.trim();
  if (!key) return '';
  return CANON_MAP.get(key.toLowerCase()) || key;
}
