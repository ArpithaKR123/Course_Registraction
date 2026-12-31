interface FooterProps {
  onNavigate: (path: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="no-print mt-20 border-t border-indigo-950/8 bg-white/55 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-7 text-sm text-slate-600 lg:flex-row lg:px-8">
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap font-semibold text-slate-900">
          <span style={{ fontFamily: 'var(--font-display)' }}>Smart Registration Portal</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-indigo-700"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-indigo-700"
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/courses')}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-indigo-700"
          >
            Courses
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/track')}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-indigo-700"
          >
            Track Course
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/php-bundle')}
            className="cursor-pointer whitespace-nowrap transition-colors hover:text-indigo-700"
          >
            PHP Bundle
          </button>
        </nav>

        <p className="shrink-0 whitespace-nowrap text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Smart Registration Portal
        </p>
      </div>
    </footer>
  );
}
