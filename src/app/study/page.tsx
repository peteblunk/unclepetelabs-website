import type { Metadata } from 'next';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import StudyVaultClient from '@/components/study/StudyVaultClient';
import {
  getConfiguredPinLength,
  isStudySessionAuthenticated,
} from '@/lib/study-vault/study-auth';
import {
  listAllChapterLabEntries,
  listStudyDocuments,
} from '@/lib/study-vault/study-catalog';

export const metadata: Metadata = {
  title: 'Per-Ankh Study Vault | Uncle Pete Labs',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function StudyVaultPage() {
  const authenticated = await isStudySessionAuthenticated();
  const pinLength = getConfiguredPinLength();
  const documents = authenticated ? await listStudyDocuments() : [];
  const chapterLabs = authenticated ? await listAllChapterLabEntries() : [];

  return (
    <div className="min-h-screen bg-[#04070d] text-white flex flex-col relative overflow-x-hidden">
      <Header />
      <div className="cyber-grid-backdrop pointer-events-none fixed inset-0" />
      <div className="cyber-scanlines pointer-events-none fixed inset-0 z-40" />

      <main className="container mx-auto px-4 pt-28 pb-16 flex-1 relative z-10">
        <StudyVaultClient
          authenticated={authenticated}
          initialPinLength={pinLength}
          documents={documents}
          chapterLabs={chapterLabs}
        />
      </main>

      <Footer />
    </div>
  );
}
