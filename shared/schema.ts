import { pgTable, text, integer, serial, timestamp, boolean, doublePrecision, pgEnum, varchar, jsonb, index, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from 'drizzle-orm';

export const connectionStatusEnum = pgEnum('connection_status', ['pending', 'accepted', 'declined', 'blocked']);

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  password: varchar("password"), // Password hash for traditional auth (nullable for OIDC users)
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // Two-factor authentication
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  twoFactorSecret: varchar("two_factor_secret"), // Secret for TOTP (authenticator apps)
  twoFactorMethod: varchar("two_factor_method"), // "sms" or "app"
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  name: text("name").notNull(),
  username: varchar("username").notNull().unique(),
  occupation: text("occupation"),
  education: text("education"),
  company: text("company"),
  location: text("location"),
  phoneNumber: varchar("phone_number"),
  phoneVerified: boolean("phone_verified").default(false),
  schoolEmail: varchar("school_email"),
  isStudentVerified: boolean("is_student_verified").default(false),
  schoolName: varchar("school_name"),
  age: integer("age").notNull(),
  dateOfBirth: date("date_of_birth"),
  bio: text("bio").notNull().default(""),
  photo: text("photo").default(""),
  photos: text("photos").array().notNull().default([]), // Additional public photos
  interests: text("interests").array().notNull().default([]),
  
  // Matching preferences
  minAge: integer("min_age").notNull().default(18),
  maxAge: integer("max_age").notNull().default(100),
  maxDistance: integer("max_distance").notNull().default(500), // in feet
  
  // Social media links
  instagramUrl: text("instagram_url"),
  linkedinUrl: text("linkedin_url"),
  twitterUrl: text("twitter_url"),
  githubUrl: text("github_url"),
  tiktokUrl: text("tiktok_url"),
  youtubeUrl: text("youtube_url"),
  facebookUrl: text("facebook_url"),
  
  // Settings
  locationEnabled: boolean("location_enabled").notNull().default(true),
  notificationsEnabled: boolean("notifications_enabled").notNull().default(true),
  messageNotificationsEnabled: boolean("message_notifications_enabled").notNull().default(true),
  connectionNotificationsEnabled: boolean("connection_notifications_enabled").notNull().default(true),
  nearbyNotificationsEnabled: boolean("nearby_notifications_enabled").notNull().default(true),
  visibilityMode: text("visibility_mode").notNull().default("Anyone"), // "Friends", "Anyone"
  messagingPrivacy: text("messaging_privacy").notNull().default("Anyone"), // "Friends", "Anyone"
  autoHideProfile: text("auto_hide_profile").notNull().default("never"), // "15min", "30min", "1hr", "2hr", "4hr", "never"
  language: text("language").notNull().default("en"), // "en", "es", "ht", "pt", "fr"
  
  // Engagement
  engagementScore: integer("engagement_score").notNull().default(0),
  
  // Tutorial and promotions
  tutorialCompleted: boolean("tutorial_completed").notNull().default(false),
  premiumPromoDismissed: boolean("premium_promo_dismissed").notNull().default(false),
  
  // Premium features
  boostProfile: boolean("boost_profile").notNull().default(false),
  showPremiumBadge: boolean("show_premium_badge").notNull().default(false),
  
  // Username change tracking
  lastUsernameChange: timestamp("last_username_change"),
  
  // School email change tracking
  lastSchoolEmailChange: timestamp("last_school_email_change"),
  
  // Activity tracking for auto-hide
  lastActivityAt: timestamp("last_activity_at").defaultNow().notNull(),
  
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  tier: text("tier").notNull().default("basic"), // "basic", "standard", "pro"
  billingCycle: text("billing_cycle"), // "weekly", "monthly"
  amount: doublePrecision("amount"), // Price in dollars
  status: text("status").notNull().default("active"), // "active", "canceled", "expired"
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  stripeCustomerId: varchar("stripe_customer_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  canceledAt: timestamp("canceled_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  accuracy: doublePrecision("accuracy"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const connections = pgTable("connections", {
  id: serial("id").primaryKey(),
  requesterId: varchar("requester_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: connectionStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messageRequests = pgTable("message_requests", {
  id: serial("id").primaryKey(),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"), // "pending", "accepted", "rejected"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const conversationMetadata = pgTable("conversation_metadata", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  otherUserId: varchar("other_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  isPinned: boolean("is_pinned").notNull().default(false),
  isMuted: boolean("is_muted").notNull().default(false),
  sendReadReceipts: boolean("send_read_receipts").notNull().default(true),
  isDeleted: boolean("is_deleted").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const savedProfiles = pgTable("saved_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  savedUserId: varchar("saved_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const blockedUsers = pgTable("blocked_users", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  blockedUserId: varchar("blocked_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: varchar("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reportedUserId: varchar("reported_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: varchar("category", { length: 100 }).notNull(),
  description: text("description").notNull(),
  evidencePhoto: text("evidence_photo"),
  reporterEmail: varchar("reporter_email", { length: 255 }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  userEmail: varchar("user_email", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  message: text("message").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const verificationCodes = pgTable("verification_codes", {
  id: serial("id").primaryKey(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  userId: varchar("user_id"),
  email: varchar("email"),
  expiresAt: timestamp("expires_at").notNull(),
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  creatorId: varchar("creator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull(), // e.g., "Conference", "Meetup", "Workshop", "Social", "Networking"
  venue: text("venue"), // Optional venue name
  address: text("address").notNull().default(""), // Required physical address
  displayAddress: boolean("display_address").notNull().default(true), // Whether to show address to users
  virtualLink: text("virtual_link"), // Optional virtual meeting link
  image: text("image"), // Optional event image URL
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  maxAttendees: integer("max_attendees"), // null = unlimited
  isPrivate: boolean("is_private").notNull().default(false), // Whether event is private (friends only)
  invitedFriends: text("invited_friends").array().notNull().default([]), // Array of user IDs invited to private event
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const eventAttendees = pgTable("event_attendees", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("going"), // "going", "interested", "not_going"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Moderation Tables
export const userRoles = pgTable("user_roles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  role: varchar("role", { length: 50 }).notNull().default("user"), // "user", "moderator", "admin"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const moderationActions = pgTable("moderation_actions", {
  id: serial("id").primaryKey(),
  reportId: integer("report_id").references(() => reports.id, { onDelete: "set null" }),
  moderatorId: varchar("moderator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  actionType: varchar("action_type", { length: 50 }).notNull(), // "resolved", "dismissed", "banned_user", "warned_user"
  reason: text("reason"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userActions = pgTable("user_actions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  moderatorId: varchar("moderator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  actionType: varchar("action_type", { length: 50 }).notNull(), // "warning", "temp_ban", "perm_ban", "unbanned"
  reason: text("reason").notNull(),
  expiresAt: timestamp("expires_at"), // For temp bans
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }), // Who performed the action
  targetUserId: varchar("target_user_id").references(() => users.id, { onDelete: "set null" }), // Who was affected
  action: varchar("action", { length: 100 }).notNull(),
  details: jsonb("details"), // Additional context
  ipAddress: varchar("ip_address", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const analyticsSnapshots = pgTable("analytics_snapshots", {
  id: serial("id").primaryKey(),
  date: timestamp("date").notNull().unique(),
  activeUsers: integer("active_users").notNull().default(0),
  newUsers: integer("new_users").notNull().default(0),
  totalUsers: integer("total_users").notNull().default(0),
  totalConnections: integer("total_connections").notNull().default(0),
  totalMessages: integer("total_messages").notNull().default(0),
  totalEvents: integer("total_events").notNull().default(0),
  reportsOpened: integer("reports_opened").notNull().default(0),
  reportsClosed: integer("reports_closed").notNull().default(0),
  totalReports: integer("total_reports").notNull().default(0),
  bannedUsers: integer("banned_users").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

// Auth Schemas
export const signupSchema = z.object({
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phoneNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format"),
});

export const loginSchema = z.object({
  emailOrPhone: z.string().min(1, "Email or phone number is required"),
  password: z.string().min(1, "Password is required"),
});

export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  phoneVerified: true,
  isStudentVerified: true,
  updatedAt: true,
}).extend({
  age: z.number().min(18, "Must be 18 or older"),
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  minAge: z.number().min(18).max(100).default(18),
  maxAge: z.number().min(18).max(100).default(100),
  maxDistance: z.number().min(50).max(528000).default(500),
  phoneNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format").optional().or(z.literal('')),
  schoolEmail: z.string().email().regex(/\.edu$/, "Must be a .edu email address").optional().or(z.literal('')),
  language: z.enum(["en", "es", "ht", "pt", "fr"]).default("en"),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLocationSchema = createInsertSchema(locations).omit({
  id: true,
  timestamp: true,
});

export const insertConnectionSchema = createInsertSchema(connections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  read: true,
  createdAt: true,
});

export const insertMessageRequestSchema = createInsertSchema(messageRequests).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConversationMetadataSchema = createInsertSchema(conversationMetadata).omit({
  id: true,
  updatedAt: true,
});

export const insertSavedProfileSchema = createInsertSchema(savedProfiles).omit({
  id: true,
  createdAt: true,
});

export const insertBlockedUserSchema = createInsertSchema(blockedUsers).omit({
  id: true,
  createdAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  createdAt: true,
  status: true,
}).extend({
  userEmail: z.string().email("Invalid email format"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export const insertVerificationCodeSchema = createInsertSchema(verificationCodes).omit({
  id: true,
  createdAt: true,
  verified: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().max(2000, "Description must be less than 2000 characters"),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
}).refine((data) => data.endTime > data.startTime, {
  message: "End time must be after start time",
  path: ["endTime"],
});

export const insertModerationActionSchema = createInsertSchema(moderationActions).omit({
  id: true,
  createdAt: true,
});

export const insertUserActionSchema = createInsertSchema(userActions).omit({
  id: true,
  isActive: true,
  createdAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

export const insertAnalyticsSnapshotSchema = createInsertSchema(analyticsSnapshots).omit({
  id: true,
  createdAt: true,
});

export const insertEventAttendeeSchema = createInsertSchema(eventAttendees).omit({
  id: true,
  createdAt: true,
});

// Update Schemas
export const updateProfileSchema = insertProfileSchema.partial().required({ userId: true }).extend({
  phoneVerified: z.boolean().optional(),
  isStudentVerified: z.boolean().optional(),
  schoolEmail: z.string().email().regex(/\.edu$/, "Must be a .edu email address").optional().or(z.literal('')),
  schoolName: z.string().optional().or(z.literal('')),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = typeof users.$inferInsert;
export type SignupData = z.infer<typeof signupSchema>;
export type LoginData = z.infer<typeof loginSchema>;

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type UpdateProfile = z.infer<typeof updateProfileSchema>;

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;

export type Location = typeof locations.$inferSelect;
export type InsertLocation = z.infer<typeof insertLocationSchema>;

export type Connection = typeof connections.$inferSelect;
export type InsertConnection = z.infer<typeof insertConnectionSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type MessageRequest = typeof messageRequests.$inferSelect;
export type InsertMessageRequest = z.infer<typeof insertMessageRequestSchema>;

export type ConversationMetadata = typeof conversationMetadata.$inferSelect;
export type InsertConversationMetadata = z.infer<typeof insertConversationMetadataSchema>;

export type SavedProfile = typeof savedProfiles.$inferSelect;
export type InsertSavedProfile = z.infer<typeof insertSavedProfileSchema>;

export type BlockedUser = typeof blockedUsers.$inferSelect;
export type InsertBlockedUser = z.infer<typeof insertBlockedUserSchema>;

export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

export type VerificationCode = typeof verificationCodes.$inferSelect;
export type InsertVerificationCode = z.infer<typeof insertVerificationCodeSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type EventAttendee = typeof eventAttendees.$inferSelect;
export type InsertEventAttendee = z.infer<typeof insertEventAttendeeSchema>;

export type UserRole = typeof userRoles.$inferSelect;

export type ModerationAction = typeof moderationActions.$inferSelect;
export type InsertModerationAction = z.infer<typeof insertModerationActionSchema>;

export type UserAction = typeof userActions.$inferSelect;
export type InsertUserAction = z.infer<typeof insertUserActionSchema>;

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

export type AnalyticsSnapshot = typeof analyticsSnapshots.$inferSelect;
export type InsertAnalyticsSnapshot = z.infer<typeof insertAnalyticsSnapshotSchema>;

// Extended types for API responses
export type UserWithProfile = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  profile: Profile | null;
  distance?: number;
  isOnline?: boolean;
  mutualConnections?: number;
  lastSeen?: Date;
};

export type ConnectionWithUser = Connection & {
  user: UserWithProfile;
};

export type MessageWithUser = Message & {
  sender: {
    id: string;
    name: string;
    photo: string;
  };
  receiver: {
    id: string;
    name: string;
    photo: string;
  };
};

export type MessageRequestWithUser = MessageRequest & {
  sender: {
    id: string;
    name: string;
    photo: string;
  };
  receiver: {
    id: string;
    name: string;
    photo: string;
  };
};

export type ConversationPreview = {
  userId: string;
  userName: string;
  userPhoto: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isOnline: boolean;
  isPinned?: boolean;
  isMuted?: boolean;
};

export type EventWithCreator = Event & {
  creatorName: string;
};
