import { findCourseByTitle } from './courses';

export interface CourseModule {
  id: string;
  order: number;
  title: string;
  weeks: number;
  summary: string;
  deliverable: string;
}

export interface CourseTrackingRecord {
  completedModuleIds: string[];
  notes: string;
  lastUpdatedAt: string;
}

export type EnrollmentStage =
  | 'Application Submitted'
  | 'Seat Verified'
  | 'In Progress'
  | 'Course Completed';

export interface TrackingSummary {
  courseId: string;
  modules: CourseModule[];
  completedCount: number;
  totalCount: number;
  percent: number;
  completedWeeks: number;
  totalWeeks: number;
  remainingWeeks: number;
  stage: EnrollmentStage;
  nextModule: CourseModule | null;
}

export const COURSE_CURRICULA: Record<string, CourseModule[]> = {
  'bsc-computer-science-ai': [
    {
      id: 'cs-mod-1',
      order: 1,
      title: 'Programming Foundations & Discrete Logic',
      weeks: 4,
      summary: 'Core problem solving, algorithmic complexity, recursion, and formal logic structures.',
      deliverable: 'Algorithm Benchmark Notebook',
    },
    {
      id: 'cs-mod-2',
      order: 2,
      title: 'Data Structures & Systems Architecture',
      weeks: 5,
      summary: 'Trees, graphs, indexing, memory layout, and reliable software engineering patterns.',
      deliverable: 'Graph Search & Storage Engine',
    },
    {
      id: 'cs-mod-3',
      order: 3,
      title: 'Statistical Learning & Neural Models',
      weeks: 5,
      summary: 'Supervised learning, evaluation rigor, feature pipelines, and neural network fundamentals.',
      deliverable: 'Evaluated Prediction Pipeline',
    },
    {
      id: 'cs-mod-4',
      order: 4,
      title: 'Applied AI Capstone Studio',
      weeks: 6,
      summary: 'End-to-end design, deployment, monitoring, and technical defense of an applied AI project.',
      deliverable: 'Published Capstone System',
    },
  ],
  'fullstack-web-engineering': [
    {
      id: 'se-mod-1',
      order: 1,
      title: 'Semantic HTML, Modern CSS & Accessibility',
      weeks: 3,
      summary: 'Responsive layout systems, keyboard navigation, contrast standards, and component polish.',
      deliverable: 'Responsive Portal Interface',
    },
    {
      id: 'se-mod-2',
      order: 2,
      title: 'TypeScript & Interactive Frontend State',
      weeks: 4,
      summary: 'Modular components, form validation architecture, routing, and client-side unit testing.',
      deliverable: 'Tested Interactive Web App',
    },
    {
      id: 'se-mod-3',
      order: 3,
      title: 'REST APIs, Databases & App Security',
      weeks: 4,
      summary: 'Server validation, password hashing, safe file handling, and schema design.',
      deliverable: 'Hardened Backend API',
    },
    {
      id: 'se-mod-4',
      order: 4,
      title: 'Cloud Deployment & Release Readiness',
      weeks: 3,
      summary: 'Production builds, environment configuration, logging hygiene, and live smoke checks.',
      deliverable: 'Live Cloud Deployment',
    },
  ],
  'msc-data-analytics-cloud': [
    {
      id: 'ds-mod-1',
      order: 1,
      title: 'Data Wrangling & Exploratory Analysis',
      weeks: 4,
      summary: 'Schema normalization, missing data strategy, and reproducible analytical notebooks.',
      deliverable: 'Cleaned Analytical Dataset',
    },
    {
      id: 'ds-mod-2',
      order: 2,
      title: 'Predictive Modeling & Time-Series',
      weeks: 5,
      summary: 'Regression, classification, cross-validation, and operational forecasting methods.',
      deliverable: 'Quarterly Forecast Report',
    },
    {
      id: 'ds-mod-3',
      order: 3,
      title: 'Distributed Pipelines & Cloud Warehousing',
      weeks: 5,
      summary: 'Batch and streaming ingestion, orchestration, partitioning, and cost awareness.',
      deliverable: 'Automated Cloud ETL Job',
    },
    {
      id: 'ds-mod-4',
      order: 4,
      title: 'Executive Visualization Capstone',
      weeks: 4,
      summary: 'Translating quantitative findings into clear stakeholder dashboards and recommendations.',
      deliverable: 'Decision Support Showcase',
    },
  ],
  'cybersecurity-network-defense': [
    {
      id: 'cy-mod-1',
      order: 1,
      title: 'Network Protocols & Defensive Architecture',
      weeks: 3,
      summary: 'Packet inspection, segmentation, firewalls, and zero-trust boundary principles.',
      deliverable: 'Segmented Lab Topology',
    },
    {
      id: 'cy-mod-2',
      order: 2,
      title: 'Threat Modeling & Vulnerability Audits',
      weeks: 4,
      summary: 'Systematic risk mapping, code review checklists, and safe remediation planning.',
      deliverable: 'Application Risk Register',
    },
    {
      id: 'cy-mod-3',
      order: 3,
      title: 'Applied Cryptography & Identity Security',
      weeks: 4,
      summary: 'Modern hashing, TLS configuration, token hygiene, and least-privilege access control.',
      deliverable: 'Auth Security Blueprint',
    },
    {
      id: 'cy-mod-4',
      order: 4,
      title: 'Incident Response & Recovery Drills',
      weeks: 4,
      summary: 'Detection playbooks, containment procedures, forensic timelines, and post-mortems.',
      deliverable: 'Incident Response Playbook',
    },
  ],
  'msc-ui-ux-product-design': [
    {
      id: 'pd-mod-1',
      order: 1,
      title: 'User Research & Journey Mapping',
      weeks: 4,
      summary: 'Qualitative interviews, usability heuristics, task analysis, and problem framing.',
      deliverable: 'Validated Research Synthesis',
    },
    {
      id: 'pd-mod-2',
      order: 2,
      title: 'Information Architecture & Wireframing',
      weeks: 4,
      summary: 'Navigation models, progressive disclosure, responsive flow design, and content hierarchy.',
      deliverable: 'Interactive Wireframe Flows',
    },
    {
      id: 'pd-mod-3',
      order: 3,
      title: 'Design Systems & Accessible Components',
      weeks: 5,
      summary: 'Typography scales, color tokens, motion budgets, and WCAG contrast verification.',
      deliverable: 'Tokenized Component Library',
    },
    {
      id: 'pd-mod-4',
      order: 4,
      title: 'Product Prototype & Usability Testing',
      weeks: 5,
      summary: 'Moderated evaluation sessions, iteration loops, and final stakeholder presentation.',
      deliverable: 'Tested High-Fidelity Prototype',
    },
  ],
  'bba-business-informatics': [
    {
      id: 'bi-mod-1',
      order: 1,
      title: 'Digital Operations & Process Design',
      weeks: 4,
      summary: 'Workflow mapping, bottleneck measurement, and service-level architecture.',
      deliverable: 'Operations Blueprint',
    },
    {
      id: 'bi-mod-2',
      order: 2,
      title: 'Enterprise Systems & Integration',
      weeks: 4,
      summary: 'CRM/ERP workflows, API-driven data exchange, and vendor evaluation criteria.',
      deliverable: 'Systems Integration Plan',
    },
    {
      id: 'bi-mod-3',
      order: 3,
      title: 'Operations Analytics & KPI Reporting',
      weeks: 4,
      summary: 'Metric selection, cohort analysis, and executive storytelling with accurate data.',
      deliverable: 'Operations KPI Brief',
    },
    {
      id: 'bi-mod-4',
      order: 4,
      title: 'Digital Product Strategy Capstone',
      weeks: 4,
      summary: 'Business casing, roadmap prioritization, and change-management execution.',
      deliverable: 'Executive Launch Roadmap',
    },
  ],
};

