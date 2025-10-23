import bcrypt from 'bcrypt';
import { db } from './db';
import { users, profiles } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { sendVerificationCode as sendTwilioCode, verifyCode as verifyTwilioCode } from './twilio';

const SALT_ROUNDS = 10;

/**
 * Phone-based authentication
 */
export async function sendPhoneLoginCode(phoneNumber: string): Promise<boolean> {
  // Send SMS code using existing Twilio function
  return await sendTwilioCode(phoneNumber);
}

export async function verifyPhoneLogin(phoneNumber: string, code: string): Promise<{ userId: string; isNewUser: boolean } | null> {
  // Verify the code
  const result = await verifyTwilioCode(phoneNumber, code);
  
  if (!result.verified) {
    return null;
  }
  
  // Check if user exists with this phone number
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.phoneNumber, phoneNumber))
    .limit(1);
  
  if (existingUser) {
    // Update last login time
    await db
      .update(users)
      .set({ 
        lastLoginAt: new Date(),
        phoneVerified: true 
      })
      .where(eq(users.id, existingUser.id));
    
    return { userId: existingUser.id, isNewUser: false };
  } else {
    // Create new user
    const [newUser] = await db
      .insert(users)
      .values({
        phoneNumber,
        phoneVerified: true,
        lastLoginAt: new Date(),
      })
      .returning();
    
    return { userId: newUser.id, isNewUser: true };
  }
}

/**
 * Username/Password authentication
 */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

export async function authenticateWithPassword(username: string, password: string): Promise<{ userId: string; phoneNumber: string | null } | null> {
  // Find profile by username
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.username, username))
    .limit(1);
  
  if (!profile) {
    return null;
  }
  
  // Get user and verify password
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, profile.userId))
    .limit(1);
  
  if (!user || !user.passwordHash) {
    return null;
  }
  
  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return null;
  }
  
  return { 
    userId: user.id, 
    phoneNumber: user.phoneNumber 
  };
}

export async function setUserPassword(userId: string, password: string): Promise<void> {
  const hash = await hashPassword(password);
  await db
    .update(users)
    .set({ passwordHash: hash })
    .where(eq(users.id, userId));
}
