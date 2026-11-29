import { NextResponse } from 'next/server';
import { isStudySessionAuthenticated } from '@/lib/study-vault/study-auth';
import { listAllChapterLabEntries } from '@/lib/study-vault/study-catalog';

export async function GET() {
  const authenticated = await isStudySessionAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const chapters = await listAllChapterLabEntries();
  return NextResponse.json(
    { chapters },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    }
  );
}
