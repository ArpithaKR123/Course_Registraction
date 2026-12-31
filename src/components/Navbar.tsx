import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type PortalRoute =
  | '/'
  | '/register'
  | '/courses'
  | '/track'
  | '/php-bundle'
  | `/confirmation/${string}`
  | `/track/${string}`;

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Register', path: '/register' },
  { label: 'Courses', path: '/courses' },
  { label: 'Track Course', path: '/track' },
  { label: 'PHP Bundle', path: '/php-bundle' },
] as const;

export default function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-indigo-950/8 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap text-left text-[17px] font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3L4 7.5v9L12 21l8-4.5v-9L12 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.2l2.4 2.4 4.8-5.1" />
            </svg>
          </span>
          <span>Smart Registration Portal</span>
        </button>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(link.path);
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => handleLink(link.path)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? 'text-indigo-700'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => handleLink('/register')}
            className="btn-primary-gradient hidden shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold sm:inline-flex"
          >
            Apply Now
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-indigo-950/10 bg-white/80 text-slate-700 transition-colors hover:bg-white md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-indigo-950/8 bg-white/95 px-5 py-4 backdrop-blur-xl md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(link.path);
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleLink(link.path)}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center rounded-xl px-3.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLink('/register')}
              className="btn-primary-gradient mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl text-sm font-semibold"
            >
              Apply Now
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
