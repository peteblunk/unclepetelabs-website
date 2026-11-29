import fs from 'fs/promises';
import { NextResponse } from 'next/server';
import { isStudySessionAuthenticated } from '@/lib/study-vault/study-auth';
import { resolveStudyDocumentFile } from '@/lib/study-vault/study-catalog';

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const authenticated = await isStudySessionAuthenticated();
  if (!authenticated) {
    const redirectUrl = new URL('/study', request.url);
    return NextResponse.redirect(redirectUrl, { status: 302 });
  }

  const { slug } = await context.params;
  const resolved = await resolveStudyDocumentFile(slug);

  if (!resolved) {
    return new NextResponse('STUDY_SCROLL_NOT_FOUND', { status: 404 });
  }

  const fileBuffer = await fs.readFile(resolved.fullPath);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': resolved.contentType,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
