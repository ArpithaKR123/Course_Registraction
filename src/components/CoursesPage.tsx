import { useState } from 'react';
import { ArrowRight, ExternalLink, Mail, Phone, PlayCircle } from 'lucide-react';
import {
  COURSE_CATALOG,
  isSafeExternalUrl,
  toMailtoHref,
  toTelHref,
  type CourseLevel,
} from '../utils/courses';

interface CoursesPageProps {
  onNavigate: (path: string) => void;
}

type FilterOption = 'All' | CourseLevel;

const FILTERS: FilterOption[] = ['All', 'Undergraduate', 'Postgraduate', 'Certification'];

export default function CoursesPage({ onNavigate }: CoursesPageProps) {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [freeOnly, setFreeOnly] = useState(false);

  const visibleCourses = COURSE_CATALOG.filter((course) => {
    const matchesLevel = filter === 'All' || course.level === filter;
    const matchesFee = !freeOnly || course.isFree;
    return matchesLevel && matchesFee;
  });

  return (
    <div className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8">
      <div className="animate-fade-up flex flex-col justify-between gap-6 border-b border-indigo-950/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-indigo-700">Academic Catalog · 2026–27</p>
          <h1 className="mt-2 text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold tracking-tight text-slate-950">
            Programs &amp; Courses
          </h1>
          <p className="mt-2 max-w-xl text-[15px] text-slate-600">
            Compare fees, free tracks, direct coordinator contacts, and reference videos. Select any
            program to start your application.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter courses by level"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-indigo-950/8 bg-white/75 p-1 backdrop-blur-md"
          >
            {FILTERS.map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option)}
                  className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-800'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={freeOnly}
            onClick={() => setFreeOnly((prev) => !prev)}
            className={`min-h-[46px] cursor-pointer whitespace-nowrap rounded-xl border px-4 text-xs font-semibold transition-all duration-150 ${
              freeOnly
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                : 'border-indigo-950/10 bg-white/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
            }`}
          >
            Free Only
          </button>
        </div>
      </div>

      {visibleCourses.length === 0 ? (
        <div className="glass-panel mt-8 rounded-2xl p-10 text-center">
          <p className="text-base font-bold text-slate-900">No courses match those filters</p>
          <p className="mt-1.5 text-sm text-slate-600">
            Try switching the level tab or turning off Free Only.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setFreeOnly(false);
            }}
            className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center rounded-xl border border-indigo-200 bg-white px-4 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleCourses.map((course) => {
            const safeVideo = isSafeExternalUrl(course.video.url);
            return (
              <article
                key={course.id}
                className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <p className="min-w-0 truncate font-medium text-slate-500">
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{course.code}</span>
                      <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                      <span>{course.level}</span>
                    </p>
                    <p
                      className={`shrink-0 whitespace-nowrap font-bold ${
                        course.isFree ? 'text-indigo-700' : 'text-slate-900'
                      }`}
                    >
                      {course.isFree ? 'Free' : course.feeLabel}
                    </p>
                  </div>

                  <h2 className="mt-2.5 text-xl font-bold leading-snug text-slate-950">
                    {course.title}
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{course.summary}</p>

                  <ul className="mt-4 space-y-1.5 border-t border-indigo-950/6 pt-4 text-xs text-slate-700">
                    {course.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-1.5 border-t border-indigo-950/6 pt-3.5 text-xs">
                    <p className="text-[11px] font-semibold text-slate-500">Course Contact &amp; Video</p>
                    <a
                      href={toTelHref(course.contactPhone)}
                      className="flex items-center gap-1.5 font-semibold text-slate-800 transition-colors hover:text-indigo-700"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
                      <span>{course.contactPhone}</span>
                    </a>
                    <a
                      href={toMailtoHref(course.contactEmail, `Inquiry: ${course.code} — ${course.title}`)}
                      className="flex items-center gap-1.5 break-all font-semibold text-indigo-700 transition-colors hover:text-violet-700"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
                      <span>{course.contactEmail}</span>
                    </a>
                    {safeVideo && (
                      <a
                        href={course.video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 font-semibold text-violet-700 transition-colors hover:text-indigo-800"
                      >
                        <PlayCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Watch Video</span>
                        <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-indigo-950/8 pt-4">
                  <div className="text-xs text-slate-500">
                    <div className="font-semibold text-slate-800">{course.duration}</div>
                    <div>
                      {course.mode}
                      <span className="mx-1 text-slate-300" aria-hidden="true">·</span>
                      <span className="tabular-nums">{course.seats} seats</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/register?course=${encodeURIComponent(course.id)}`)}
                    className="btn-primary-gradient inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold"
                  >
                    <span>Select &amp; Register</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
