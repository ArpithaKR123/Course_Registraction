export type CourseLevel = 'Undergraduate' | 'Postgraduate' | 'Certification';

export interface CourseVideoRef {
  title: string;
  channel: string;
  duration: string;
  url: string;
  summary: string;
}

export interface CourseItem {
  id: string;
  code: string;
  title: string;
  level: CourseLevel;
  duration: string;
  mode: string;
  seats: number;
  isFree: boolean;
  feeLabel: string;
  feeNote: string;
  contactEmail: string;
  contactPhone: string;
  contactOffice: string;
  video: CourseVideoRef;
  summary: string;
  highlights: string[];
}

export const COURSE_CATALOG: CourseItem[] = [
  {
    id: 'bsc-computer-science-ai',
    code: 'CS-204',
    title: 'Computer Science & Artificial Intelligence',
    level: 'Undergraduate',
    duration: '4 Years · 8 Semesters',
    mode: 'On-Campus / Hybrid',
    seats: 60,
    isFree: false,
    feeLabel: '$1,250 / semester',
    feeNote: 'Includes compute lab access and exam registration. Scholarships available.',
    contactEmail: 'cs-admissions@smartportal.edu',
    contactPhone: '+1 (555) 204-8100',
    contactOffice: 'Computing Wing, Room 204 · Mon–Fri, 9 AM–5 PM',
    video: {
      title: 'CS50: Introduction to Computer Science',
      channel: 'Harvard CS50 (YouTube)',
      duration: 'Lecture Series',
      url: 'https://www.youtube.com/@cs50',
      summary: 'Explore algorithms, data structures, C, Python, SQL, and web foundations taught by Harvard faculty.',
    },
    summary:
      'Foundations in algorithms, software systems, statistical learning, and applied neural architectures with capstone studio labs.',
    highlights: ['Data Structures & Algorithms', 'Machine Learning Systems', 'Capstone Research Studio'],
  },
  {
    id: 'fullstack-web-engineering',
    code: 'SE-310',
    title: 'Full-Stack Web Engineering',
    level: 'Certification',
    duration: '6 Months · Intensive',
    mode: 'Live Online / Lab',
    seats: 45,
    isFree: true,
    feeLabel: 'Free',
    feeNote: 'Open-access tuition-free cohort including guided code reviews.',
    contactEmail: 'web-cohort@smartportal.edu',
    contactPhone: '+1 (555) 310-4420',
    contactOffice: 'Digital Engineering Desk · Mon–Sat, 10 AM–6 PM',
    video: {
      title: 'Full-Stack Web Development Course',
      channel: 'freeCodeCamp.org (YouTube)',
      duration: 'Full Video Guide',
      url: 'https://www.youtube.com/@freecodecamp',
      summary: 'Hands-on walkthroughs covering HTML, CSS, JavaScript, React, Node.js APIs, and database integration.',
    },
    summary:
      'Hands-on modern web application architecture covering relational databases, REST APIs, accessible UI design, and cloud deployment.',
    highlights: ['Frontend & TypeScript Architecture', 'Server APIs & Security', 'Cloud Hosting & CI/CD'],
  },
  {
    id: 'msc-data-analytics-cloud',
    code: 'DS-502',
    title: 'Data Analytics & Cloud Computing',
    level: 'Postgraduate',
    duration: '2 Years · 4 Semesters',
    mode: 'On-Campus / Hybrid',
    seats: 35,
    isFree: false,
    feeLabel: '$1,800 / semester',
    feeNote: 'Includes cloud sandbox credits and dataset lab licensing.',
    contactEmail: 'data-grad@smartportal.edu',
    contactPhone: '+1 (555) 502-7310',
    contactOffice: 'Analytics Center, Floor 4 · Mon–Fri, 9 AM–5 PM',
    video: {
      title: 'Data Analysis with Python & SQL Bootcamp',
      channel: 'freeCodeCamp.org (YouTube)',
      duration: 'Beginner to Applied',
      url: 'https://www.youtube.com/results?search_query=freecodecamp+data+analyst+bootcamp+for+beginners',
      summary: 'Learn SQL querying, Excel modeling, Python Pandas pipelines, and visualization dashboards.',
    },
    summary:
      'Distributed data pipelines, predictive modeling, executive visualization, and scalable cloud infrastructure for enterprise teams.',
    highlights: ['Distributed Data Systems', 'Applied Forecasting', 'Cloud Infrastructure Labs'],
  },
  {
    id: 'cybersecurity-network-defense',
    code: 'CY-415',
    title: 'Cybersecurity & Network Defense',
    level: 'Certification',
    duration: '9 Months · Cohort',
    mode: 'Hybrid Lab',
    seats: 30,
    isFree: true,
    feeLabel: 'Free',
    feeNote: 'Sponsored open-enrollment program with virtual security labs included.',
    contactEmail: 'cyber-desk@smartportal.edu',
    contactPhone: '+1 (555) 415-9920',
    contactOffice: 'Security Operations Lab · Mon–Fri, 9 AM–6 PM',
    video: {
      title: 'Cyber Security Full Course for Beginners',
      channel: 'freeCodeCamp.org (YouTube)',
      duration: 'Full Foundations',
      url: 'https://www.youtube.com/results?search_query=freecodecamp+cyber+security+full+course+for+beginners',
      summary: 'Covers network fundamentals, cryptography, firewalls, threat modeling, and defensive best practices.',
    },
    summary:
      'Defensive network architecture, threat modeling, incident response protocols, and cryptographic application security.',
    highlights: ['Secure Architecture Design', 'Vulnerability Assessment', 'Incident Response Drills'],
  },
  {
    id: 'msc-ui-ux-product-design',
    code: 'PD-508',
    title: 'Human-Computer Interaction & Product Design',
    level: 'Postgraduate',
    duration: '2 Years · 4 Semesters',
    mode: 'Studio On-Campus',
    seats: 28,
    isFree: false,
    feeLabel: '$1,500 / semester',
    feeNote: 'Studio materials, usability testing lab, and prototyping suite included.',
    contactEmail: 'design-studio@smartportal.edu',
    contactPhone: '+1 (555) 508-3315',
    contactOffice: 'Design Atrium, Studio B · Mon–Fri, 9 AM–5 PM',
    video: {
      title: 'UX Design Basics & Usability Principles',
      channel: 'Nielsen Norman Group (YouTube)',
      duration: 'Video Library',
      url: 'https://www.youtube.com/@NNgroup',
      summary: 'Research-backed guidance on user research, usability heuristics, UI clarity, and human-centered design.',
    },
    summary:
      'User research methodology, interaction prototyping, design systems, and accessibility engineering across web and mobile surfaces.',
    highlights: ['Usability Research & Testing', 'Design Systems Engineering', 'Interactive Prototyping'],
  },
  {
    id: 'bba-business-informatics',
    code: 'BI-112',
    title: 'Business Informatics & Digital Operations',
    level: 'Undergraduate',
    duration: '3 Years · 6 Semesters',
    mode: 'On-Campus',
    seats: 50,
    isFree: false,
    feeLabel: '$950 / semester',
    feeNote: 'Flexible semester installment plan available upon enrollment.',
    contactEmail: 'business-info@smartportal.edu',
    contactPhone: '+1 (555) 112-6640',
    contactOffice: 'Commerce Hall, Room 112 · Mon–Fri, 9 AM–5 PM',
    video: {
      title: 'Introduction to Management Information Systems',
      channel: 'YouTube Educational Lectures',
      duration: 'Lecture Overview',
      url: 'https://www.youtube.com/results?search_query=introduction+to+management+information+systems+business+analytics',
      summary: 'Understand how organizations pair information systems with descriptive and predictive business analytics.',
    },
    summary:
      'Bridging operational strategy with modern enterprise software, analytics reporting, and digital product management.',
    highlights: ['Enterprise Information Systems', 'Operations Analytics', 'Product Strategy Workshop'],
  },
];

export const EDUCATIONAL_QUALIFICATIONS = [
  'High School / Secondary (12th)',
  'Diploma / Associate Degree',
  "Bachelor's Degree (B.Tech / B.Sc / B.A / B.Com)",
  "Master's Degree (M.Tech / M.Sc / MBA / M.A)",
  'Doctorate / Ph.D.',
  'Other Qualification',
] as const;

export const GENDER_OPTIONS = ['Male', 'Female', 'Other'] as const;

export function findCourseByTitle(title: string): CourseItem | undefined {
  return COURSE_CATALOG.find((course) => course.title === title || course.id === title);
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function toMailtoHref(email: string, subject?: string): string {
  const trimmed = email.trim();
  if (!subject) return `mailto:${trimmed}`;
  return `mailto:${trimmed}?subject=${encodeURIComponent(subject)}`;
}
