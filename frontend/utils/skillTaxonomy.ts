// filepath: f:\jobportal\frontend\utils\skillTaxonomy.ts
// Centralized skill taxonomy + helpers (no template logic here)
import {
  technicalSkillSuggestions,
  softSkillSuggestions,
  industrySkillSuggestions
} from './skillSuggestions';

type RawSkill = string | { name?: string } | null | undefined;

export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend'
  | 'Backend'
  | 'Mobile'
  | 'Styling'
  | 'Databases'
  | 'Cloud'
  | 'DevOps'
  | 'APIs'
  | 'OS & Shell'
  | 'Data / ML'
  | 'Design / UX'
  | 'Project / PM'
  | 'Servers & Messaging'
  | 'Testing'
  | 'Security & Monitoring'
  | 'Analytics / BI'
  | 'CRM / ERP'
  | 'Tools & IDE'
  | 'Soft Skills'
  | 'Industry'
  | 'Other';

const GROUP_DEFINITIONS: Record<SkillCategory, string[]> = {
  'Programming Languages': [
    'Java','Python','JavaScript','TypeScript','C++','C#','Go','Kotlin','PHP','Ruby','Swift','Rust','Scala','Perl','R','Dart','Objective-C','Haskell','Elixir','COBOL','Fortran','Assembly','VB.NET','F#','Clojure','Erlang'
  ],
  Frontend: [
    'React','Angular','Vue.js','Next.js','Svelte','SolidJS','Preact','Alpine.js','LitElement','Ember.js','Backbone.js','Polymer','Stencil','Aurelia','Mithril','Riot.js'
  ],
  Backend: [
    'Node.js','Express.js','Django','Flask','Spring Boot','FastAPI','NestJS','Laravel','Ruby on Rails','ASP.NET','Hapi.js','Koa.js','Phoenix','Play Framework','Rocket','Gin','Echo','Fiber'
  ],
  Mobile: [
    'React Native','Flutter','Xamarin','Ionic','Cordova','PhoneGap','NativeScript','Titanium','Unity','Unreal Engine'
  ],
  Styling: [
    'HTML','HTML5','CSS','CSS3','SASS','SCSS','Tailwind CSS','Bootstrap','jQuery','LESS','Styled Components','Material UI','Chakra UI','Ant Design','Semantic UI','Bulma','Foundation'
  ],
  Databases: [
    'SQL','MySQL','PostgreSQL','MongoDB','Redis','SQLite','Oracle DB','SQL Server','Cassandra','DynamoDB','CouchDB','MariaDB','Neo4j','InfluxDB','Elasticsearch','Solr','Amazon RDS','Snowflake'
  ],
  Cloud: [
    'AWS','Amazon EC2','Amazon S3','AWS Lambda','Azure','Google Cloud Platform','GCP','Firebase','Heroku','Netlify','Vercel','DigitalOcean','Render','Cloudflare','IBM Cloud','Oracle Cloud','Alibaba Cloud'
  ],
  DevOps: [
    'Docker','Kubernetes','Jenkins','Git','GitHub','GitLab','GitHub Actions','CI/CD','Terraform','Ansible','CircleCI','Travis CI','ArgoCD','Prometheus','Grafana','Vagrant','Chef','Puppet','SaltStack'
  ],
  APIs: [
    'REST API','RESTful Services','GraphQL','WebSockets','JSON','XML','gRPC','OpenAPI','Swagger','OAuth','OAuth2','JWT','SOAP','Microservices'
  ],
  'OS & Shell': [
    'Linux','Ubuntu','CentOS','Red Hat','Bash','PowerShell','Unix','Windows Server','macOS','FreeBSD','Zsh','Fish Shell'
  ],
  'Data / ML': [
    'Machine Learning','Deep Learning','Artificial Intelligence','TensorFlow','PyTorch','Scikit-learn','Pandas','NumPy','Matplotlib','Seaborn','OpenCV','Keras','XGBoost','LightGBM','Apache Spark','Hadoop','Tableau','Power BI','Jupyter'
  ],
  'Design / UX': [
    'Figma','Adobe Photoshop','Adobe XD','Sketch','InVision','Adobe Illustrator','Adobe After Effects','Canva','Principle','Framer','Zeplin','Marvel App'
  ],
  'Project / PM': [
    'Agile','Scrum','Kanban','Waterfall','DevOps','JIRA','Confluence','Trello','Asana','Monday.com','Notion','Microsoft Project','Slack','Microsoft Teams'
  ],
  'Servers & Messaging': [
    'Apache HTTP Server','Nginx','IIS','Tomcat','ElasticSearch','RabbitMQ','Apache Kafka','Zookeeper','HAProxy','Load Balancing','Reverse Proxy'
  ],
  Testing: [
    'Unit Testing','Integration Testing','End-to-End Testing','Selenium','Cypress','Playwright','Jest','Mocha','Chai','JUnit','TestNG','Postman','PyTest','WinAppDriver','Appium','Robot Framework'
  ],
  'Security & Monitoring': [
    'Cybersecurity','Information Security','OAuth2','SAML','OpenID Connect','SonarQube','Snyk','New Relic','Datadog','Splunk','OWASP','Penetration Testing','Vulnerability Assessment'
  ],
  'Analytics / BI': [
    'Business Intelligence','Data Analytics','Google Analytics','Adobe Analytics','Mixpanel','Amplitude','Looker','Qlik Sense','Sisense'
  ],
  'CRM / ERP': [
    'Salesforce','HubSpot','Zoho CRM','Microsoft Dynamics','SAP','Oracle ERP','NetSuite'
  ],
  'Tools & IDE': [
    'VS Code','Visual Studio','IntelliJ IDEA','Eclipse','Xcode','Android Studio','PyCharm','WebStorm','Sublime Text','Atom','Vim','Emacs','Maven','Gradle','NPM','Yarn','Webpack','Parcel','Vite','ESLint','Prettier','Babel'
  ],
  'Soft Skills': [],
  Industry: [],
  Other: []
};

