import twilio from 'twilio';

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

// Store verification codes by userId temporarily (in production, use Redis)
const verificationCodes = new Map<string, { 
  phoneNumber: string;
  code: string; 
  expiresAt: number;
  attempts: number;
}>();

// Rate limiting: track last send time per user
const rateLimits = new Map<string, number>();
const RATE_LIMIT_MS = 60000; // 1 minute between sends
const MAX_ATTEMPTS = 3;

export async function sendVerificationCode(userId: string, phoneNumber: string): Promise<boolean> {
  try {
    // Rate limiting check
    const lastSent = rateLimits.get(userId);
    if (lastSent && Date.now() - lastSent < RATE_LIMIT_MS) {
      throw new Error('Please wait before requesting another code');
    }

    const client = await getTwilioClient();
    const fromNumber = await getTwilioFromPhoneNumber();
    
    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store code with 10 minute expiration
    verificationCodes.set(userId, {
      phoneNumber,
      code,
      expiresAt: Date.now() + 10 * 60 * 1000,
      attempts: 0,
    });

    await client.messages.create({
      body: `Your LinkNow verification code is: ${code}`,
      from: fromNumber,
      to: phoneNumber
    });

    // Update rate limit
    rateLimits.set(userId, Date.now());
    
    return true;
  } catch (error) {
    console.error('Failed to send verification code:', error);
    throw error;
  }
}

export function verifyCode(userId: string, code: string): { verified: boolean; phoneNumber?: string } {
  const stored = verificationCodes.get(userId);
  
  if (!stored) {
    return { verified: false };
  }

  if (Date.now() > stored.expiresAt) {
    verificationCodes.delete(userId);
    return { verified: false };
  }

  // Increment attempts
  stored.attempts++;
  
  if (stored.attempts > MAX_ATTEMPTS) {
    verificationCodes.delete(userId);
    return { verified: false };
  }

  if (stored.code === code) {
    const phoneNumber = stored.phoneNumber;
    verificationCodes.delete(userId);
    rateLimits.delete(userId);
    return { verified: true, phoneNumber };
  }

  return { verified: false };
}
