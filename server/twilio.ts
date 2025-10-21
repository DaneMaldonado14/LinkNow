import twilio from 'twilio';
import { db } from './db';
import { verificationCodes } from '@shared/schema';
import { eq, and, gt } from 'drizzle-orm';

function getCredentials() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const apiKey = process.env.TWILIO_API_KEY;
  const apiKeySecret = process.env.TWILIO_API_KEY_SECRET;
  const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !apiKey || !apiKeySecret) {
    throw new Error('Twilio credentials missing. Please set TWILIO_ACCOUNT_SID, TWILIO_API_KEY, and TWILIO_API_KEY_SECRET in your secrets.');
  }

  if (!phoneNumber) {
    throw new Error('TWILIO_PHONE_NUMBER not set. Please add your Twilio phone number to secrets.');
  }

  return {
    accountSid,
    apiKey,
    apiKeySecret,
    phoneNumber
  };
}

export function getTwilioClient() {
  const { accountSid, apiKey, apiKeySecret } = getCredentials();
  return twilio(apiKey, apiKeySecret, {
    accountSid: accountSid
  });
}

export function getTwilioFromPhoneNumber() {
  const { phoneNumber } = getCredentials();
  return phoneNumber;
}

// Rate limiting: track last send time per phone number
const rateLimits = new Map<string, number>();
const RATE_LIMIT_MS = 60000; // 1 minute between sends

export async function sendVerificationCode(phoneNumber: string): Promise<boolean> {
  try {
    // Rate limiting check
    const lastSent = rateLimits.get(phoneNumber);
    if (lastSent && Date.now() - lastSent < RATE_LIMIT_MS) {
      throw new Error('Please wait before requesting another code');
    }

    const client = getTwilioClient();
    const fromNumber = getTwilioFromPhoneNumber();
    
    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    // Delete any existing codes for this phone number
    await db.delete(verificationCodes)
      .where(eq(verificationCodes.phoneNumber, phoneNumber));
    
    // Store code in database
    await db.insert(verificationCodes).values({
      phoneNumber,
      code,
      expiresAt,
      verified: false,
    });

    await client.messages.create({
      body: `Your LinkNow verification code is: ${code}. This code will expire in 10 minutes.`,
      from: fromNumber,
      to: phoneNumber
    });

    // Update rate limit
    rateLimits.set(phoneNumber, Date.now());
    
    return true;
  } catch (error) {
    console.error('Failed to send verification code:', error);
    throw error;
  }
}

export async function verifyCode(
  phoneNumber: string, 
  code: string, 
  userId?: string, 
  email?: string
): Promise<{ verified: boolean; phoneNumber?: string }> {
  // Get the most recent non-expired code for this phone number
  const [stored] = await db.select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.phoneNumber, phoneNumber),
        eq(verificationCodes.verified, false),
        gt(verificationCodes.expiresAt, new Date())
      )
    )
    .orderBy(verificationCodes.createdAt)
    .limit(1);
  
  if (!stored) {
    return { verified: false };
  }

  if (stored.code === code) {
    // Mark as verified and store userId and email
    await db.update(verificationCodes)
      .set({ 
        verified: true,
        userId: userId || null,
        email: email || null,
      })
      .where(eq(verificationCodes.id, stored.id));
    
    rateLimits.delete(phoneNumber);
    return { verified: true, phoneNumber: stored.phoneNumber };
  }

  return { verified: false };
}
