import { useEffect, useState } from 'react';
import { Check, Copy, Download, FileCode2, Loader2, PackageOpen } from 'lucide-react';

interface PhpBundleFile {
  name: string;
  description: string;
  sizeBytes: number;
  content: string;
}

export default function PhpBundlePage() {
  const [files, setFiles] = useState<PhpBundleFile[]>([]);
  const [selectedName, setSelectedName] = useState<string>('index.php');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/php-bundle')
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to load PHP deployment files.');
        return res.json();
      })
      .then((data: { files: PhpBundleFile[] }) => {
        if (!cancelled) {
          setFiles(data.files);
          if (data.files.length > 0) setSelectedName(data.files[0].name);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeFile = files.find((f) => f.name === selectedName) ?? files[0] ?? null;

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8">
      <div className="animate-fade-up flex flex-col justify-between gap-6 border-b border-indigo-950/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-indigo-700">Cloud Hosting Source Package</p>
          <h1 className="mt-2 text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold tracking-tight text-slate-950">
            PHP &amp; jQuery Deployment Bundle
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-slate-600">
            This live preview runs on a Node.js server. Download the standalone HTML5, CSS3,
            jQuery 3.7.1, and PHP 8+ bundle below to deploy directly to any PHP-supported cloud
            host (cPanel, Apache, InfinityFree, Render, or Railway).
          </p>
        </div>

        <a
          href="/api/php-bundle/download"
          className="btn-primary-gradient inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-sm font-semibold"
        >
          <PackageOpen className="h-4 w-4" aria-hidden="true" />
          <span>Download Full ZIP</span>
        </a>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" aria-hidden="true" />
        </div>
      ) : error ? (
        <div className="glass-panel mt-8 rounded-2xl p-8 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="flex flex-col gap-2 lg:col-span-4">
            {files.map((file) => {
              const active = file.name === activeFile?.name;
              return (
                <button
                  key={file.name}
                  type="button"
                  onClick={() => setSelectedName(file.name)}
                  className={`cursor-pointer rounded-2xl border p-4 text-left transition-all duration-150 ${
                    active
                      ? 'border-indigo-500/60 bg-white/95 shadow-md shadow-indigo-900/8'
                      : 'border-white/80 bg-white/65 hover:bg-white/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                      <FileCode2 className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} aria-hidden="true" />
                      <span style={{ fontFamily: 'var(--font-mono)' }} className="text-sm">
                        {file.name}
                      </span>
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                      {(file.sizeBytes / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{file.description}</p>
                </button>
              );
            })}
          </aside>

          {activeFile && (
            <section className="glass-panel-strong flex flex-col overflow-hidden rounded-2xl lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-950/8 bg-white/75 px-5 py-3.5">
                <div>
                  <h2
                    className="text-sm font-bold text-slate-950"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {activeFile.name}
                  </h2>
                  <p className="text-xs text-slate-500">{activeFile.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-950/12 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={`/api/php-bundle/file/${encodeURIComponent(activeFile.name)}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download File</span>
                  </a>
                </div>
              </div>

              <pre
                className="max-h-[540px] flex-1 overflow-auto bg-slate-950 p-5 text-xs leading-relaxed text-indigo-100"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <code>{activeFile.content}</code>
              </pre>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
