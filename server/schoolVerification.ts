import { db } from './db';
import { verificationCodes } from '@shared/schema';
import { eq, and, gt } from 'drizzle-orm';

// Rate limiting: track last send time per email
const rateLimits = new Map<string, number>();
const RATE_LIMIT_MS = 60000; // 1 minute between sends

export async function storeSchoolVerificationCode(
  email: string,
  code: string,
  expiresAt: Date,
  userId: string
): Promise<void> {
  // Rate limiting check
  const lastSent = rateLimits.get(email);
  if (lastSent && Date.now() - lastSent < RATE_LIMIT_MS) {
    throw new Error('Please wait before requesting another code');
  }

  // Delete any existing codes for this email
  await db.delete(verificationCodes)
    .where(eq(verificationCodes.email, email));

  // Store code in database (using email field, phoneNumber will be empty string for email verifications)
  await db.insert(verificationCodes).values({
    phoneNumber: '', // Empty for email verifications
    email,
    code,
    userId,
    expiresAt,
    verified: false,
  });

  // Update rate limit
  rateLimits.set(email, Date.now());
}

export async function verifySchoolCode(
  email: string,
  code: string
): Promise<boolean> {
  // Get the most recent non-expired code for this email
  const [stored] = await db.select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.email, email),
        eq(verificationCodes.verified, false),
        gt(verificationCodes.expiresAt, new Date())
      )
    )
    .orderBy(verificationCodes.createdAt)
    .limit(1);

  if (!stored) {
    return false;
  }

  if (stored.code === code) {
    // Mark as verified
    await db.update(verificationCodes)
      .set({ verified: true })
      .where(eq(verificationCodes.id, stored.id));

    rateLimits.delete(email);
    return true;
  }

  return false;
}
