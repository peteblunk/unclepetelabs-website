import crypto from 'crypto';
import { cookies } from 'next/headers';

export const STUDY_SESSION_COOKIE = 'upl_study_vault';
export const STUDY_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getExpectedPin(): string {
  const configured = process.env.STUDY_VAULT_PIN?.trim();
  return configured && configured.length > 0 ? configured : '0510';
}

function getSigningSecret(): string {
  const secret = process.env.STUDY_VAULT_SECRET?.trim();
  return secret && secret.length > 0
    ? secret
    : `upl-per-ankh-study-vault::${getExpectedPin()}`;
}

export function getConfiguredPinLength(): number {
  return getExpectedPin().length;
}

export function verifyStudyPin(candidate: string): boolean {
  const normalized = candidate.trim();
  const expected = getExpectedPin();

  const candidateBuf = Buffer.from(normalized, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (candidateBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(candidateBuf, expectedBuf);
}

export function createStudySessionToken(): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`study-vault-authorized::${getExpectedPin()}`)
    .digest('hex');
}

export function isValidStudySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const expectedToken = createStudySessionToken();

  const tokenBuf = Buffer.from(token, 'utf8');
  const expectedBuf = Buffer.from(expectedToken, 'utf8');

  if (tokenBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(tokenBuf, expectedBuf);
}

export async function isStudySessionAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(STUDY_SESSION_COOKIE)?.value;
  return isValidStudySessionToken(sessionCookie);
}