const DEFAULT_MODULES: CourseModule[] = [
  {
    id: 'gen-mod-1',
    order: 1,
    title: 'Program Orientation & Core Foundations',
    weeks: 3,
    summary: 'Onboarding materials, study roadmap, and foundational concepts for your cohort.',
    deliverable: 'Orientation Checklist',
  },
  {
    id: 'gen-mod-2',
    order: 2,
    title: 'Applied Practice & Guided Labs',
    weeks: 4,
    summary: 'Hands-on exercises reinforcing the primary tools and frameworks in your course.',
    deliverable: 'Guided Lab Submission',
  },
  {
    id: 'gen-mod-3',
    order: 3,
    title: 'Final Assessment & Completion Review',
    weeks: 3,
    summary: 'Capstone review, verification of completed work, and certificate readiness.',
    deliverable: 'Final Portfolio Review',
  },
];

export function getCourseModules(courseTitleOrId: string): { courseId: string; modules: CourseModule[] } {
  const matched = findCourseByTitle(courseTitleOrId);
  if (matched && COURSE_CURRICULA[matched.id]) {
    return { courseId: matched.id, modules: COURSE_CURRICULA[matched.id] };
  }
  return { courseId: 'general', modules: DEFAULT_MODULES };
}

export function createInitialTracking(now: Date = new Date()): CourseTrackingRecord {
  return {
    completedModuleIds: [],
    notes: '',
    lastUpdatedAt: now.toISOString(),
  };
}

export function sanitizeCompletedModuleIds(courseTitleOrId: string, candidateIds: unknown): string[] {
  if (!Array.isArray(candidateIds)) return [];
  const { modules } = getCourseModules(courseTitleOrId);
  const validIds = new Set(modules.map((m) => m.id));
  const unique = new Set<string>();
  for (const raw of candidateIds) {
    if (typeof raw === 'string' && validIds.has(raw)) {
      unique.add(raw);
    }
  }
  return Array.from(unique);
}

export function computeTrackingSummary(
  courseTitleOrId: string,
  completedModuleIds: string[]
): TrackingSummary {
  const { courseId, modules } = getCourseModules(courseTitleOrId);
  const validSet = new Set(sanitizeCompletedModuleIds(courseTitleOrId, completedModuleIds));

  const totalCount = modules.length;
  const completedCount = modules.filter((m) => validSet.has(m.id)).length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const totalWeeks = modules.reduce((sum, m) => sum + m.weeks, 0);
  const completedWeeks = modules
    .filter((m) => validSet.has(m.id))
    .reduce((sum, m) => sum + m.weeks, 0);
  const remainingWeeks = Math.max(0, totalWeeks - completedWeeks);

  let stage: EnrollmentStage = 'Seat Verified';
  if (completedCount === totalCount && totalCount > 0) {
    stage = 'Course Completed';
  } else if (completedCount > 0) {
    stage = 'In Progress';
  }

  const nextModule = modules.find((m) => !validSet.has(m.id)) ?? null;

  return {
    courseId,
    modules,
    completedCount,
    totalCount,
    percent,
    completedWeeks,
    totalWeeks,
    remainingWeeks,
    stage,
    nextModule,
  };
}
