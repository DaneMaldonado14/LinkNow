import twilio from 'twilio';
import { db } from './db';
import { verificationCodes } from '@shared/schema';
import { eq, and, gt } from 'drizzle-orm';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=twilio',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings) {
    throw new Error('Twilio connection not found. Please configure the Twilio connection in your Replit project settings.');
  }

  if (!connectionSettings.settings.account_sid || !connectionSettings.settings.api_key || !connectionSettings.settings.api_key_secret) {
    throw new Error('Twilio credentials incomplete. Please ensure Account SID, API Key, and API Secret are configured in the Twilio connection settings.');
  }

  return {
    accountSid: connectionSettings.settings.account_sid,
    apiKey: connectionSettings.settings.api_key,
    apiKeySecret: connectionSettings.settings.api_key_secret,
    phoneNumber: connectionSettings.settings.phone_number
  };
}

export async function getTwilioClient() {
  const { accountSid, apiKey, apiKeySecret } = await getCredentials();
  return twilio(apiKey, apiKeySecret, {
    accountSid: accountSid
  });
}

export async function getTwilioFromPhoneNumber() {
  const { phoneNumber } = await getCredentials();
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

    const client = await getTwilioClient();
    const fromNumber = await getTwilioFromPhoneNumber();
    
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
