export interface TechCategory {
  title: string;
  description: string;
  items: string[];
}

export interface DomainItem {
  title: string;
  icon: 'Layers' | 'Server' | 'Cloud' | 'Cpu' | 'BrainCircuit';
  focusTag: string;
  description: string;
  technologies: string[];
}

export interface LearningItem {
  id: string;
  step: string;
  title: string;
  category: string;
  status: 'Completed Foundation' | 'In Progress' | 'Continuous';
  description: string;
  technologies: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  year: string;
  type: 'Certification' | 'Hackathon' | 'Community' | 'Education';
  badge: string;
  description: string;
  verified: boolean;
  link?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: 'Full-Stack' | 'AI & ML' | 'Web Systems' | 'Cloud & Web' | 'Creative Web' | 'Systems & DSA';
  tags: string[];
  metrics: string;
  featured?: boolean;
  demoUrl?: string;
  githubUrl?: string;
  problem: string;
  solution: string;
  features: string[];
  process: string[];
}

export type Project = ProjectItem;

export const PORTFOLIO_DATA = {
  personal: {
    name: 'Aryan Anand',
    handle: 'AryanAnand-25raj',
    title: 'Computer Science Engineering Student | Developer | Cloud Enthusiast',
    role: 'Software Developer',
    headline:
      'B.Tech Computer Science & Engineering student building full-stack web applications, applied Python ML pipelines, and cloud-ready workflows.',
    monogram: 'AA',
    avatar: '/assets/profile.jpg',
    avatarCutout: '/assets/profile-cutout.png',
    avatarCasual: '/assets/profile-casual.jpg',
    avatarFallback: 'https://avatars.githubusercontent.com/u/229626076?v=4',
    location: 'Jammu / Greater Noida, India',
    timezone: 'Asia/Kolkata (UTC+05:30)',
    status: 'Available for Internships & Projects',
    bio: 'I am a B.Tech Computer Science and Engineering undergraduate (2025–2029) at Galgotias College of Engineering and Technology (AKTU). My work focuses on full-stack web development with React and Next.js, backend systems with Node.js, Express, PHP, and MySQL/MongoDB, applied machine learning in Python, and hands-on cloud workflows on Linux and AWS.',
    quote: 'Learning by building—turning foundational computer science into clean, usable software.',
    email: 'Anandaryan406@gmail.com',
    phone: '+91 9906686163',
    card: {
      cardNumber: '4532 •••• •••• 2029',
      validThru: '08/29',
      memberSince: '2024',
      cardType: 'BLACK TITANIUM • PORTFOLIO',
    },
    socials: {
      github: 'https://github.com/AryanAnand-25raj',
      linkedin: 'https://www.linkedin.com/in/aryan-anand-1837082a0/',
      instagram: 'https://www.instagram.com/Anand_Aryan25',
      x: 'https://x.com/Anand_Aryan25',
      threads: 'https://www.threads.com/@anand_aryan_25',
    },
  },

  techCategories: [
    {
      title: 'Programming',
      description: 'Core languages for systems, OOP, and scripting',
      items: ['C', 'C++', 'Java', 'Python', 'JavaScript'],
    },
    {
      title: 'Frontend',
      description: 'Responsive interfaces and component architecture',
      items: ['HTML', 'CSS', 'React', 'Next.js', 'Tailwind CSS', 'Bootstrap'],
    },
    {
      title: 'Backend',
      description: 'Server runtimes, routing, and REST APIs',
      items: ['Node.js', 'Express.js', 'PHP'],
    },
    {
      title: 'Database',
      description: 'Relational and document data modeling',
      items: ['MySQL', 'MongoDB'],
    },
    {
      title: 'Tools',
      description: 'Version control, debugging, and API testing',
      items: ['Git', 'GitHub', 'VS Code', 'Postman'],
    },
    {
      title: 'Data Science',
      description: 'Data analysis, visualization, and ML workflows',
      items: ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
    },
    {
      title: 'Cloud',
      description: 'Cloud storage, Linux environments, and containers',
      items: ['AWS (S3, IAM)', 'Ubuntu Linux', 'Fedora Linux', 'Amazon Linux', 'Docker'],
    },
  ] as TechCategory[],

  domains: [
    {
      title: 'Full Stack Development',
      icon: 'Layers',
      focusTag: 'Core Development Area',
      description:
        'Building responsive, accessible web applications end-to-end with React, Next.js, Tailwind CSS, Node.js, and relational or document databases.',
      technologies: ['React', 'Next.js', 'Tailwind CSS', 'Node.js', 'MySQL', 'MongoDB'],
    },
    {
      title: 'Backend Development',
      icon: 'Server',
      focusTag: 'API & Data Layer',
      description:
        'Designing RESTful APIs, server-side validation, and structured database schemas using Node.js, Express.js, PHP, and Flask.',
      technologies: ['Node.js', 'Express.js', 'PHP', 'Flask', 'Postman', 'MySQL'],
    },
    {
      title: 'Cloud Computing',
      icon: 'Cloud',
      focusTag: 'Infrastructure & Linux',
      description:
        'Exploring cloud storage and access patterns with AWS S3 and IAM alongside multi-distro Linux workflows across Ubuntu, Fedora, and Amazon Linux.',
      technologies: ['AWS S3', 'AWS IAM', 'Ubuntu', 'Fedora', 'Amazon Linux', 'Docker'],
    },
    {
      title: 'Software Engineering',
      icon: 'Cpu',
      focusTag: 'CS Foundations',
      description:
        'Applying Data Structures, Algorithms, Object-Oriented Programming in C++ and Java, and clean Git workflows to write maintainable code.',
      technologies: ['C', 'C++', 'Java', 'Git', 'GitHub', 'DSA'],
    },
    {
      title: 'AI and Machine Learning',
      icon: 'BrainCircuit',
      focusTag: 'Applied ML Exploration',
      description:
        'Building exploratory data analysis pipelines, regression/classification models with Scikit-learn, and serving Python ML predictions through web APIs.',
      technologies: ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
    },
  ] as DomainItem[],

  learningJourney: [
    {
      id: 'programming',
      step: '01',
      title: 'Programming Foundations',
      category: 'Core Syntax & Logic',
      status: 'Completed Foundation',
      description:
        'Built strong problem-solving fundamentals through C, C++, Java, and Python—focusing on control flow, pointers, memory, and object-oriented design.',
      technologies: ['C', 'C++', 'Java', 'Python'],
    },
    {
      id: 'web-dev',
      step: '02',
      title: 'Web Development',
      category: 'Frontend & Responsive Design',
      status: 'Completed Foundation',
      description:
        'Developed semantic HTML5, CSS3 Flexbox/Grid, Bootstrap, and interactive ES6+ JavaScript interfaces across real web builds.',
      technologies: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Tailwind CSS'],
    },
    {
      id: 'full-stack',
      step: '03',
      title: 'Full-Stack Development',
      category: 'React, Next.js & Modern UI',
      status: 'In Progress',
      description:
        'Combining component-driven React and Next.js App Router architectures with TypeScript, Framer Motion, and structured state management.',
      technologies: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    },
    {
      id: 'backend',
      step: '04',
      title: 'Backend Engineering',
      category: 'APIs & Databases',
      status: 'In Progress',
      description:
        'Designing REST endpoints, request validation, and relational/NoSQL data persistence using Node.js, Express.js, PHP, MySQL, and MongoDB.',
      technologies: ['Node.js', 'Express.js', 'PHP', 'MySQL', 'MongoDB', 'Postman'],
    },
    {
      id: 'cloud',
      step: '05',
      title: 'Cloud Computing & Linux',
      category: 'Infrastructure & Deployment',
      status: 'In Progress',
      description:
        'Working across Ubuntu, Fedora, and Amazon Linux environments while learning AWS S3 object storage, IAM permissions, and Docker containerization.',
      technologies: ['AWS', 'Ubuntu', 'Fedora', 'Amazon Linux', 'Docker'],
    },
    {
      id: 'advanced-cs',
      step: '06',
      title: 'Advanced Computer Science & ML',
      category: 'Algorithms & Applied AI',
      status: 'Continuous',
      description:
        'Strengthening Data Structures & Algorithms in C++/Java alongside Scikit-learn ML pipelines, Pandas EDA, and model serving with Python.',
      technologies: ['DSA', 'NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
    },
  ] as LearningItem[],

  achievements: [
    {
      id: 'edu-btech',
      title: 'B.Tech in Computer Science & Engineering',
      organization: 'Galgotias College of Engineering & Technology (AKTU)',
      year: '2025 – 2029',
      type: 'Education',
      badge: 'Undergraduate',
      description:
        'Pursuing core Computer Science Engineering coursework covering Data Structures, Algorithms, OOP (C++/Java), and Web Technologies.',
      verified: true,
    },
    {
      id: 'cert-python-ml',
      title: 'Advanced Python (Machine Learning & Flask)',
      organization: 'Verified Technical Certification',
      year: '2024',
      type: 'Certification',
      badge: 'Grade A',
      description:
        'Completed training in Scikit-learn supervised/unsupervised modeling, Pandas data preprocessing, and Flask model serving.',
      verified: true,
    },
    {
      id: 'cert-web-dev',
      title: 'Full Web Development Mastery',
      organization: 'Verified Technical Certification',
      year: '2024',
      type: 'Certification',
      badge: 'Grade A',
      description:
        'Completed practical assessment covering semantic HTML5, responsive CSS3 Grid/Flexbox, modern JavaScript, and UI engineering.',
      verified: true,
    },
    {
      id: 'award-sih',
      title: 'Smart India Hackathon (SIH) Prototype',
      organization: 'Government of India / SIH',
      year: '2024',
      type: 'Hackathon',
      badge: 'National Hackathon',
      description:
        'Built the Search & Rescue (SAR) Command Dashboard frontend prototype with React, Next.js, and Tailwind CSS for disaster coordination.',
      verified: true,
    },
    {
      id: 'award-aws-club',
      title: 'AWS Student Club — Open Source Contributor',
      organization: 'AWS Cloud Club GCET',
      year: '2024 – Present',
      type: 'Community',
      badge: 'Merged PRs',
      description:
        'Contributed modular educational resource components and event sections to the official club portal (Shivanshu49/awssbggcet-website).',
      verified: true,
      link: 'https://github.com/Shivanshu49/awssbggcet-website',
    },
    {
      id: 'community-gsa',
      title: 'Google Student Ambassador (GSA) Applicant',
      organization: 'Campus Developer Outreach',
      year: '2025',
      type: 'Community',
      badge: 'Community Leadership',
      description:
        'Engaged in peer technical workshops, web engineering mentoring, and collaborative open-source community initiatives on campus.',
      verified: true,
    },
  ] as AchievementItem[],

  projects: [
    {
      id: 'synthtrace-ai-platform',
      title: 'SynthTrace — AI Observability & ML Pipeline UI',
      tagline: 'Enterprise SaaS Landing Page & Interactive Telemetry Console',
      description:
        'Interactive SaaS landing page and live OpenTelemetry product preview featuring a 60-30-10 obsidian design system, interactive micro-UI controls, Cmd+K palette, and 3-step workflow deep-dive.',
      category: 'AI & ML',
      tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'UI/UX'],
      metrics: 'Interactive Live App',
      featured: true,
      demoUrl: '/synthtrace',
      githubUrl: 'https://github.com/AryanAnand-25raj',
      problem:
        'AI and ML teams often lack a unified, low-noise interface to inspect live OpenTelemetry spans, prompt evaluations, and drift alerts together.',
      solution:
        'Designed and built SynthTrace with a 60-30-10 dark obsidian palette, an interactive 5-view telemetry console, a filterable Cmd+K command palette, and a 3-step workflow simulator.',
      features: [
        'Interactive 5-tab Hero Telemetry Console with live SVG area charts and trace waterfall table',
        'Filterable Cmd+K command palette, runtime guardrail switches, and TS/PY SDK snippet switcher',
        '3-step interactive workflow deep-dive and workspace provisioning modal',
      ],
      process: [
        'Defined 60-30-10 obsidian and Electric Indigo (#6366F1) color tokens for WCAG AA+ contrast',
        'Built modular TypeScript components for navbar, hero console, Bento micro-UI, and pricing',
        'Verified zero TypeScript/lint errors and tested live routing at /synthtrace',
      ],
    },
    {
      id: 'sar-command-dashboard',
      title: 'Search & Rescue (SAR) Command Dashboard',
      tagline: 'Smart India Hackathon (SIH) Disaster Coordination Prototype',
      description:
        'Smart India Hackathon (SIH) frontend prototype built with React, Next.js, and Tailwind CSS for real-time disaster coordination, emergency telemetry, and incident dispatch mapping.',
      category: 'Web Systems',
      tags: ['Next.js', 'React', 'Tailwind CSS', 'TypeScript', 'SIH Prototype'],
      metrics: 'SIH Prototype',
      featured: true,
      githubUrl: 'https://github.com/AryanAnand-25raj',
      problem:
        'Emergency response coordinators need a high-contrast, scannable dashboard to track active incidents and dispatch rescue teams rapidly during disasters.',
      solution:
        'Built a responsive command center prototype in React, Next.js, and Tailwind CSS prioritizing legible status indicators, incident feeds, and coordination views.',
      features: [
        'Structured incident dispatch cards and live responder status views',
        'High-contrast dark interface optimized for rapid readability under stress',
        'Modular Next.js component architecture for rapid iteration during hackathon rounds',
      ],
      process: [
        'Mapped emergency coordinator workflows for Smart India Hackathon problem statement',
        'Prototyped responsive grid views in React and Tailwind CSS',
        'Iterated on layout hierarchy and status clarity with team feedback',
      ],
    },
    {
      id: 'awssbggcet-website',
      title: 'AWS Student Club Website',
      tagline: 'Open-Source Educational Resource Hub & Community Portal',
      description:
        'Open-source educational resource hub and community portal. Contributed modular education resource components, cloud event schedules, and merged into production.',
      category: 'Cloud & Web',
      tags: ['AWS Cloud', 'Web Architecture', 'Open Source', 'Community'],
      metrics: 'Merged to Production',
      featured: true,
      demoUrl: 'https://awssbggcet-website.vercel.app/',
      githubUrl: 'https://github.com/Shivanshu49/awssbggcet-website',
      problem:
        'Students needed a centralized, accessible club portal to discover AWS cloud learning resources, upcoming workshops, and community announcements.',
      solution:
        'Collaborated via GitHub pull requests on Shivanshu49/awssbggcet-website to build and merge modular educational resource components.',
      features: [
        'Modular educational resource cards for cloud learners',
        'Event schedule presentation and responsive club layout',
        'Clean Git pull-request workflow merged into production repository',
      ],
      process: [
        'Forked and reviewed the club repository structure',
        'Implemented responsive resource components matching club design standards',
        'Submitted and merged pull requests into Shivanshu49/awssbggcet-website',
      ],
    },
    {
      id: 'top-ev-car-repository',
      title: 'Top EV Car Repository — Indian Auto Insights',
      tagline: '21-Brand Static Electric Vehicle Directory & Audio-Enhanced Web Platform',
      description:
        'Editorial multi-page static directory cataloging electric passenger vehicles across 21 manufacturers in India—featuring 50 static HTML pages, 23 modular Vanilla JS scripts, brand-scoped CSS tokens, View Transitions API, and synthesized Web Audio API feedback.',
      category: 'Web Systems',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Web Audio API', 'View Transitions'],
      metrics: '50 Pages • 21 Brands',
      featured: true,
      demoUrl: 'https://aryananand-25raj.github.io/Top-EV-Car-Repository-/',
      githubUrl: 'https://github.com/AryanAnand-25raj/Top-EV-Car-Repository-',
      problem:
        'Indian EV buyers lacked a fast, offline-ready directory comparing variants, test-cycle labeled range figures (ARAI/MIDC, WLTP, NEDC), battery specs, and paint options across all 21 active and upcoming brands.',
      solution:
        'Engineered a zero-build static web architecture working directly over file:// and GitHub Pages, combining reusable data-driven brand templates, brand-matched light/dark themes, GPU-composited scroll reveals, and synthesized Web Audio UI cues.',
      features: [
        '42 dedicated brand overview & EV specification pages plus reusable data-driven templates across 21 manufacturers',
        'Web Audio API interaction sound engine (3,592 bytes gzipped, zero audio files) defaulting off under prefers-reduced-motion',
        'Pre-paint dark/light theme persistence, GPU spring-pill navigation, modal focus traps, and View Transitions page fades',
      ],
      process: [
        'Structured normalized brand & EV variant datasets with explicit ARAI/MIDC, WLTP, and NEDC test-cycle labels',
        'Built 17 modular animation scripts under IntersectionObserver and rAF batching to eliminate per-frame layout thrash',
        'Audited semantic HTML landmarks, keyboard operability, sitemap coverage (45 URLs), and offline file:// compatibility',
      ],
    },
    {
      id: 'laundry-wallah',
      title: 'Laundry Wallah™',
      tagline: 'Premium Garment Care, Dry Cleaning & Doorstep Laundry',
      description:
        'Upgraded JavaScript-powered consumer laundry and dry-cleaning booking portal delivering interactive garment treatment workflows, service pricing, and doorstep pickup scheduling.',
      category: 'Full-Stack',
      tags: ['HTML', 'CSS', 'JavaScript', 'Responsive UI'],
      metrics: 'Live Demo',
      featured: true,
      demoUrl: 'https://aryananand-25raj.github.io/Laundry_wallah-upgrade/',
      githubUrl: 'https://github.com/AryanAnand-25raj/Laundry_wallah-upgrade',
      problem:
        'Local garment care services needed a clear, mobile-friendly web storefront where customers can browse services and schedule pickups effortlessly.',
      solution:
        'Developed a responsive multi-section web application with interactive service selection and booking flow using HTML, CSS, and JavaScript.',
      features: [
        'Interactive service catalog and pricing clarity',
        'Responsive layout across mobile and desktop screens',
        'Deployed live via GitHub Pages',
      ],
      process: [
        'Designed clean service cards and booking form UX',
        'Built responsive Flexbox/Grid layouts and JavaScript interactivity',
        'Deployed and tested live on GitHub Pages',
      ],
    },
    {
      id: 'bella-vista',
      title: 'Bella-Vista Portfolio',
      tagline: 'Interactive Editorial Showcase',
      description:
        'Design showcase featuring custom typography, responsive layout sections, and modular CSS components.',
      category: 'Creative Web',
      tags: ['HTML', 'CSS', 'Responsive Web', 'UI Design'],
      metrics: 'Live Demo',
      featured: false,
      demoUrl: 'https://aryananand-25raj.github.io/Bella-Vista-Portfolio/',
      githubUrl: 'https://github.com/AryanAnand-25raj/Bella-Vista-Portfolio',
      problem:
        'Needed a dedicated design exercise to practice visual hierarchy, spacing rhythm, and responsive CSS layout systems.',
      solution:
        'Crafted a responsive showcase page with clean typographic contrast and smooth CSS transitions.',
      features: [
        'Custom responsive layout sections',
        'Clean typographic hierarchy and hover transitions',
        'Live GitHub Pages deployment',
      ],
      process: [
        'Structured semantic HTML sections for clear reading flow',
        'Styled modular CSS components for mobile and desktop viewports',
      ],
    },
    {
      id: 'ml-eda',
      title: 'Python ML & Exploratory Data Analysis',
      tagline: 'Scikit-learn Regression & Classification Workflows',
      description:
        'Machine learning exploration repository featuring dataset cleaning, exploratory data analysis with Pandas and Matplotlib, and Scikit-learn predictive pipelines.',
      category: 'AI & ML',
      tags: ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
      metrics: 'ML Pipelines',
      featured: false,
      githubUrl: 'https://github.com/AryanAnand-25raj/mL-eda',
      problem:
        'Raw datasets require systematic cleaning, outlier inspection, and feature exploration before training reliable machine learning models.',
      solution:
        'Built reproducible Python notebooks combining Pandas data cleaning, Matplotlib/Seaborn visualization, and Scikit-learn regression/classification pipelines.',
      features: [
        'Structured EDA workflows with NumPy, Pandas, and Matplotlib',
        'Train/test splitting and baseline model evaluation in Scikit-learn',
      ],
      process: [
        'Cleaned missing values and normalized numerical features',
        'Visualized feature correlations and evaluated baseline Scikit-learn models',
      ],
    },
    {
      id: 'core-dsa',
      title: 'DSA & Core Problem Solving',
      tagline: 'LeetCode Coding Interview Repository & Core Algorithms',
      description:
        'Collection of LeetCode solutions and core algorithmic problem-solving implementations covering arrays, linked lists, trees, stacks, queues, and sorting.',
      category: 'Systems & DSA',
      tags: ['C', 'C++', 'Python', 'DSA', 'LeetCode'],
      metrics: 'Core CS & LeetCode',
      featured: false,
      githubUrl: 'https://github.com/AryanAnand-25raj/ARYAN-ANAND_DSA-REPOSITORY01',
      problem:
        'Mastering time and space complexity requires hands-on implementation of core data structures from scratch.',
      solution:
        'Implemented foundational algorithms and data structures in C, C++, and Python with clear, modular code.',
      features: [
        'Implementations of linked lists, stacks, queues, trees, and sorting',
        'Focus on clean memory handling and algorithmic complexity',
      ],
      process: [
        'Practiced iterative and recursive problem patterns',
        'Organized verified solutions on GitHub for ongoing reference',
      ],
    },
  ] as ProjectItem[],
};
