import { ExternalLink, Mail, Phone, PlayCircle, Tag } from 'lucide-react';
import {
  isSafeExternalUrl,
  toMailtoHref,
  toTelHref,
  type CourseItem,
} from '../utils/courses';

interface CourseInfoCardProps {
  course: CourseItem;
  compact?: boolean;
}

export default function CourseInfoCard({ course, compact = false }: CourseInfoCardProps) {
  const safeVideo = isSafeExternalUrl(course.video.url);

  return (
    <div
      className={`rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-white/90 via-blue-50/45 to-violet-50/45 ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className={`flex gap-3 ${compact ? 'flex-col' : 'flex-wrap items-start justify-between'}`}>
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            <span style={{ fontFamily: 'var(--font-mono)' }}>{course.code}</span>
            <span className="mx-1.5 text-indigo-300" aria-hidden="true">·</span>
            <span>{course.level}</span>
          </p>
          <h3 className="mt-0.5 text-sm font-bold text-slate-950">{course.title}</h3>
        </div>

        <div className={compact ? 'text-left' : 'text-right'}>
          <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-950">
            <Tag className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
            <span>{course.isFree ? 'Free' : course.feeLabel}</span>
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {course.isFree ? 'No tuition fee' : 'Tuition fee'}
          </p>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600">{course.feeNote}</p>

      <div className={`mt-4 grid grid-cols-1 gap-3 border-t border-indigo-950/8 pt-3.5 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <p className="text-[11px] font-semibold text-slate-500">Direct Course Support</p>
          <div className="mt-1.5 flex flex-col gap-1.5 text-xs">
            <a
              href={toTelHref(course.contactPhone)}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-800 transition-colors hover:text-indigo-700"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
              <span>{course.contactPhone}</span>
            </a>
            <a
              href={toMailtoHref(course.contactEmail, `Inquiry: ${course.code} — ${course.title}`)}
              className="inline-flex items-center gap-1.5 break-all font-semibold text-indigo-700 transition-colors hover:text-violet-700"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
              <span>{course.contactEmail}</span>
            </a>
          </div>
          {!compact && <p className="mt-1 text-[11px] text-slate-500">{course.contactOffice}</p>}
        </div>

        {safeVideo && (
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Reference Course Video</p>
            <p className="mt-1 text-xs font-semibold text-slate-900">{course.video.title}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {course.video.channel}
              <span className="mx-1 text-slate-300" aria-hidden="true">·</span>
              {course.video.duration}
            </p>
            <a
              href={course.video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
            >
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Watch Video</span>
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
