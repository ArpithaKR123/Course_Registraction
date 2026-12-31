import { ArrowRight, CheckCircle2, FileText, ShieldCheck, UserCheck } from 'lucide-react';
import { COURSE_CATALOG } from '../utils/courses';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const STEPS = [
  {
    number: '01.',
    title: 'Personal Identity',
    body: 'Enter your name, birth date, gender, and optional profile photograph with instant format preview.',
    icon: UserCheck,
  },
  {
    number: '02.',
    title: 'Contact & Location',
    body: 'Provide your email, mobile number, street address, city, state, and PIN code with real-time checks.',
    icon: FileText,
  },
  {
    number: '03.',
    title: 'Course & Security',
    body: 'Select your qualification and target program, then protect your account with a verified password.',
    icon: ShieldCheck,
  },
  {
    number: '04.',
    title: 'Confirmed Profile Card',
    body: 'Receive a unique Registration ID, printable confirmation slip, and downloadable receipt immediately.',
    icon: CheckCircle2,
  },
];

export default function HomePage({ onNavigate }: HomePageProps) {
  const featured = COURSE_CATALOG.slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="animate-fade-up flex flex-col justify-center lg:col-span-6">
          <p className="text-sm font-semibold text-indigo-700">
            Online Admissions · Academic Year 2026–27
          </p>
          <h1 className="mt-3 text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.08] tracking-tight text-slate-950">
            Apply with clarity and receive instant confirmation.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-slate-600">
            Complete your personal, contact, and educational details in one guided application.
            Every submission is validated on the server and converted into a printable profile card
            with a unique Registration ID.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="btn-primary-gradient inline-flex min-h-[48px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-7 text-[15px] font-semibold"
            >
              <span>Start Registration</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/courses')}
              className="inline-flex min-h-[48px] cursor-pointer items-center whitespace-nowrap rounded-xl border border-indigo-950/12 bg-white/80 px-6 text-[15px] font-semibold text-slate-800 backdrop-blur-md transition-colors hover:bg-white hover:text-indigo-700"
            >
              Explore Courses
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-indigo-950/8 pt-5 text-sm text-slate-600">
            <span className="whitespace-nowrap">Server-validated POST</span>
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">·</span>
            <span className="whitespace-nowrap">Printable confirmation card</span>
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">·</span>
            <span className="whitespace-nowrap">PHP source bundle</span>
          </div>
        </div>

        <div className="animate-fade-up lg:col-span-6" style={{ animationDelay: '90ms' }}>
          <div className="glass-panel-strong relative h-full min-h-[300px] overflow-hidden rounded-3xl p-2.5">
            <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-100">
              <img
                src={`${import.meta.env.BASE_URL}src/assets/images/hero_portal_visual_1798652669143.jpg`}
                alt="Translucent blue, indigo, and frosted white architectural glass planes"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <article key={step.number} className="glass-panel flex flex-col rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span
                  className="text-sm font-semibold text-indigo-700 tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {step.number}
                </span>
                <Icon className="h-5 w-5 text-blue-600/80" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-16">
        <div className="glass-panel overflow-hidden rounded-3xl">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="relative min-h-[260px] bg-gradient-to-br from-blue-100 to-violet-100 lg:col-span-7">
              <img
                src={`${import.meta.env.BASE_URL}src/assets/images/campus_innovation_banner_1798652668607.jpg`}
                alt="Modern bright glass university atrium with sweeping white staircases"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-8 lg:col-span-5 lg:p-10">
              <p className="text-xs font-semibold text-indigo-700">Ready for Cloud Deployment</p>
              <h2 className="mt-2.5 text-2xl font-bold leading-snug text-slate-950">
                Built as a full-stack portal with a standalone PHP bundle.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Test live registration right now in this browser, or download the complete HTML5,
                CSS3, jQuery 3.7.1, and PHP 8+ source package for any PHP-supported cloud host.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('/php-bundle')}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
                >
                  <span>Inspect PHP Hosting Bundle</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-indigo-950/10 pb-5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              Featured Programs
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a program to launch the registration form pre-filled with your choice.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/courses')}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-indigo-700 hover:text-indigo-900"
          >
            <span>View all {COURSE_CATALOG.length} courses</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {featured.map((course) => (
            <article key={course.id} className="glass-panel flex flex-col justify-between rounded-2xl p-6">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{course.code}</span>
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                  <span>{course.level}</span>
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                  <span className={course.isFree ? 'font-semibold text-indigo-700' : 'font-semibold text-slate-800'}>
                    {course.isFree ? 'Free' : course.feeLabel}
                  </span>
                </p>
                <h3 className="mt-2.5 text-lg font-bold leading-snug text-slate-900">
                  {course.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{course.summary}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-indigo-950/8 pt-4 text-xs text-slate-600">
                <span>{course.duration}</span>
                <button
                  type="button"
                  onClick={() => onNavigate(`/register?course=${encodeURIComponent(course.id)}`)}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-indigo-700 hover:text-violet-700"
                >
                  <span>Apply</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
