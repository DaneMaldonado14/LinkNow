import type { Express, RequestHandler } from "express";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { signupSchema, loginSchema, verificationCodes } from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { db } from "./db";
import { eq, and, desc, gt } from "drizzle-orm";

const SALT_ROUNDS = 10;

// Session setup for password-based auth
export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl,
    },
  });
}

// Middleware to check if user is authenticated
export const isAuthenticated: RequestHandler = async (req: any, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

// Rate limiting for login attempts (prevent unlimited verification ID generation)
const loginAttempts = new Map<string, { count: number; lockedUntil?: number; lastAttempt: number }>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_LOCKOUT_MS = 30 * 60 * 1000; // 30 minutes lockout

// Setup password authentication routes
export async function setupPasswordAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  // Signup route - creates account with temporary "incomplete" session
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = signupSchema.parse(req.body);
      
      // Normalize email - treat empty string as undefined
      const email = data.email && data.email.trim() ? data.email.trim() : undefined;
      
      // Check if email already exists (only if email provided)
      if (email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser) {
          return res.status(400).json({ message: "Email already registered" });
        }
      }

      // Check if phone number already exists
      const phoneAvailable = await storage.checkPhoneNumberAvailability(data.phoneNumber);
      if (!phoneAvailable) {
        return res.status(400).json({ message: "Phone number already registered" });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

      // Create user
      const user = await storage.createUser({
        email: email ?? null,
        password: passwordHash,
      } as any);

      // Create TEMPORARY session marked as incomplete with creation timestamp
      // This allows access to onboarding endpoints but not full app
      // Session will be rejected if too old (15 minute window to complete onboarding)
      (req as any).session.userId = user.id;
      (req as any).session.isIncomplete = true; // Mark as incomplete
      (req as any).session.incompleteCreatedAt = Date.now(); // Track creation time
      (req as any).session.phoneNumber = data.phoneNumber; // Store for profile creation
      
      (req as any).session.save((err: any) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        
        res.json({ 
          success: true, 
          userId: user.id,
          phoneNumber: data.phoneNumber,
          email: email || undefined
        });
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  // Login route - simple password authentication (phone verification disabled for now)
  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      // Try to find user by email or phone
      let user;
      // Check if it's an email
      if (data.emailOrPhone.includes("@")) {
        user = await storage.getUserByEmail(data.emailOrPhone);
      } else {
        // Try to find by phone number from profile
        user = await storage.getUserByPhoneNumber(data.emailOrPhone);
      }

      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(data.password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Create session directly (no SMS verification required)
      (req as any).session.userId = user.id;
      (req as any).session.save((err: any) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        res.json({ 
          success: true, 
          user: { 
            id: user.id, 
            email: user.email 
          } 
        });
      });
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to login" });
    }
  });

  // Rate limiting for verification attempts (in-memory for now)
  const verificationAttempts = new Map<number, { count: number; lockedUntil?: number }>();
  const MAX_VERIFICATION_ATTEMPTS = 3;
  const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

  // Verify login code route with rate limiting
  app.post("/api/auth/verify-login", async (req, res) => {
    try {
      const { code, verificationId } = req.body;

      if (!code || !verificationId) {
        return res.status(400).json({ message: "Code and verification ID are required" });
      }

      const verificationIdNum = parseInt(verificationId, 10);
      if (isNaN(verificationIdNum)) {
        return res.status(400).json({ message: "Invalid verification ID" });
      }

      // Check rate limiting
      const attempts = verificationAttempts.get(verificationIdNum) || { count: 0 };
      
      // Check if locked out
      if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
        const remainingMinutes = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
        return res.status(429).json({ 
          message: `Too many failed attempts. Please try again in ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}.` 
        });
      }

      // Get the verification record by ID
      const [stored] = await db.select()
        .from(verificationCodes)
        .where(eq(verificationCodes.id, verificationIdNum))
        .limit(1);

      if (!stored) {
        return res.status(400).json({ message: "Invalid verification request" });
      }

      // Check if expired
      if (new Date() > stored.expiresAt) {
        return res.status(400).json({ message: "Verification code has expired" });
      }

      // Check if already verified
      if (stored.verified) {
        return res.status(400).json({ message: "Verification code already used" });
      }

      // Verify code
      if (stored.code !== code) {
        // Increment attempt counter
        attempts.count += 1;
        
        if (attempts.count >= MAX_VERIFICATION_ATTEMPTS) {
          // Lock out after max attempts
          attempts.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
          verificationAttempts.set(verificationIdNum, attempts);
          return res.status(429).json({ 
            message: "Too many failed attempts. Please request a new verification code." 
          });
        }
        
        verificationAttempts.set(verificationIdNum, attempts);
        const remainingAttempts = MAX_VERIFICATION_ATTEMPTS - attempts.count;
        return res.status(400).json({ 
          message: `Invalid verification code. ${remainingAttempts} attempt${remainingAttempts !== 1 ? 's' : ''} remaining.` 
        });
      }

      if (!stored.userId) {
        return res.status(400).json({ message: "No user associated with this verification" });
      }

      // Clear attempts on success
      verificationAttempts.delete(verificationIdNum);

      // Mark code as verified
      await db.update(verificationCodes)
        .set({ verified: true })
        .where(eq(verificationCodes.id, stored.id));

      // Create session
      (req as any).session.userId = stored.userId;
      (req as any).session.save((err: any) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }
        res.json({ 
          success: true,
          message: "Login successful"
        });
      });
    } catch (error: any) {
      console.error("Verify login error:", error);
      res.status(500).json({ message: "Failed to verify code" });
    }
  });

  // Get current user route
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      // REFRESH DETECTION for incomplete sessions using page session ID
      // Each page load generates a unique ID, sent in X-Page-Session-Id header
      // If the ID changes, it means the page was refreshed/reloaded
      if (req.session.isIncomplete) {
        const pageSessionId = req.headers['x-page-session-id'];
        
        if (req.session.pageSessionId && req.session.pageSessionId !== pageSessionId) {
          // Page session ID changed - this is a page refresh
          return req.session.destroy((err: any) => {
            if (err) {
              console.error("Error destroying refreshed incomplete session:", err);
            }
            res.status(401).json({ message: "Please complete signup without refreshing. Sign up again to continue." });
          });
        }
        
        // Store page session ID on first request
        if (!req.session.pageSessionId && pageSessionId) {
          req.session.pageSessionId = pageSessionId;
          req.session.save((err: any) => {
            if (err) {
              console.error("Error saving page session ID:", err);
            }
          });
        }
      }
      
      const userWithProfile = await storage.getUserWithProfile(userId);
      
      if (!userWithProfile) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Include incomplete flag in response for frontend to handle
      res.json({
        ...userWithProfile,
        sessionIncomplete: req.session.isIncomplete || false
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Cancel incomplete signup session (called when user refreshes during onboarding)
  app.post("/api/auth/cancel-signup", (req: any, res) => {
    if (req.session && req.session.isIncomplete) {
      req.session.destroy((err: any) => {
        if (err) {
          console.error("Error destroying incomplete session:", err);
          return res.status(500).json({ message: "Failed to cancel signup" });
        }
        res.json({ success: true, message: "Signup cancelled" });
      });
    } else {
      res.json({ success: true, message: "No incomplete session to cancel" });
    }
  });

  // Logout route
  app.post("/api/auth/logout", (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });
}