const LOOKUP = new Map<string, SkillCategory>();

// Populate lookup from predefined technical groups
Object.entries(GROUP_DEFINITIONS).forEach(([group, list]) =>
  list.forEach(name => LOOKUP.set(name.toLowerCase(), group as SkillCategory))
);

// Inject soft skills into 'Soft Skills' group & lookup
softSkillSuggestions.forEach(s => {
  if (!LOOKUP.has(s.toLowerCase())) {
    LOOKUP.set(s.toLowerCase(), 'Soft Skills');
  }
});

// Optional: map industry skills into Industry category
Object.values(industrySkillSuggestions).forEach(arr =>
  arr.forEach(s => {
    if (!LOOKUP.has(s.toLowerCase())) LOOKUP.set(s.toLowerCase(), 'Industry');
  })
);

function extract(raw: RawSkill): string {
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object' && raw.name) return raw.name;
  return '';
}

export function categorizeSkill(name: string): SkillCategory {
  const g = LOOKUP.get(name.trim().toLowerCase());
  return g || 'Other';
}

export function buildSkillChips(raw: RawSkill[]) {
  const seen = new Set<string>();
  return raw
    .map(extract)
    .map(s => s.trim())
    .filter(Boolean)
    .filter(s => {
      const k = s.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
}

export function buildCategorizedSentence(raw: RawSkill[]) {
  const names = buildSkillChips(raw);
  if (!names.length) return '';
  const buckets: Record<string, string[]> = {};
  names.forEach(n => {
    const cat = categorizeSkill(n);
    if (!buckets[cat]) buckets[cat] = [];
    buckets[cat].push(n);
  });
  // Re-ordered: show soft skills sooner for visibility
  const order: SkillCategory[] = [
    'Programming Languages','Frontend','Backend','DevOps','Cloud','Databases','APIs',
    'Data / ML','Testing','Security & Monitoring','Tools & IDE','Project / PM','Soft Skills',
    'Design / UX','Mobile','Styling','Servers & Messaging','Analytics / BI','CRM / ERP','OS & Shell',
    'Industry','Other'
  ];
  return order
    .filter(cat => buckets[cat]?.length)
    .map(cat => `${cat}: ${buckets[cat].join(', ')}.`)
    .join(' ');
}

// buildFullTaxonomy(): also ensure soft & industry categories appear correctly
export function buildFullTaxonomy() {
  const techSet = new Set(technicalSkillSuggestions.map(s => s.trim()));
  const softSet = new Set(softSkillSuggestions.map(s => s.trim()));
  const list: { name: string; category: SkillCategory }[] = [];
  techSet.forEach(s => list.push({ name: s, category: categorizeSkill(s) }));
  softSet.forEach(s => list.push({ name: s, category: 'Soft Skills' }));
  Object.entries(industrySkillSuggestions).forEach(([grp, arr]) =>
    arr.forEach(s => list.push({ name: s, category: 'Industry' }))
  );
  return list;
}