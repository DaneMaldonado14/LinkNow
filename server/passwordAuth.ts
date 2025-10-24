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

// Setup password authentication routes
export async function setupPasswordAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  // Signup route
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = signupSchema.parse(req.body);
      
      // Check if email already exists
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already registered" });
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
        email: data.email,
        password: passwordHash,
      });

      // Store phone number temporarily for verification
      // We'll verify it in the next step and link it to the profile
      (req as any).session.phoneNumber = data.phoneNumber;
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
      console.error("Signup error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  // Login route - requires SMS verification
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

      // Get user's profile to get phone number
      const userWithProfile = await storage.getUserWithProfile(user.id);
      if (!userWithProfile?.profile?.phoneNumber) {
        return res.status(400).json({ message: "No phone number associated with this account" });
      }

      // Import Twilio functions
      const { sendVerificationCode } = await import("./twilio");

      // Send verification code to user's phone
      const phoneNumber = userWithProfile.profile.phoneNumber;
      try {
        await sendVerificationCode(phoneNumber);
      } catch (twilioError: any) {
        console.error("Failed to send verification code:", twilioError);
        return res.status(500).json({ message: twilioError.message || "Failed to send verification code" });
      }

      // Update the verification code record to include userId for later verification
      await db.update(verificationCodes)
        .set({ userId: user.id })
        .where(eq(verificationCodes.phoneNumber, phoneNumber));

      // Mask phone number (show last 4 digits)
      const maskedPhone = phoneNumber.replace(/(\d{1,})(\d{4})$/, (_, p1, p2) => '*'.repeat(p1.length) + p2);

      res.json({ 
        success: true,
        requiresVerification: true,
        maskedPhone,
        message: `Verification code sent to ${maskedPhone}`
      });
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid input data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to login" });
    }
  });

  // Verify login code route
  app.post("/api/auth/verify-login", async (req, res) => {
    try {
      const { code, phoneNumber } = req.body;

      if (!code || !phoneNumber) {
        return res.status(400).json({ message: "Code and phone number are required" });
      }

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
        .orderBy(desc(verificationCodes.createdAt))
        .limit(1);

      if (!stored) {
        return res.status(400).json({ message: "Invalid or expired verification code" });
      }

      if (stored.code !== code) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      if (!stored.userId) {
        return res.status(400).json({ message: "No user associated with this verification" });
      }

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
      const userWithProfile = await storage.getUserWithProfile(userId);
      
      if (!userWithProfile) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(userWithProfile);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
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
