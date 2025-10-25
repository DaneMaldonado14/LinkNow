import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupPasswordAuth, isAuthenticated } from "./passwordAuth";
import { insertProfileSchema, insertLocationSchema, insertConnectionSchema, insertMessageSchema, insertMessageRequestSchema, insertEventSchema, insertReportSchema, insertFeedbackSchema, insertUserActionSchema, insertAuditLogSchema } from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { sendVerificationCode, verifyCode } from "./twilio";
import { sendSupportEmail, sendSchoolVerificationEmail } from "./email";
import { storeSchoolVerificationCode, verifySchoolCode } from "./schoolVerification";
import bcrypt from "bcrypt";
import { authenticator } from "otplib";
import QRCode from "qrcode";

// WebSocket connection tracking
const userSockets = new Map<string, WebSocket>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Password Auth
  await setupPasswordAuth(app);

  // Phone verification routes - called by authenticated users during onboarding
  app.post('/api/verification/send', isAuthenticated, async (req: any, res) => {
    try {
      const { phoneNumber } = req.body;
      
      if (!phoneNumber) {
        return res.status(400).json({ message: "Phone number is required" });
      }
      
      // Basic phone number validation (E.164 format)
      const phoneRegex = /^\+[1-9]\d{1,14}$/;
      if (!phoneRegex.test(phoneNumber)) {
        return res.status(400).json({ message: "Invalid phone number format. Please use E.164 format (e.g., +1234567890)" });
      }
      
      // Check if phone number already exists in the system
      const isAvailable = await storage.checkPhoneNumberAvailability(phoneNumber);
      if (!isAvailable) {
        return res.status(400).json({ message: "This phone number is already registered" });
      }
      
      await sendVerificationCode(phoneNumber);
      res.json({ success: true, message: "Verification code sent" });
    } catch (error: any) {
      console.error("Error sending verification code:", error);
      if (error.message && error.message.includes('wait')) {
        return res.status(429).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to send verification code" });
    }
  });

  app.post('/api/verification/verify', isAuthenticated, async (req: any, res) => {
    try {
      const { phoneNumber, code, email } = req.body;
      const userId = req.session.userId;
      
      if (!phoneNumber || !code) {
        return res.status(400).json({ message: "Phone number and code are required" });
      }
      
      // Verify with userId
      const result = await verifyCode(phoneNumber, code, userId, email || undefined);
      
      if (result.verified) {
        // Verification stored server-side
        res.json({ success: true, verified: true });
      } else {
        res.status(400).json({ success: false, verified: false, message: "Invalid or expired code" });
      }
    } catch (error) {
      console.error("Error verifying code:", error);
      res.status(500).json({ message: "Failed to verify code" });
    }
  });

  // Profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const profile = await storage.getProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.get('/api/profile/check-username/:username', isAuthenticated, async (req: any, res) => {
    try {
      const { username } = req.params;
      const isAvailable = await storage.checkUsernameAvailability(username);
      res.json({ available: isAvailable });
    } catch (error) {
      console.error("Error checking username availability:", error);
      res.status(500).json({ message: "Failed to check username availability" });
    }
  });

  // Initial profile creation after signup - requires incomplete session, upgrades to full session
  app.post('/api/profile/complete-signup', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Security: Verify this is an incomplete session from signup
      if (!req.session.isIncomplete) {
        return res.status(403).json({ message: "This endpoint is only for completing signup" });
      }
      
      // Check if user already has a profile (prevent duplicate)
      const existingProfile = await storage.getProfile(userId);
      if (existingProfile) {
        return res.status(400).json({ message: "Profile already exists. Please log in instead." });
      }
      
      // Get phone number from session (stored during signup)
      const phoneNumber = req.session.phoneNumber || req.body.phoneNumber;
      
      // Check if phone number is already used by another account
      if (phoneNumber) {
        const isPhoneAvailable = await storage.checkPhoneNumberAvailability(phoneNumber, userId);
        if (!isPhoneAvailable) {
          return res.status(400).json({ message: "This phone number is already registered to another account" });
        }
      }
      
      // Create profile with unverified phone (verification disabled for now)
      const profile = await storage.createProfile({
        ...req.body,
        userId,
        phoneNumber,
        phoneVerified: false,
        email: req.body.email || null,
      });
      
      // Upgrade session to COMPLETE - remove all incomplete flags
      delete req.session.isIncomplete;
      delete req.session.pageSessionId;
      delete req.session.incompleteCreatedAt;
      delete req.session.phoneNumber;
      
      req.session.save((err: any) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Profile created but failed to upgrade session" });
        }
        
        res.json({ 
          success: true, 
          profile,
          message: "Profile created and session upgraded"
        });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      console.error("Error completing signup:", error);
      res.status(500).json({ message: "Failed to complete signup" });
    }
  });

  // Update existing profile (requires authentication)
  app.post('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Get server-verified phone and email (ignores client-supplied values)
      const verified = await storage.getVerifiedPhoneAndEmail(userId);
      
      // Prepare phone number for uniqueness check
      const phoneNumber = verified?.phoneNumber || req.body.phoneNumber || '';
      
      // Check if phone number is already used by another account
      if (phoneNumber) {
        const isPhoneAvailable = await storage.checkPhoneNumberAvailability(phoneNumber, userId);
        if (!isPhoneAvailable) {
          return res.status(400).json({ message: "This phone number is already registered to another account" });
        }
      }
      
      // Check if school email is already used by another account
      if (req.body.schoolEmail) {
        const isEmailAvailable = await storage.checkSchoolEmailAvailability(req.body.schoolEmail, userId);
        if (!isEmailAvailable) {
          return res.status(400).json({ message: "This student email is already verified on another account" });
        }
      }
      
      // Allow profile creation even without phone verification (temporary for A2P 10DLC registration)
      // If verified, use server-verified data. Otherwise, use client data but mark as unverified.
      const profileData = insertProfileSchema.parse({
        ...req.body,
        userId,
        phoneNumber,
        phoneVerified: verified ? true : false,
        email: verified?.email || req.body.email || null,
      });
      
      const profile = await storage.createProfile(profileData);
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  // Upload endpoint for profile photos
  app.post('/api/upload/photo', isAuthenticated, async (req: any, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      
      // Use the built-in normalizeObjectEntityPath to get the correct serving path
      const servingPath = objectStorageService.normalizeObjectEntityPath(uploadURL);
      
      res.json({ url: uploadURL, path: servingPath });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  app.patch('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Check phone number uniqueness if being updated
      if (req.body.phoneNumber) {
        const isPhoneAvailable = await storage.checkPhoneNumberAvailability(req.body.phoneNumber, userId);
        if (!isPhoneAvailable) {
          return res.status(400).json({ message: "This phone number is already registered to another account" });
        }
      }
      
      // Check student email uniqueness if being updated
      if (req.body.schoolEmail) {
        const isEmailAvailable = await storage.checkSchoolEmailAvailability(req.body.schoolEmail, userId);
        if (!isEmailAvailable) {
          return res.status(400).json({ message: "This student email is already verified on another account" });
        }
      }
      
      const profile = await storage.updateProfile({
        userId,
        ...req.body,
      });
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.patch('/api/profile/tutorial-completed', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      const profile = await storage.updateProfile({
        userId,
        tutorialCompleted: true,
      });
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error marking tutorial as completed:", error);
      res.status(500).json({ message: "Failed to mark tutorial as completed" });
    }
  });

  app.patch('/api/profile/dismiss-promo', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      const profile = await storage.updateProfile({
        userId,
        premiumPromoDismissed: true,
      });
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error dismissing premium promo:", error);
      res.status(500).json({ message: "Failed to dismiss premium promo" });
    }
  });

  app.patch('/api/profile/premium-features', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { boostProfile, showPremiumBadge } = req.body;
      
      // Get current tier from localStorage (sent from frontend)
      const tier = req.body.tier || 'basic';
      
      // Check if user has premium access (standard or pro tier)
      if (tier === 'basic' && (boostProfile || showPremiumBadge)) {
        return res.status(403).json({ 
          message: "Premium subscription required",
          requiresUpgrade: true 
        });
      }
      
      const updateData: any = { userId };
      if (typeof boostProfile === 'boolean') updateData.boostProfile = boostProfile;
      if (typeof showPremiumBadge === 'boolean') updateData.showPremiumBadge = showPremiumBadge;
      
      const profile = await storage.updateProfile(updateData);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating premium features:", error);
      res.status(500).json({ message: "Failed to update premium features" });
    }
  });

  app.get('/api/profile/username-available', isAuthenticated, async (req: any, res) => {
    try {
      const { username } = req.query;
      const userId = req.session.userId;
      
      if (!username || typeof username !== 'string') {
        return res.status(400).json({ message: "Username is required" });
      }

      // Validate username format
      if (username.length < 3 || username.length > 30 || !/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.json({ available: false });
      }

      // Check if username is already taken by someone else
      const isAvailable = await storage.checkUsernameAvailability(username, userId);
      res.json({ available: isAvailable });
    } catch (error) {
      console.error("Error checking username availability:", error);
      res.status(500).json({ message: "Failed to check username availability" });
    }
  });

  app.patch('/api/profile/username', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { username } = req.body;
      
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }

      // Validate username format
      if (username.length < 3 || username.length > 30 || !/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.status(400).json({ message: "Invalid username format. Must be 3-30 characters and contain only letters, numbers, and underscores." });
      }

      const currentProfile = await storage.getProfile(userId);
      if (!currentProfile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      // Check if username is already taken
      const isAvailable = await storage.checkUsernameAvailability(username, userId);
      if (!isAvailable) {
        return res.status(400).json({ message: "Username is already taken" });
      }

      // Check 14-day cooldown
      if (currentProfile.lastUsernameChange) {
        const lastChange = new Date(currentProfile.lastUsernameChange);
        const now = new Date();
        const daysSinceChange = (now.getTime() - lastChange.getTime()) / (1000 * 60 * 60 * 24);
        
        if (daysSinceChange < 14) {
          const daysRemaining = Math.ceil(14 - daysSinceChange);
          return res.status(400).json({ 
            message: `You can only change your username once every 14 days. Please wait ${daysRemaining} more day${daysRemaining !== 1 ? 's' : ''}.` 
          });
        }
      }

      // Update username and set last change timestamp
      const profile = await storage.updateProfile({
        userId,
        username,
        lastUsernameChange: new Date(),
      });
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating username:", error);
      res.status(500).json({ message: "Failed to update username" });
    }
  });

  // Personal Details Management - Check phone number availability
  app.post('/api/profile/check-phone', isAuthenticated, async (req: any, res) => {
    try {
      const { phoneNumber } = req.body;
      const userId = req.session.userId;
      
      if (!phoneNumber) {
        return res.status(400).json({ message: "Phone number is required" });
      }
      
      // Check if phone is available (excluding current user)
      const currentProfile = await storage.getProfile(userId);
      const isAvailable = phoneNumber === currentProfile?.phoneNumber || 
                         await storage.checkPhoneNumberAvailability(phoneNumber);
      
      res.json({ available: isAvailable });
    } catch (error) {
      console.error("Error checking phone availability:", error);
      res.status(500).json({ message: "Failed to check phone availability" });
    }
  });

  // Personal Details Management - Check email availability
  app.post('/api/profile/check-email', isAuthenticated, async (req: any, res) => {
    try {
      const { email } = req.body;
      const userId = req.session.userId;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      // Get current user's email
      const currentUser = await storage.getUser(userId);
      const isAvailable = email === currentUser?.email || 
                         !(await storage.getUserByEmail(email));
      
      res.json({ available: isAvailable });
    } catch (error) {
      console.error("Error checking email availability:", error);
      res.status(500).json({ message: "Failed to check email availability" });
    }
  });

  // Personal Details Management - Update phone number with password verification
  app.patch('/api/profile/phone', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { phoneNumber, password } = req.body;
      
      if (!phoneNumber || !password) {
        return res.status(400).json({ message: "Phone number and password are required" });
      }
      
      // Verify password
      const user = await storage.getUser(userId);
      if (!user || !user.password) {
        return res.status(400).json({ message: "Invalid account state" });
      }
      
      const passwordValid = await bcrypt.compare(password, user.password);
      if (!passwordValid) {
        return res.status(401).json({ message: "Incorrect password" });
      }
      
      // Check if phone is already taken
      const isAvailable = await storage.checkPhoneNumberAvailability(phoneNumber);
      if (!isAvailable) {
        return res.status(400).json({ message: "This phone number is already registered to another account" });
      }
      
      // Update phone number
      const profile = await storage.updateProfile({
        userId,
        phoneNumber,
        phoneVerified: false, // Reset verification status
      });
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json({ success: true, profile });
    } catch (error) {
      console.error("Error updating phone:", error);
      res.status(500).json({ message: "Failed to update phone number" });
    }
  });

  // Personal Details Management - Update email with password verification
  app.patch('/api/profile/email', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }
      
      // Verify password
      const user = await storage.getUser(userId);
      if (!user || !user.password) {
        return res.status(400).json({ message: "Invalid account state" });
      }
      
      const passwordValid = await bcrypt.compare(password, user.password);
      if (!passwordValid) {
        return res.status(401).json({ message: "Incorrect password" });
      }
      
      // Check if email is already taken
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        return res.status(400).json({ message: "This email is already registered to another account" });
      }
      
      // Update email
      const updatedUser = await storage.updateUser({
        id: userId,
        email,
      });
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ success: true, user: { ...updatedUser, password: undefined } });
    } catch (error) {
      console.error("Error updating email:", error);
      res.status(500).json({ message: "Failed to update email" });
    }
  });

  // Update birthday endpoint
  app.patch('/api/profile/birthday', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { dateOfBirth } = req.body;
      
      if (!dateOfBirth) {
        return res.status(400).json({ message: "Date of birth is required" });
      }

      // Validate date format
      const birthDate = new Date(dateOfBirth);
      if (isNaN(birthDate.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }
      
      // Check if date is in the future
      const today = new Date();
      if (birthDate > today) {
        return res.status(400).json({ message: "Birthday cannot be in the future" });
      }
      
      // Validate age (must be 18+)
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      let actualAge = age;
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        actualAge = age - 1;
      }
      
      if (actualAge < 18) {
        return res.status(400).json({ message: "You must be at least 18 years old" });
      }

      const profile = await storage.getProfileByUserId(userId);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      // Update birthday in profile
      await storage.updateProfile(profile.id, { dateOfBirth });
      
      res.json({ message: "Birthday updated successfully" });
    } catch (error: any) {
      console.error("Error updating birthday:", error);
      res.status(500).json({ message: error.message || "Failed to update birthday" });
    }
  });

  // Delete account endpoint
  app.delete('/api/profile/delete', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { password } = req.body;
      
      if (!password) {
        return res.status(400).json({ message: "Password is required" });
      }

      const user = await storage.getUser(userId);
      if (!user || !user.password) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify password
      const passwordValid = await bcrypt.compare(password, user.password);
      if (!passwordValid) {
        return res.status(401).json({ message: "Incorrect password" });
      }

      // Delete user (this will cascade and delete profile, connections, messages, etc.)
      await storage.deleteUser(userId);
      
      // Destroy session
      req.session.destroy((err: any) => {
        if (err) {
          console.error("Error destroying session:", err);
        }
      });
      
      res.json({ message: "Account deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting account:", error);
      res.status(500).json({ message: error.message || "Failed to delete account" });
    }
  });

  // Password & Security - Change password
  app.patch('/api/auth/change-password', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { currentPassword, newPassword, confirmPassword } = req.body;
      
      if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({ message: "All password fields are required" });
      }
      
      if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: "New passwords do not match" });
      }
      
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters long" });
      }
      
      // Get user and verify current password
      const user = await storage.getUser(userId);
      if (!user || !user.password) {
        return res.status(400).json({ message: "Invalid account state" });
      }
      
      const passwordValid = await bcrypt.compare(currentPassword, user.password);
      if (!passwordValid) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      
      // Hash new password and update
      const newPasswordHash = await bcrypt.hash(newPassword, 10);
      await storage.updateUser({
        id: userId,
        password: newPasswordHash,
      });
      
      res.json({ success: true, message: "Password changed successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  // Two-Factor Authentication - Generate secret and QR code
  app.post('/api/auth/2fa/setup', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Generate secret
      const secret = authenticator.generateSecret();
      
      // Get user email for QR code label
      const user = await storage.getUser(userId);
      const profile = await storage.getProfile(userId);
      
      const email = user?.email || profile?.username || 'LinkNow User';
      const otpauth = authenticator.keyuri(email, 'LinkNow', secret);
      
      // Generate QR code
      const qrCode = await QRCode.toDataURL(otpauth);
      
      res.json({ secret, qrCode });
    } catch (error) {
      console.error("Error setting up 2FA:", error);
      res.status(500).json({ message: "Failed to setup 2FA" });
    }
  });

  // Two-Factor Authentication - Enable 2FA with verification
  app.post('/api/auth/2fa/enable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { secret, token, method } = req.body; // method: "app" or "sms"
      
      if (!secret || !token || !method) {
        return res.status(400).json({ message: "Secret, token, and method are required" });
      }
      
      if (method !== 'app' && method !== 'sms') {
        return res.status(400).json({ message: "Invalid 2FA method" });
      }
      
      // Verify token
      const isValid = authenticator.verify({ token, secret });
      if (!isValid) {
        return res.status(400).json({ message: "Invalid verification code" });
      }
      
      // Enable 2FA
      await storage.updateUser({
        id: userId,
        twoFactorEnabled: true,
        twoFactorSecret: secret,
        twoFactorMethod: method,
      });
      
      res.json({ success: true, message: "Two-factor authentication enabled" });
    } catch (error) {
      console.error("Error enabling 2FA:", error);
      res.status(500).json({ message: "Failed to enable 2FA" });
    }
  });

  // Two-Factor Authentication - Disable 2FA
  app.post('/api/auth/2fa/disable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { password } = req.body;
      
      if (!password) {
        return res.status(400).json({ message: "Password is required" });
      }
      
      // Verify password
      const user = await storage.getUser(userId);
      if (!user || !user.password) {
        return res.status(400).json({ message: "Invalid account state" });
      }
      
      const passwordValid = await bcrypt.compare(password, user.password);
      if (!passwordValid) {
        return res.status(401).json({ message: "Incorrect password" });
      }
      
      // Disable 2FA
      await storage.updateUser({
        id: userId,
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorMethod: null,
      });
      
      res.json({ success: true, message: "Two-factor authentication disabled" });
    } catch (error) {
      console.error("Error disabling 2FA:", error);
      res.status(500).json({ message: "Failed to disable 2FA" });
    }
  });

  // Two-Factor Authentication - Get status
  app.get('/api/auth/2fa/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const user = await storage.getUser(userId);
      
      res.json({
        enabled: user?.twoFactorEnabled || false,
        method: user?.twoFactorMethod || null,
      });
    } catch (error) {
      console.error("Error getting 2FA status:", error);
      res.status(500).json({ message: "Failed to get 2FA status" });
    }
  });

  app.delete('/api/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Delete user and all associated data (cascade)
      await storage.deleteUser(userId);
      
      // Destroy session after account deletion
      req.session.destroy((err: any) => {
        if (err) {
          console.error("Error destroying session after account deletion:", err);
          return res.status(500).json({ message: "Account deleted but failed to logout" });
        }
        res.json({ message: "Account deleted successfully" });
      });
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({ message: "Failed to delete account" });
    }
  });

  app.get('/api/profile/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const currentUserId = req.session.userId;
      
      // Check if users are mutually blocked
      const isBlocked = await storage.isUserBlocked(currentUserId, userId);
      if (isBlocked) {
        return res.status(403).json({ message: "Profile not accessible" });
      }
      
      const userWithProfile = await storage.getUserWithProfile(userId);
      if (!userWithProfile) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get distance if current user has location
      const currentUserLocation = await storage.getLastLocation(currentUserId);
      const targetUserLocation = await storage.getLastLocation(userId);
      
      if (currentUserLocation && targetUserLocation) {
        const earthRadiusFeet = 20902230;
        const dLat = ((targetUserLocation.latitude - currentUserLocation.latitude) * Math.PI) / 180;
        const dLon = ((targetUserLocation.longitude - currentUserLocation.longitude) * Math.PI) / 180;
        const lat1 = (currentUserLocation.latitude * Math.PI) / 180;
        const lat2 = (targetUserLocation.latitude * Math.PI) / 180;

        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = earthRadiusFeet * c;

        userWithProfile.distance = Math.round(distance);
      }

      // Get mutual connections count
      const mutualCount = await storage.getMutualConnectionsCount(currentUserId, userId);
      userWithProfile.mutualConnections = mutualCount;

      res.json(userWithProfile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  // Object Storage routes
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  app.put("/api/profile/photo", isAuthenticated, async (req: any, res) => {
    if (!req.body.photoURL) {
      return res.status(400).json({ error: "photoURL is required" });
    }

    const userId = req.session.userId;

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.photoURL,
        {
          owner: userId,
          visibility: "public",
        },
      );

      const profile = await storage.updateProfile({
        userId,
        photo: objectPath,
      });

      res.status(200).json({
        objectPath: objectPath,
        profile,
      });
    } catch (error) {
      console.error("Error setting profile photo:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/profile/photos", isAuthenticated, async (req: any, res) => {
    if (!req.body.photoURL) {
      return res.status(400).json({ error: "photoURL is required" });
    }

    const userId = req.session.userId;

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.photoURL,
        {
          owner: userId,
          visibility: "public",
        },
      );

      const profile = await storage.getProfile(userId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      const currentPhotos = profile.photos || [];
      if (currentPhotos.length >= 6) {
        return res.status(400).json({ error: "Maximum 6 photos allowed" });
      }

      const updatedProfile = await storage.updateProfile({
        userId,
        photos: [...currentPhotos, objectPath],
      });

      res.status(200).json({
        objectPath: objectPath,
        profile: updatedProfile,
      });
    } catch (error) {
      console.error("Error adding profile photo:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/profile/photos/:photoPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.session.userId;
    const photoPath = `/${req.params.photoPath}`;

    try {
      const profile = await storage.getProfile(userId);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }

      const currentPhotos = profile.photos || [];
      const updatedPhotos = currentPhotos.filter(p => p !== photoPath);

      if (updatedPhotos.length === currentPhotos.length) {
        return res.status(404).json({ error: "Photo not found" });
      }

      const updatedProfile = await storage.updateProfile({
        userId,
        photos: updatedPhotos,
      });

      res.status(200).json({
        profile: updatedProfile,
      });
    } catch (error) {
      console.error("Error deleting profile photo:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Location routes
  app.post('/api/location', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // Check if user has location enabled
      const profile = await storage.getProfile(userId);
      if (!profile || !profile.locationEnabled) {
        return res.status(403).json({ message: "Location tracking is disabled" });
      }
      
      const locationData = insertLocationSchema.parse({
        ...req.body,
        userId,
      });
      
      const location = await storage.updateLocation(locationData);
      res.json(location);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid location data", errors: error.errors });
      }
      console.error("Error updating location:", error);
      res.status(500).json({ message: "Failed to update location" });
    }
  });

  app.get('/api/nearby', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const maxDistance = parseInt(req.query.maxDistance as string) || 500; // default 500ft
      
      const currentLocation = await storage.getLastLocation(userId);
      if (!currentLocation) {
        return res.json([]);
      }
      
      const nearbyUsers = await storage.getNearbyUsers(
        currentLocation.latitude,
        currentLocation.longitude,
        maxDistance
      );
      
      // Filter out current user and users without profiles or location disabled
      let filteredUsers = nearbyUsers.filter(u => 
        u.id !== userId && 
        u.profile && 
        u.profile.locationEnabled
      );
      
      // Filter out mutually blocked users
      const blockedCheckPromises = filteredUsers.map(u => storage.isUserBlocked(userId, u.id));
      const blockedStatuses = await Promise.all(blockedCheckPromises);
      filteredUsers = filteredUsers.filter((_, index) => !blockedStatuses[index]);
      
      // Get current user's profile to compare interests
      const currentUserProfile = await storage.getProfile(userId);
      const currentUserInterests = currentUserProfile?.interests || [];
      
      // Calculate matching interests and get mutual connections for each user
      for (const user of filteredUsers) {
        const mutualCount = await storage.getMutualConnectionsCount(userId, user.id);
        user.mutualConnections = mutualCount;
        
        // Calculate matching interests
        const userInterests = user.profile?.interests || [];
        const matchingInterests = currentUserInterests.filter(interest => 
          userInterests.includes(interest)
        );
        (user as any).matchingInterestsCount = matchingInterests.length;
      }
      
      // Sort by matching interests (descending), then by distance (ascending)
      const sortedUsers = filteredUsers.sort((a, b) => {
        const interestDiff = ((b as any).matchingInterestsCount || 0) - ((a as any).matchingInterestsCount || 0);
        if (interestDiff !== 0) {
          return interestDiff;
        }
        return (a.distance || 0) - (b.distance || 0);
      });
      
      res.json(sortedUsers);
    } catch (error) {
      console.error("Error fetching nearby users:", error);
      res.status(500).json({ message: "Failed to fetch nearby users" });
    }
  });

  app.get('/api/users/search', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const searchQuery = req.query.q as string;
      
      if (!searchQuery || searchQuery.trim().length === 0) {
        return res.json([]);
      }
      
      const currentLocation = await storage.getLastLocation(userId);
      if (!currentLocation) {
        return res.json([]);
      }
      
      const searchResults = await storage.searchUsers(
        userId,
        searchQuery,
        currentLocation.latitude,
        currentLocation.longitude
      );
      
      // Filter out users with location disabled
      let filteredResults = searchResults.filter(u => 
        u.profile && 
        u.profile.locationEnabled
      );
      
      // Filter out mutually blocked users
      const blockedCheckPromises = filteredResults.map(u => storage.isUserBlocked(userId, u.id));
      const blockedStatuses = await Promise.all(blockedCheckPromises);
      filteredResults = filteredResults.filter((_, index) => !blockedStatuses[index]);
      
      // Get mutual connections for each user
      for (const user of filteredResults) {
        const mutualCount = await storage.getMutualConnectionsCount(userId, user.id);
        user.mutualConnections = mutualCount;
      }
      
      res.json(filteredResults);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  // Connection routes
  app.post('/api/connections', isAuthenticated, async (req: any, res) => {
    try {
      const requesterId = req.session.userId;
      const { receiverId } = req.body;
      
      if (!receiverId) {
        return res.status(400).json({ message: "receiverId is required" });
      }

      // Check if connection already exists
      const existingConnection = await storage.getConnectionsBetweenUsers(requesterId, receiverId);
      if (existingConnection) {
        return res.status(400).json({ message: "Connection already exists" });
      }
      
      const connectionData = insertConnectionSchema.parse({
        requesterId,
        receiverId,
        status: 'pending',
      });
      
      const connection = await storage.createConnection(connectionData);
      res.json(connection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid connection data", errors: error.errors });
      }
      console.error("Error creating connection:", error);
      res.status(500).json({ message: "Failed to create connection" });
    }
  });

  app.patch('/api/connections/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.session.userId;
      
      if (!['accepted', 'declined', 'blocked'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      // Get the connection first to verify authorization
      const existingConnection = await storage.getConnectionById(parseInt(id));
      
      if (!existingConnection) {
        return res.status(404).json({ message: "Connection not found" });
      }
      
      // Verify that the authenticated user is the receiver of this connection request
      // (only the receiver should be able to accept/decline)
      if (existingConnection.receiverId !== userId) {
        return res.status(403).json({ message: "Unauthorized: You can only respond to connection requests sent to you" });
      }
      
      const connection = await storage.updateConnectionStatus(parseInt(id), status);
      
      if (!connection) {
        return res.status(404).json({ message: "Connection not found" });
      }
      
      // If connection is accepted, increment both the requester's and receiver's engagement scores by 10
      if (status === 'accepted') {
        // Increment requester's engagement score (person who sent the request)
        const requesterProfile = await storage.getProfile(connection.requesterId);
        if (requesterProfile) {
          await storage.updateProfile({
            userId: connection.requesterId,
            engagementScore: (requesterProfile.engagementScore || 0) + 10
          });
        }
        
        // Increment receiver's engagement score (person who accepted the request)
        const receiverProfile = await storage.getProfile(connection.receiverId);
        if (receiverProfile) {
          await storage.updateProfile({
            userId: connection.receiverId,
            engagementScore: (receiverProfile.engagementScore || 0) + 10
          });
        }
      }
      
      res.json(connection);
    } catch (error) {
      console.error("Error updating connection:", error);
      res.status(500).json({ message: "Failed to update connection" });
    }
  });

  app.get('/api/connections', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const connections = await storage.getAcceptedConnections(userId);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching connections:", error);
      res.status(500).json({ message: "Failed to fetch connections" });
    }
  });

  app.get('/api/connections/pending-received', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const connections = await storage.getPendingReceivedConnections(userId);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching pending connections:", error);
      res.status(500).json({ message: "Failed to fetch pending connections" });
    }
  });

  app.get('/api/connections/pending-sent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const connections = await storage.getPendingSentConnections(userId);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching sent connections:", error);
      res.status(500).json({ message: "Failed to fetch sent connections" });
    }
  });

  app.get('/api/connections/check/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      
      const connection = await storage.getConnectionsBetweenUsers(userId, otherUserId);
      
      if (!connection) {
        return res.json({ hasConnection: false, status: null });
      }
      
      res.json({ 
        hasConnection: true, 
        status: connection.status,
        isRequester: connection.requesterId === userId
      });
    } catch (error) {
      console.error("Error checking connection:", error);
      res.status(500).json({ message: "Failed to check connection" });
    }
  });

  app.delete('/api/connections/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      
      // Check if connection exists
      const connection = await storage.getConnectionsBetweenUsers(userId, otherUserId);
      if (!connection) {
        return res.status(404).json({ message: "Connection not found" });
      }
      
      await storage.deleteConnection(userId, otherUserId);
      res.json({ message: "Connection removed successfully" });
    } catch (error) {
      console.error("Error deleting connection:", error);
      res.status(500).json({ message: "Failed to delete connection" });
    }
  });

  // Message routes
  app.get('/api/messages/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const messages = await storage.getMessagesBetweenUsers(userId, otherUserId, limit);
      
      // Mark messages as read
      await storage.markMessagesAsRead(otherUserId, userId);
      
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const senderId = req.session.userId;
      
      const messageData = insertMessageSchema.parse({
        ...req.body,
        senderId,
      });

      // Check if either user has blocked the other
      const senderBlockedReceiver = await storage.isUserBlocked(senderId, messageData.receiverId);
      const receiverBlockedSender = await storage.isUserBlocked(messageData.receiverId, senderId);
      
      if (senderBlockedReceiver || receiverBlockedSender) {
        return res.status(403).json({ message: "You or this user has blocked the other. Messages cannot be sent." });
      }
      
      // Check messaging privacy settings
      const receiverProfile = await storage.getProfile(messageData.receiverId);
      if (!receiverProfile) {
        return res.status(404).json({ message: "Recipient not found" });
      }
      
      const messagingPrivacy = receiverProfile.messagingPrivacy || "Anyone";
      
      if (messagingPrivacy === "Friends") {
        // Check if they are connected
        const connection = await storage.getConnectionsBetweenUsers(senderId, messageData.receiverId);
        console.log('[Messaging Privacy] Checking connection:', { 
          senderId, 
          receiverId: messageData.receiverId, 
          connection: connection ? { id: connection.id, status: connection.status, requesterId: connection.requesterId, receiverId: connection.receiverId } : null 
        });
        if (!connection || connection.status !== 'accepted') {
          // Check if a message request already exists
          const existingRequest = await storage.getMessageRequestBetweenUsers(senderId, messageData.receiverId);
          if (existingRequest) {
            return res.status(400).json({ message: "You already sent a message request to this user" });
          }
          
          // Create a message request instead
          const messageRequest = await storage.createMessageRequest({
            senderId,
            receiverId: messageData.receiverId,
            message: messageData.content,
          });
          
          return res.json({ 
            messageRequest, 
            isRequest: true,
            message: "Message request sent. User will receive it once they accept." 
          });
        }
      }
      
      const message = await storage.sendMessage(messageData);
      
      // Send message via WebSocket if receiver is online
      const receiverSocket = userSockets.get(message.receiverId);
      if (receiverSocket && receiverSocket.readyState === WebSocket.OPEN) {
        receiverSocket.send(JSON.stringify({
          type: 'new_message',
          message,
        }));
      }
      
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.get('/api/messages/unread/count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const count = await storage.getUnreadCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      res.status(500).json({ message: "Failed to fetch unread count" });
    }
  });

  // Conversation metadata routes
  app.post('/api/conversations/:otherUserId/pin', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      await storage.pinConversation(userId, otherUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error pinning conversation:", error);
      res.status(500).json({ message: "Failed to pin conversation" });
    }
  });

  app.post('/api/conversations/:otherUserId/unpin', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      await storage.unpinConversation(userId, otherUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unpinning conversation:", error);
      res.status(500).json({ message: "Failed to unpin conversation" });
    }
  });

  app.post('/api/conversations/:otherUserId/mute', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      await storage.muteConversation(userId, otherUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error muting conversation:", error);
      res.status(500).json({ message: "Failed to mute conversation" });
    }
  });

  app.post('/api/conversations/:otherUserId/unmute', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      await storage.unmuteConversation(userId, otherUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unmuting conversation:", error);
      res.status(500).json({ message: "Failed to unmute conversation" });
    }
  });

  app.delete('/api/conversations/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      await storage.deleteConversation(userId, otherUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ message: "Failed to delete conversation" });
    }
  });

  app.get('/api/conversations/deleted', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const deletedConversations = await storage.getDeletedConversations(userId);
      res.json(deletedConversations);
    } catch (error) {
      console.error("Error fetching deleted conversations:", error);
      res.status(500).json({ message: "Failed to fetch deleted conversations" });
    }
  });

  app.post('/api/conversations/:otherUserId/restore', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      await storage.restoreConversation(userId, otherUserId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error restoring conversation:", error);
      res.status(500).json({ message: "Failed to restore conversation" });
    }
  });

  app.get('/api/conversations/:otherUserId/metadata', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      const metadata = await storage.getConversationMetadata(userId, otherUserId);
      // Return default values if no metadata exists
      res.json(metadata || {
        isPinned: false,
        isMuted: false,
        sendReadReceipts: true,
        isDeleted: false,
      });
    } catch (error) {
      console.error("Error fetching conversation metadata:", error);
      res.status(500).json({ message: "Failed to fetch conversation metadata" });
    }
  });

  app.patch('/api/conversations/:otherUserId/read-receipts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { otherUserId } = req.params;
      const { sendReadReceipts } = req.body;
      
      await storage.updateConversationReadReceipts(userId, otherUserId, sendReadReceipts);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating read receipts:", error);
      res.status(500).json({ message: "Failed to update read receipts" });
    }
  });

  // Message request routes
  app.get('/api/message-requests/received', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const requests = await storage.getReceivedMessageRequests(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching received message requests:", error);
      res.status(500).json({ message: "Failed to fetch message requests" });
    }
  });

  app.get('/api/message-requests/sent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const requests = await storage.getSentMessageRequests(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching sent message requests:", error);
      res.status(500).json({ message: "Failed to fetch message requests" });
    }
  });

  app.post('/api/message-requests/:requestId/accept', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const requestId = parseInt(req.params.requestId);
      
      const request = await storage.acceptMessageRequest(requestId);
      if (!request) {
        return res.status(404).json({ message: "Message request not found" });
      }
      
      // Verify the user is the receiver
      if (request.receiverId !== userId) {
        return res.status(403).json({ message: "You can only accept requests sent to you" });
      }
      
      // Send the original message
      await storage.sendMessage({
        senderId: request.senderId,
        receiverId: request.receiverId,
        content: request.message,
      });
      
      res.json(request);
    } catch (error) {
      console.error("Error accepting message request:", error);
      res.status(500).json({ message: "Failed to accept message request" });
    }
  });

  app.post('/api/message-requests/:requestId/reject', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const requestId = parseInt(req.params.requestId);
      
      // Get the request first to verify ownership
      const requests = await storage.getReceivedMessageRequests(userId);
      const request = requests.find(r => r.id === requestId);
      
      if (!request) {
        return res.status(404).json({ message: "Message request not found" });
      }
      
      if (request.receiverId !== userId) {
        return res.status(403).json({ message: "You can only reject requests sent to you" });
      }
      
      await storage.rejectMessageRequest(requestId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error rejecting message request:", error);
      res.status(500).json({ message: "Failed to reject message request" });
    }
  });

  // Saved profiles routes
  app.get('/api/saved-profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const savedProfiles = await storage.getSavedProfiles(userId);
      res.json(savedProfiles);
    } catch (error) {
      console.error("Error fetching saved profiles:", error);
      res.status(500).json({ message: "Failed to fetch saved profiles" });
    }
  });

  app.post('/api/saved-profiles/:savedUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { savedUserId } = req.params;
      
      const savedProfile = await storage.saveProfile({
        userId,
        savedUserId,
      });
      res.json(savedProfile);
    } catch (error) {
      console.error("Error saving profile:", error);
      res.status(500).json({ message: "Failed to save profile" });
    }
  });

  app.delete('/api/saved-profiles/:savedUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { savedUserId } = req.params;
      
      await storage.unsaveProfile(userId, savedUserId);
      res.json({ message: "Profile unsaved successfully" });
    } catch (error) {
      console.error("Error unsaving profile:", error);
      res.status(500).json({ message: "Failed to unsave profile" });
    }
  });

  app.get('/api/saved-profiles/check/:savedUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { savedUserId } = req.params;
      
      const isSaved = await storage.isProfileSaved(userId, savedUserId);
      res.json({ isSaved });
    } catch (error) {
      console.error("Error checking if profile is saved:", error);
      res.status(500).json({ message: "Failed to check if profile is saved" });
    }
  });

  // Blocked users routes
  app.get('/api/blocked-users', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const blockedUsers = await storage.getBlockedUsers(userId);
      res.json(blockedUsers);
    } catch (error) {
      console.error("Error fetching blocked users:", error);
      res.status(500).json({ message: "Failed to fetch blocked users" });
    }
  });

  app.post('/api/blocked-users/:blockedUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { blockedUserId } = req.params;
      
      // First, unfriend the user if they're connected
      try {
        await storage.deleteConnection(userId, blockedUserId);
      } catch (error) {
        // It's okay if they weren't friends - continue with blocking
      }
      
      const blockedUser = await storage.blockUser({
        userId,
        blockedUserId,
      });
      res.json(blockedUser);
    } catch (error) {
      console.error("Error blocking user:", error);
      res.status(500).json({ message: "Failed to block user" });
    }
  });

  app.delete('/api/blocked-users/:blockedUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { blockedUserId } = req.params;
      
      await storage.unblockUser(userId, blockedUserId);
      res.json({ message: "User unblocked successfully" });
    } catch (error) {
      console.error("Error unblocking user:", error);
      res.status(500).json({ message: "Failed to unblock user" });
    }
  });

  app.get('/api/blocked-users/check/:blockedUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { blockedUserId } = req.params;
      
      const isBlocked = await storage.isUserBlocked(userId, blockedUserId);
      res.json({ isBlocked });
    } catch (error) {
      console.error("Error checking if user is blocked:", error);
      res.status(500).json({ message: "Failed to check if user is blocked" });
    }
  });

  // Reports routes
  app.post('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const reportData = insertReportSchema.parse({
        ...req.body,
        reporterId: userId,
      });
      
      const report = await storage.createReport(reportData);
      res.json(report);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid report data", errors: error.errors });
      }
      console.error("Error creating report:", error);
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  app.get('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const reports = await storage.getReportsByReporter(userId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  // Feedback routes
  app.post('/api/feedback', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const feedbackData = insertFeedbackSchema.parse({
        ...req.body,
        userId,
      });
      
      const feedbackItem = await storage.createFeedback(feedbackData);
      res.json(feedbackItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid feedback data", errors: error.errors });
      }
      console.error("Error creating feedback:", error);
      res.status(500).json({ message: "Failed to create feedback" });
    }
  });

  // Events routes
  app.post('/api/events', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const eventData = insertEventSchema.parse({
        ...req.body,
        creatorId: userId,
      });
      
      const event = await storage.createEvent(eventData);
      res.json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid event data", errors: error.errors });
      }
      console.error("Error creating event:", error);
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  app.get('/api/events/nearby', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const userLocation = await storage.getLastLocation(userId);
      
      if (!userLocation) {
        return res.json([]);
      }
      
      const maxDistance = req.query.maxDistance ? parseInt(req.query.maxDistance as string) : 5280; // 1 mile default
      const events = await storage.getNearbyEvents(
        userLocation.latitude,
        userLocation.longitude,
        maxDistance
      );
      
      // Filter out private events that the user is not invited to
      const filteredEvents = events.filter((event: any) => {
        // Show all public events
        if (!event.isPrivate) return true;
        // Show private events created by the user
        if (event.creatorId === userId) return true;
        // Show private events the user is invited to
        if (event.invitedFriends && event.invitedFriends.includes(userId)) return true;
        // Hide all other private events
        return false;
      });
      
      res.json(filteredEvents);
    } catch (error) {
      console.error("Error fetching nearby events:", error);
      res.status(500).json({ message: "Failed to fetch nearby events" });
    }
  });

  app.get('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const event = await storage.getEvent(parseInt(id));
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  app.patch('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      
      const event = await storage.getEvent(parseInt(id));
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      if (event.creatorId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this event" });
      }
      
      const updatedEvent = await storage.updateEvent(parseInt(id), req.body);
      res.json(updatedEvent);
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(500).json({ message: "Failed to update event" });
    }
  });

  app.delete('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      
      const event = await storage.getEvent(parseInt(id));
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      if (event.creatorId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this event" });
      }
      
      await storage.deleteEvent(parseInt(id));
      res.json({ message: "Event deleted successfully" });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // Event attendee routes
  app.post('/api/events/:id/attend', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      const { status } = req.body;
      
      const attendee = await storage.addEventAttendee({
        eventId: parseInt(id),
        userId,
        status: status || 'going',
      });
      
      res.json(attendee);
    } catch (error) {
      console.error("Error adding event attendee:", error);
      res.status(500).json({ message: "Failed to add event attendee" });
    }
  });

  app.delete('/api/events/:id/attend', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      
      await storage.removeEventAttendee(parseInt(id), userId);
      res.json({ message: "Removed from event successfully" });
    } catch (error) {
      console.error("Error removing event attendee:", error);
      res.status(500).json({ message: "Failed to remove event attendee" });
    }
  });

  app.get('/api/events/:id/attendees', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const attendees = await storage.getEventAttendees(parseInt(id));
      res.json(attendees);
    } catch (error) {
      console.error("Error fetching event attendees:", error);
      res.status(500).json({ message: "Failed to fetch event attendees" });
    }
  });

  app.get('/api/events/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { id } = req.params;
      
      const status = await storage.getUserEventStatus(parseInt(id), userId);
      res.json({ status: status?.status || null });
    } catch (error) {
      console.error("Error fetching event status:", error);
      res.status(500).json({ message: "Failed to fetch event status" });
    }
  });

  // School verification routes
  app.post('/api/school/verify/send', isAuthenticated, async (req: any, res) => {
    try {
      const { email } = req.body;
      const userId = req.session.userId;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Validate .edu email
      if (!email.endsWith('.edu')) {
        return res.status(400).json({ message: "Email must end with .edu" });
      }

      // Check 14-day cooldown (applies even if verification was removed)
      const profile = await storage.getProfile(userId);
      if (profile?.lastSchoolEmailChange) {
        const daysSinceChange = Math.floor((Date.now() - new Date(profile.lastSchoolEmailChange).getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysSinceChange < 14) {
          const daysRemaining = 14 - daysSinceChange;
          return res.status(400).json({ 
            message: `You can change your student email in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}` 
          });
        }
      }

      // Extract school name from email domain
      const domain = email.split('@')[1];
      const schoolName = domain.replace('.edu', '').split('.').pop();
      const formattedSchoolName = schoolName.charAt(0).toUpperCase() + schoolName.slice(1);

      // Generate 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();

      // Store verification code (expires in 10 minutes)
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await storeSchoolVerificationCode(email, code, expiresAt, req.session.userId);

      // Send verification email
      await sendSchoolVerificationEmail({
        email,
        code,
        schoolName: formattedSchoolName,
      });

      res.json({ 
        success: true, 
        message: "Verification code sent to your .edu email",
        schoolName: formattedSchoolName
      });
    } catch (error) {
      console.error("Error sending school verification:", error);
      res.status(500).json({ message: "Failed to send verification code" });
    }
  });

  app.post('/api/school/verify/confirm', isAuthenticated, async (req: any, res) => {
    try {
      const { email, code } = req.body;
      const userId = req.session.userId;

      if (!email || !code) {
        return res.status(400).json({ message: "Email and code are required" });
      }

      // Verify code
      const isValid = await verifySchoolCode(email, code);

      if (!isValid) {
        return res.status(400).json({ message: "Invalid or expired verification code" });
      }

      // Check if this school email is already used by another account
      const isEmailAvailable = await storage.checkSchoolEmailAvailability(email, userId);
      if (!isEmailAvailable) {
        return res.status(400).json({ message: "This student email is already verified on another account" });
      }

      // Extract school name from email domain
      const domain = email.split('@')[1];
      const schoolName = domain.replace('.edu', '').split('.').pop();
      const formattedSchoolName = schoolName.charAt(0).toUpperCase() + schoolName.slice(1);

      // Update profile with verified school info
      const profile = await storage.getProfile(userId);
      if (profile) {
        // Convert null values to undefined for updateProfile (TypeScript compatibility)
        const updateData: any = {
          ...profile,
          phoneNumber: profile.phoneNumber ?? undefined,
          phoneVerified: profile.phoneVerified ?? undefined,
          schoolEmail: email,
          isStudentVerified: true,
          schoolName: formattedSchoolName,
          lastSchoolEmailChange: new Date(),
        };
        await storage.updateProfile(updateData);
      }

      res.json({ 
        success: true, 
        message: "School email verified successfully",
        schoolName: formattedSchoolName
      });
    } catch (error) {
      console.error("Error verifying school code:", error);
      res.status(500).json({ message: "Failed to verify code" });
    }
  });

  // Delete school verification
  app.delete('/api/school/verify', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;

      const profile = await storage.getProfile(userId);
      if (profile) {
        const updateData: any = {
          ...profile,
          phoneNumber: profile.phoneNumber ?? undefined,
          phoneVerified: profile.phoneVerified ?? undefined,
          schoolEmail: undefined,
          isStudentVerified: false,
          schoolName: undefined,
        };
        await storage.updateProfile(updateData);
      }

      res.json({ success: true, message: "Student verification removed" });
    } catch (error) {
      console.error("Error removing school verification:", error);
      res.status(500).json({ message: "Failed to remove verification" });
    }
  });

  // Contact support route
  app.post('/api/support/contact', isAuthenticated, async (req: any, res) => {
    try {
      const { email, category, subject, message } = req.body;
      
      if (!email || !category || !subject || !message) {
        return res.status(400).json({ message: "All fields are required" });
      }

      await sendSupportEmail({
        userEmail: email,
        category,
        subject,
        message,
      });

      res.json({ success: true, message: "Support request sent successfully" });
    } catch (error) {
      console.error("Error sending support email:", error);
      res.status(500).json({ message: "Failed to send support request" });
    }
  });

  // Admin authorization middleware
  const isAdmin = async (req: any, res: any, next: any) => {
    try {
      const userId = req.session.userId;
      const role = await storage.getUserRole(userId);
      
      if (role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      next();
    } catch (error) {
      console.error("Error checking admin role:", error);
      res.status(500).json({ message: "Failed to verify admin access" });
    }
  };

  // Admin routes
  // Development only: Make current user admin
  if (process.env.NODE_ENV === 'development') {
    app.post('/api/admin/make-me-admin', isAuthenticated, async (req: any, res) => {
      try {
        const userId = req.session.userId;
        await storage.setUserRole(userId, 'admin');
        res.json({ success: true, message: "User is now admin" });
      } catch (error) {
        console.error("Error making user admin:", error);
        res.status(500).json({ message: "Failed to make user admin" });
      }
    });
  }

  app.get('/api/admin/check-role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const role = await storage.getUserRole(userId);
      res.json(role);
    } catch (error) {
      console.error("Error checking role:", error);
      res.status(500).json({ message: "Failed to check role" });
    }
  });

  app.get('/api/admin/reports', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const reports = await storage.getAllReports();
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const users = await storage.getAllUsersWithProfiles();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/analytics', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.post('/api/admin/reports/:id/status', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const reportId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      await storage.updateReportStatus(reportId, status);
      res.json({ success: true, message: "Report status updated" });
    } catch (error) {
      console.error("Error updating report status:", error);
      res.status(500).json({ message: "Failed to update report status" });
    }
  });

  app.get('/api/admin/feedback', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const feedbackList = await storage.getAllFeedback();
      res.json(feedbackList);
    } catch (error) {
      console.error("Error fetching feedback:", error);
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  app.post('/api/admin/feedback/:id/status', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const feedbackId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      await storage.updateFeedbackStatus(feedbackId, status);
      res.json({ success: true, message: "Feedback status updated" });
    } catch (error) {
      console.error("Error updating feedback status:", error);
      res.status(500).json({ message: "Failed to update feedback status" });
    }
  });

  app.get('/api/admin/school-accounts', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const schoolAccounts = await storage.getSchoolAccounts();
      res.json(schoolAccounts);
    } catch (error) {
      console.error("Error fetching school accounts:", error);
      res.status(500).json({ message: "Failed to fetch school accounts" });
    }
  });

  app.get('/api/admin/premium-users', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const premiumUsers = await storage.getAllPremiumUsers();
      res.json(premiumUsers);
    } catch (error) {
      console.error("Error fetching premium users:", error);
      res.status(500).json({ message: "Failed to fetch premium users" });
    }
  });

  app.get('/api/admin/revenue-stats', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getRevenueStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching revenue stats:", error);
      res.status(500).json({ message: "Failed to fetch revenue stats" });
    }
  });

  app.delete('/api/admin/users/:userId', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const userId = req.params.userId;
      await storage.deleteUser(userId);
      res.json({ success: true, message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  app.delete('/api/admin/subscriptions/:userId', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const userId = req.params.userId;
      await storage.deleteSubscription(userId);
      res.json({ success: true, message: "Subscription removed successfully" });
    } catch (error) {
      console.error("Error removing subscription:", error);
      res.status(500).json({ message: "Failed to remove subscription" });
    }
  });

  // User action (ban/warning) endpoints
  app.get('/api/admin/user-actions/:userId', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const userId = req.params.userId;
      const actions = await storage.getUserActions(userId);
      res.json(actions);
    } catch (error) {
      console.error("Error fetching user actions:", error);
      res.status(500).json({ message: "Failed to fetch user actions" });
    }
  });

  app.post('/api/admin/ban-user', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const moderatorId = req.session.userId;
      const { userId, actionType, reason, expiresAt } = req.body;

      // Validate input
      if (!userId || !actionType || !reason) {
        return res.status(400).json({ message: "userId, actionType, and reason are required" });
      }

      // Cannot ban yourself
      if (userId === moderatorId) {
        return res.status(400).json({ message: "You cannot ban yourself" });
      }

      // Validate action type
      if (!['warning', 'temp_ban', 'perm_ban'].includes(actionType)) {
        return res.status(400).json({ message: "Invalid action type" });
      }

      // Validate expiry date for temp bans
      if (actionType === 'temp_ban') {
        if (!expiresAt) {
          return res.status(400).json({ message: "Temporary bans must have an expiry date" });
        }
        const expiryDate = new Date(expiresAt);
        if (expiryDate <= new Date()) {
          return res.status(400).json({ message: "Expiry date must be in the future" });
        }
      }

      // Validate no expiry for warnings and perm bans
      if ((actionType === 'warning' || actionType === 'perm_ban') && expiresAt) {
        return res.status(400).json({ message: `${actionType === 'warning' ? 'Warnings' : 'Permanent bans'} should not have an expiry date` });
      }

      // Create ban/warning
      const action = await storage.banUser({
        userId,
        moderatorId,
        actionType,
        reason,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      });

      // Create audit log
      await storage.createAuditLog({
        userId: moderatorId,
        targetUserId: userId,
        action: `${actionType}_user`,
        details: { actionType, reason, expiresAt },
        ipAddress: req.ip,
      });

      res.json({ success: true, action });
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ message: "Failed to ban user" });
    }
  });

  app.post('/api/admin/unban-user', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const moderatorId = req.session.userId;
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }

      await storage.unbanUser(userId, moderatorId);

      // Create audit log
      await storage.createAuditLog({
        userId: moderatorId,
        targetUserId: userId,
        action: 'unban_user',
        details: { reason: 'Ban removed by moderator' },
        ipAddress: req.ip,
      });

      res.json({ success: true, message: "User unbanned successfully" });
    } catch (error) {
      console.error("Error unbanning user:", error);
      res.status(500).json({ message: "Failed to unban user" });
    }
  });

  // Audit log endpoints
  app.get('/api/admin/audit-logs', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const logs = await storage.getAuditLogs(limit);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  // Bulk delete users endpoint
  app.post('/api/admin/bulk-delete-users', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const moderatorId = req.session.userId;
      const { userIds } = req.body;

      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({ message: "userIds array is required and cannot be empty" });
      }

      // Cannot delete yourself
      if (userIds.includes(moderatorId)) {
        return res.status(400).json({ message: "You cannot delete yourself" });
      }

      // Delete all users
      for (const userId of userIds) {
        await storage.deleteUser(userId);
      }

      // Create audit log
      await storage.createAuditLog({
        userId: moderatorId,
        targetUserId: null,
        action: 'bulk_delete_users',
        details: { userIds, count: userIds.length },
        ipAddress: req.ip,
      });

      res.json({ success: true, message: `${userIds.length} users deleted successfully` });
    } catch (error) {
      console.error("Error bulk deleting users:", error);
      res.status(500).json({ message: "Failed to bulk delete users" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req: any) => {
    let userId: string | null = null;

    ws.on('message', async (data: string) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'auth') {
          userId = message.userId;
          if (userId) {
            userSockets.set(userId, ws);
            console.log(`User ${userId} connected via WebSocket`);
          }
        } else if (message.type === 'message') {
          // Handle chat message
          if (userId && message.receiverId && message.content) {
            try {
              // Check if either user has blocked the other
              const senderBlockedReceiver = await storage.isUserBlocked(userId, message.receiverId);
              const receiverBlockedSender = await storage.isUserBlocked(message.receiverId, userId);
              
              if (senderBlockedReceiver || receiverBlockedSender) {
                ws.send(JSON.stringify({
                  type: 'error',
                  message: 'You or this user has blocked the other. Messages cannot be sent.',
                }));
                return;
              }

              // Save message to storage
              const savedMessage = await storage.sendMessage({
                senderId: userId,
                receiverId: message.receiverId,
                content: message.content,
              });

              // Send to receiver if they're connected
              const receiverSocket = userSockets.get(message.receiverId);
              if (receiverSocket && receiverSocket.readyState === WebSocket.OPEN) {
                receiverSocket.send(JSON.stringify({
                  type: 'message',
                  id: savedMessage.id,
                  senderId: userId,
                  content: message.content,
                  timestamp: savedMessage.createdAt,
                }));
              }

              // Send confirmation back to sender
              ws.send(JSON.stringify({
                type: 'message_sent',
                id: savedMessage.id,
                timestamp: savedMessage.createdAt,
              }));
            } catch (error) {
              console.error('Error saving message:', error);
              ws.send(JSON.stringify({
                type: 'error',
                message: 'Failed to send message',
              }));
            }
          }
        } else if (message.type === 'typing') {
          // Broadcast typing indicator
          const receiverSocket = userSockets.get(message.receiverId);
          if (receiverSocket && receiverSocket.readyState === WebSocket.OPEN) {
            receiverSocket.send(JSON.stringify({
              type: 'typing',
              senderId: userId,
              isTyping: message.isTyping,
            }));
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      if (userId) {
        userSockets.delete(userId);
        console.log(`User ${userId} disconnected from WebSocket`);
      }
    });
  });

  return httpServer;
}
