import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { ChevronLeft, ExternalLink } from 'lucide-react';
import { isStudySessionAuthenticated } from '@/lib/study-vault/study-auth';
import { resolveStudyDocumentFile } from '@/lib/study-vault/study-catalog';

export const metadata: Metadata = {
  title: 'Study Scroll Viewer | Uncle Pete Labs',
  robots: {
    index: false,
    follow: false,
  },
};

interface StudyViewerPageProps {
  params: Promise<{ slug: string }>;
}

export default async function StudyDocumentViewerPage({ params }: StudyViewerPageProps) {
  const authenticated = await isStudySessionAuthenticated();
  if (!authenticated) {
    redirect('/study');
  }

  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const resolved = await resolveStudyDocumentFile(decodedSlug);

  if (!resolved) {
    notFound();
  }

  const rawDocHref = `/api/study/doc/${encodeURIComponent(resolved.meta.slug)}`;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#04070d] overflow-hidden">
      {/* Compact Cyber-Egyptian Vault Toolbar */}
      <header className="h-12 px-4 bg-[#05080f] border-b border-[#00ffff]/30 flex items-center justify-between gap-4 font-mono shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/study"
            className="text-xs text-[#33ff33] hover:text-[#00ffff] transition-colors flex items-center gap-1 uppercase tracking-widest shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
            STUDY_VAULT
          </Link>
          <span className="text-slate-600 hidden sm:inline">|</span>
          <span className="text-xs text-white/90 truncate hidden sm:inline">
            {resolved.meta.title}
          </span>
        </div>

        <a
          href={rawDocHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] text-[#00ffff] hover:text-[#33ff33] transition-colors flex items-center gap-1 uppercase tracking-widest shrink-0"
        >
          STANDALONE_TAB
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </header>

      {/* Isolated Same-Origin Document Frame (preserves localStorage & Tailwind CDN styling) */}
      <iframe
        src={rawDocHref}
        title={resolved.meta.title}
        className="w-full flex-1 border-0 bg-white"
      />
    </div>
  );
}
