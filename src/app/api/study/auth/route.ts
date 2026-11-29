import { NextResponse } from 'next/server';
import {
  STUDY_SESSION_COOKIE,
  STUDY_SESSION_MAX_AGE_SECONDS,
  createStudySessionToken,
  getConfiguredPinLength,
  isStudySessionAuthenticated,
  verifyStudyPin,
} from '@/lib/study-vault/study-auth';

export async function GET() {
  const authenticated = await isStudySessionAuthenticated();
  return NextResponse.json({
    authenticated,
    pinLength: getConfiguredPinLength(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { pin?: unknown };
    const candidatePin = typeof body.pin === 'string' ? body.pin : '';

    if (!verifyStudyPin(candidatePin)) {
      return NextResponse.json(
        {
          authenticated: false,
          error: 'ACCESS_DENIED // INVALID_CIPHER_SEQUENCE',
        },
        { status: 401 }
      );
    }

    const token = createStudySessionToken();
    const response = NextResponse.json({ authenticated: true });

    response.cookies.set({
      name: STUDY_SESSION_COOKIE,
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: STUDY_SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch {
    return NextResponse.json(
      {
        authenticated: false,
        error: 'MALFORMED_TRANSMISSION',
      },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: STUDY_SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
