import {
  users,
  profiles,
  locations,
  connections,
  messages,
  messageRequests,
  conversationMetadata,
  savedProfiles,
  blockedUsers,
  reports,
  feedback,
  events,
  eventAttendees,
  verificationCodes,
  subscriptions,
  userRoles,
  userActions,
  auditLogs,
  type User,
  type UpsertUser,
  type Profile,
  type InsertProfile,
  type UpdateProfile,
  type Location,
  type InsertLocation,
  type Connection,
  type InsertConnection,
  type Message,
  type InsertMessage,
  type MessageRequest,
  type InsertMessageRequest,
  type MessageRequestWithUser,
  type ConversationMetadata,
  type InsertConversationMetadata,
  type SavedProfile,
  type InsertSavedProfile,
  type BlockedUser,
  type InsertBlockedUser,
  type Report,
  type InsertReport,
  type Feedback,
  type InsertFeedback,
  type Event,
  type InsertEvent,
  type EventAttendee,
  type InsertEventAttendee,
  type Subscription,
  type InsertSubscription,
  type UserAction,
  type InsertUserAction,
  type AuditLog,
  type InsertAuditLog,
  type UserWithProfile,
  type ConnectionWithUser,
  type ConversationPreview,
  type EventWithCreator,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, sql, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (Required for Replit Auth and Password Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhoneNumber(phoneNumber: string): Promise<User | undefined>;
  createUser(user: { email: string; password: string }): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(user: { id: string; email?: string | null; password?: string | null; twoFactorEnabled?: boolean; twoFactorSecret?: string | null; twoFactorMethod?: string | null }): Promise<User | undefined>;
  deleteUser(userId: string): Promise<void>;
  getVerifiedPhoneAndEmail(userId: string): Promise<{ phoneNumber: string; email: string | null } | undefined>;
  
  // Profile operations
  getProfile(userId: string): Promise<Profile | undefined>;
  checkUsernameAvailability(username: string, excludeUserId?: string): Promise<boolean>;
  checkPhoneNumberAvailability(phoneNumber: string, excludeUserId?: string): Promise<boolean>;
  checkSchoolEmailAvailability(schoolEmail: string, excludeUserId?: string): Promise<boolean>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(profile: UpdateProfile): Promise<Profile | undefined>;
  getUserWithProfile(userId: string): Promise<UserWithProfile | undefined>;
  
  // Location operations
  updateLocation(location: InsertLocation): Promise<Location>;
  getLastLocation(userId: string): Promise<Location | undefined>;
  getNearbyUsers(latitude: number, longitude: number, maxDistanceFeet: number): Promise<UserWithProfile[]>;
  searchUsers(currentUserId: string, searchQuery: string, userLatitude: number, userLongitude: number): Promise<UserWithProfile[]>;
  
  // Connection operations
  createConnection(connection: InsertConnection): Promise<Connection>;
  updateConnectionStatus(id: number, status: 'pending' | 'accepted' | 'declined' | 'blocked'): Promise<Connection | undefined>;
  deleteConnection(userId1: string, userId2: string): Promise<void>;
  getConnectionsBetweenUsers(userId1: string, userId2: string): Promise<Connection | undefined>;
  getAcceptedConnections(userId: string): Promise<ConnectionWithUser[]>;
  getPendingReceivedConnections(userId: string): Promise<ConnectionWithUser[]>;
  getPendingSentConnections(userId: string): Promise<ConnectionWithUser[]>;
  getMutualConnectionsCount(userId1: string, userId2: string): Promise<number>;
  
  // Message operations
  sendMessage(message: InsertMessage): Promise<Message>;
  getMessagesBetweenUsers(userId1: string, userId2: string, limit?: number): Promise<Message[]>;
  markMessagesAsRead(senderId: string, receiverId: string): Promise<void>;
  getConversations(userId: string): Promise<ConversationPreview[]>;
  getUnreadCount(userId: string): Promise<number>;
  
  // Message request operations
  createMessageRequest(request: InsertMessageRequest): Promise<MessageRequest>;
  getReceivedMessageRequests(userId: string): Promise<MessageRequestWithUser[]>;
  getSentMessageRequests(userId: string): Promise<MessageRequestWithUser[]>;
  acceptMessageRequest(requestId: number): Promise<MessageRequest | undefined>;
  rejectMessageRequest(requestId: number): Promise<void>;
  getMessageRequestBetweenUsers(senderId: string, receiverId: string): Promise<MessageRequest | undefined>;
  
  // Conversation metadata operations
  getConversationMetadata(userId: string, otherUserId: string): Promise<ConversationMetadata | undefined>;
  updateConversationReadReceipts(userId: string, otherUserId: string, sendReadReceipts: boolean): Promise<void>;
  pinConversation(userId: string, otherUserId: string): Promise<void>;
  unpinConversation(userId: string, otherUserId: string): Promise<void>;
  muteConversation(userId: string, otherUserId: string): Promise<void>;
  unmuteConversation(userId: string, otherUserId: string): Promise<void>;
  deleteConversation(userId: string, otherUserId: string): Promise<void>;
  getDeletedConversations(userId: string): Promise<ConversationPreview[]>;
  restoreConversation(userId: string, otherUserId: string): Promise<void>;
  
  // Saved profiles operations
  saveProfile(savedProfile: InsertSavedProfile): Promise<SavedProfile>;
  unsaveProfile(userId: string, savedUserId: string): Promise<void>;
  getSavedProfiles(userId: string): Promise<UserWithProfile[]>;
  isProfileSaved(userId: string, savedUserId: string): Promise<boolean>;
  
  // Blocked users operations
  blockUser(blockedUser: InsertBlockedUser): Promise<BlockedUser>;
  unblockUser(userId: string, blockedUserId: string): Promise<void>;
  getBlockedUsers(userId: string): Promise<UserWithProfile[]>;
  isUserBlocked(userId: string, blockedUserId: string): Promise<boolean>;
  
  // Report operations
  createReport(report: InsertReport): Promise<Report>;
  getReportsByReporter(reporterId: string): Promise<Report[]>;
  
  // Feedback operations
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getAllFeedback(): Promise<any[]>;
  updateFeedbackStatus(feedbackId: number, status: string): Promise<void>;
  
  // Event operations
  createEvent(event: InsertEvent): Promise<Event>;
  getNearbyEvents(latitude: number, longitude: number, maxDistanceFeet: number): Promise<EventWithCreator[]>;
  getEvent(eventId: number): Promise<Event | undefined>;
  updateEvent(eventId: number, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(eventId: number): Promise<void>;
  
  // Event attendee operations
  addEventAttendee(attendee: InsertEventAttendee): Promise<EventAttendee>;
  removeEventAttendee(eventId: number, userId: string): Promise<void>;
  getEventAttendees(eventId: number): Promise<EventAttendee[]>;
  getUserEventStatus(eventId: number, userId: string): Promise<EventAttendee | undefined>;
  
  // Admin operations
  getUserRole(userId: string): Promise<string>;
  setUserRole(userId: string, role: string): Promise<void>;
  getAllReports(): Promise<any[]>;
  getAllUsersWithProfiles(): Promise<UserWithProfile[]>;
  getAnalytics(): Promise<any>;
  updateReportStatus(reportId: number, status: string): Promise<void>;
  
  // Subscription operations
  getSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(userId: string, updates: Partial<InsertSubscription>): Promise<void>;
  deleteSubscription(userId: string): Promise<void>;
  getAllPremiumUsers(): Promise<any[]>;
  getRevenueStats(): Promise<{ monthlyRevenue: number; activeSubscriptions: number }>;
  
  // School account operations
  getSchoolAccounts(): Promise<any[]>;
  
  // User action operations (bans, warnings)
  getActiveBan(userId: string): Promise<UserAction | undefined>;
  banUser(action: InsertUserAction): Promise<UserAction>;
  unbanUser(userId: string, moderatorId: string): Promise<void>;
  getUserActions(userId: string): Promise<UserAction[]>;
  
  // Audit log operations
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // First check if a user exists with this email
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, userData.email!))
      .limit(1);
    
    if (existingUser) {
      // Update the existing user but DO NOT change the ID (foreign key constraint)
      const [updated] = await db
        .update(users)
        .set({
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingUser.id))
        .returning();
      return updated;
    }
    
    // Insert new user with conflict handling on ID
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async deleteUser(userId: string): Promise<void> {
    // Delete user (cascade will handle profile, locations, connections, messages)
    await db.delete(users).where(eq(users.id, userId));
  }

  async getVerifiedPhoneAndEmail(userId: string): Promise<{ phoneNumber: string; email: string | null } | undefined> {
    // Get the most recent verified verification code for this user
    const [verification] = await db
      .select()
      .from(verificationCodes)
      .where(
        and(
          eq(verificationCodes.userId, userId),
          eq(verificationCodes.verified, true)
        )
      )
      .orderBy(desc(verificationCodes.createdAt))
      .limit(1);
    
    if (!verification) {
      return undefined;
    }

    return {
      phoneNumber: verification.phoneNumber,
      email: verification.email || null,
    };
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user;
  }

  async getUserByPhoneNumber(phoneNumber: string): Promise<User | undefined> {
    // Find user by phone number in their profile
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.phoneNumber, phoneNumber));
    
    if (!profile) {
      return undefined;
    }

    return this.getUser(profile.userId);
  }

  async createUser(userData: { email: string; password: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        email: userData.email,
        password: userData.password,
      })
      .returning();
    return user;
  }

  async updateUser(userData: { id: string; email?: string | null; password?: string | null; twoFactorEnabled?: boolean; twoFactorSecret?: string | null; twoFactorMethod?: string | null }): Promise<User | undefined> {
    const updateData: any = { updatedAt: new Date() };
    
    if (userData.email !== undefined) updateData.email = userData.email;
    if (userData.password !== undefined) updateData.password = userData.password;
    if (userData.twoFactorEnabled !== undefined) updateData.twoFactorEnabled = userData.twoFactorEnabled;
    if (userData.twoFactorSecret !== undefined) updateData.twoFactorSecret = userData.twoFactorSecret;
    if (userData.twoFactorMethod !== undefined) updateData.twoFactorMethod = userData.twoFactorMethod;
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userData.id))
      .returning();
    
    return user;
  }

  // Profile operations
  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId));
    return profile;
  }

  async checkUsernameAvailability(username: string, excludeUserId?: string): Promise<boolean> {
    const query = db
      .select()
      .from(profiles)
      .where(eq(profiles.username, username));
    
    const [profile] = await query.limit(1);
    
    // If no profile found, username is available
    if (!profile) return true;
    
    // If excludeUserId is provided and matches, it's the same user trying to keep their username
    if (excludeUserId && profile.userId === excludeUserId) return true;
    
    // Otherwise, username is taken
    return false;
  }

  async checkPhoneNumberAvailability(phoneNumber: string, excludeUserId?: string): Promise<boolean> {
    const query = db
      .select()
      .from(profiles)
      .where(eq(profiles.phoneNumber, phoneNumber));
    
    const [profile] = await query.limit(1);
    
    // If no profile found, phone number is available
    if (!profile) return true;
    
    // If excludeUserId is provided and matches, it's the same user
    if (excludeUserId && profile.userId === excludeUserId) return true;
    
    // Otherwise, phone number is taken
    return false;
  }

  async checkSchoolEmailAvailability(schoolEmail: string, excludeUserId?: string): Promise<boolean> {
    const query = db
      .select()
      .from(profiles)
      .where(eq(profiles.schoolEmail, schoolEmail));
    
    const [profile] = await query.limit(1);
    
    // If no profile found, school email is available
    if (!profile) return true;
    
    // If excludeUserId is provided and matches, it's the same user
    if (excludeUserId && profile.userId === excludeUserId) return true;
    
    // Otherwise, school email is taken
    return false;
  }

  async createProfile(profileData: InsertProfile): Promise<Profile> {
    const [profile] = await db
      .insert(profiles)
      .values(profileData)
      .returning();
    return profile;
  }

  async updateProfile(profileData: UpdateProfile): Promise<Profile | undefined> {
    const [profile] = await db
      .update(profiles)
      .set({ ...profileData, updatedAt: new Date(), lastActivityAt: new Date() })
      .where(eq(profiles.userId, profileData.userId))
      .returning();
    return profile;
  }

  async getUserWithProfile(userId: string): Promise<UserWithProfile | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const profile = await this.getProfile(userId);
    const lastLocation = await this.getLastLocation(userId);
    
    // Check if user is online (has location update in last 2 minutes)
    const isOnline = lastLocation 
      ? (new Date().getTime() - new Date(lastLocation.timestamp).getTime()) < 2 * 60 * 1000
      : false;

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
      profile: profile || null,
      isOnline,
      lastSeen: lastLocation?.timestamp,
    };
  }

  // Location operations
  async updateLocation(locationData: InsertLocation): Promise<Location> {
    const [location] = await db
      .insert(locations)
      .values(locationData)
      .returning();
    
    // Update last activity timestamp
    await db
      .update(profiles)
      .set({ lastActivityAt: new Date() })
      .where(eq(profiles.userId, locationData.userId));
    
    return location;
  }

  async getLastLocation(userId: string): Promise<Location | undefined> {
    const [location] = await db
      .select()
      .from(locations)
      .where(eq(locations.userId, userId))
      .orderBy(desc(locations.timestamp))
      .limit(1);
    return location;
  }

  // Helper function to check if a profile should be auto-hidden
  private shouldHideProfile(profile: Profile): boolean {
    if (!profile.autoHideProfile || profile.autoHideProfile === 'never') {
      return false;
    }

    const now = new Date();
    const lastActivity = new Date(profile.lastActivityAt);
    const minutesSinceActivity = (now.getTime() - lastActivity.getTime()) / (1000 * 60);

    const timeThresholds: Record<string, number> = {
      '15min': 15,
      '30min': 30,
      '1hr': 60,
      '2hr': 120,
      '4hr': 240,
    };

    const threshold = timeThresholds[profile.autoHideProfile];
    if (threshold && minutesSinceActivity >= threshold) {
      return true;
    }

    return false;
  }

  async getNearbyUsers(
    latitude: number,
    longitude: number,
    maxDistanceFeet: number
  ): Promise<UserWithProfile[]> {
    // Calculate distance using Haversine formula
    // Earth's radius in feet
    const earthRadiusFeet = 20902230;
    
    // Get only the most recent location for each user within last 15 minutes
    const nearbyLocations = await db
      .select({
        userId: locations.userId,
        latitude: locations.latitude,
        longitude: locations.longitude,
        timestamp: locations.timestamp,
      })
      .from(locations)
      .where(
        sql`${locations.timestamp} >= NOW() - INTERVAL '15 minutes'`
      )
      .orderBy(desc(locations.timestamp));

    // Deduplicate by userId - keep only most recent location per user
    const seenUsers = new Set<string>();
    const uniqueLocations = nearbyLocations.filter(loc => {
      if (seenUsers.has(loc.userId)) {
        return false;
      }
      seenUsers.add(loc.userId);
      return true;
    });

    const usersWithDistance: Array<UserWithProfile & { distance: number }> = [];

    for (const loc of uniqueLocations) {
      // Calculate distance using Haversine formula
      const dLat = ((loc.latitude - latitude) * Math.PI) / 180;
      const dLon = ((loc.longitude - longitude) * Math.PI) / 180;
      const lat1 = (latitude * Math.PI) / 180;
      const lat2 = (loc.latitude * Math.PI) / 180;

      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = earthRadiusFeet * c;

      if (distance <= maxDistanceFeet) {
        const userWithProfile = await this.getUserWithProfile(loc.userId);
        if (userWithProfile && userWithProfile.profile) {
          // Check if profile should be auto-hidden
          if (!this.shouldHideProfile(userWithProfile.profile)) {
            usersWithDistance.push({
              ...userWithProfile,
              distance: Math.round(distance),
            });
          }
        }
      }
    }

    return usersWithDistance;
  }

  async searchUsers(
    currentUserId: string,
    searchQuery: string,
    userLatitude: number,
    userLongitude: number
  ): Promise<UserWithProfile[]> {
    const earthRadiusFeet = 20902230;
    const searchLower = searchQuery.toLowerCase();

    // Get all profiles that match the search query
    const matchingProfiles = await db
      .select()
      .from(profiles)
      .where(
        or(
          sql`LOWER(${profiles.name}) LIKE ${`%${searchLower}%`}`,
          sql`EXISTS (
            SELECT 1 FROM unnest(${profiles.interests}) AS interest
            WHERE LOWER(interest) LIKE ${`%${searchLower}%`}
          )`
        )
      );

    const usersWithDistance: Array<UserWithProfile & { distance: number; interestMatchCount: number }> = [];

    for (const profile of matchingProfiles) {
      // Skip current user
      if (profile.userId === currentUserId) continue;

      const userWithProfile = await this.getUserWithProfile(profile.userId);
      if (!userWithProfile || !userWithProfile.profile) continue;

      // Check if profile should be auto-hidden
      if (this.shouldHideProfile(userWithProfile.profile)) continue;

      // Get user's last location to calculate distance
      const lastLocation = await this.getLastLocation(profile.userId);
      let distance = Infinity;

      if (lastLocation) {
        const dLat = ((lastLocation.latitude - userLatitude) * Math.PI) / 180;
        const dLon = ((lastLocation.longitude - userLongitude) * Math.PI) / 180;
        const lat1 = (userLatitude * Math.PI) / 180;
        const lat2 = (lastLocation.latitude * Math.PI) / 180;

        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        distance = earthRadiusFeet * c;
      }

      // Count interest matches
      const interestMatchCount = profile.interests.filter(interest =>
        interest.toLowerCase().includes(searchLower)
      ).length;

      usersWithDistance.push({
        ...userWithProfile,
        distance: Math.round(distance),
        interestMatchCount,
      });
    }

    // Sort by distance (nearest first) then by interest match count (most matches first)
    usersWithDistance.sort((a, b) => {
      // If both have valid distances, sort by distance first
      if (a.distance !== Infinity && b.distance !== Infinity) {
        if (Math.abs(a.distance - b.distance) > 1000) { // If distance difference > 1000 feet
          return a.distance - b.distance;
        }
        // If distances are similar, sort by interest matches
        return b.interestMatchCount - a.interestMatchCount;
      }
      // If one has infinite distance, put it last
      if (a.distance === Infinity) return 1;
      if (b.distance === Infinity) return -1;
      return 0;
    });

    return usersWithDistance;
  }

  // Connection operations
  async createConnection(connectionData: InsertConnection): Promise<Connection> {
    const [connection] = await db
      .insert(connections)
      .values(connectionData)
      .returning();
    return connection;
  }

  async updateConnectionStatus(
    id: number,
    status: 'pending' | 'accepted' | 'declined' | 'blocked'
  ): Promise<Connection | undefined> {
    const [connection] = await db
      .update(connections)
      .set({ status, updatedAt: new Date() })
      .where(eq(connections.id, id))
      .returning();
    return connection;
  }

  async deleteConnection(userId1: string, userId2: string): Promise<void> {
    await db
      .delete(connections)
      .where(
        or(
          and(
            eq(connections.requesterId, userId1),
            eq(connections.receiverId, userId2)
          ),
          and(
            eq(connections.requesterId, userId2),
            eq(connections.receiverId, userId1)
          )
        )
      );
  }

  async getConnectionById(id: number): Promise<Connection | undefined> {
    const [connection] = await db
      .select()
      .from(connections)
      .where(eq(connections.id, id))
      .limit(1);
    return connection;
  }

  async getConnectionsBetweenUsers(
    userId1: string,
    userId2: string
  ): Promise<Connection | undefined> {
    const [connection] = await db
      .select()
      .from(connections)
      .where(
        or(
          and(
            eq(connections.requesterId, userId1),
            eq(connections.receiverId, userId2)
          ),
          and(
            eq(connections.requesterId, userId2),
            eq(connections.receiverId, userId1)
          )
        )
      );
    return connection;
  }

  async getAcceptedConnections(userId: string): Promise<ConnectionWithUser[]> {
    const userConnections = await db
      .select()
      .from(connections)
      .where(
        and(
          or(
            eq(connections.requesterId, userId),
            eq(connections.receiverId, userId)
          ),
          eq(connections.status, 'accepted')
        )
      );

    const connectionsWithUsers: ConnectionWithUser[] = [];
    for (const conn of userConnections) {
      const otherUserId = conn.requesterId === userId ? conn.receiverId : conn.requesterId;
      const userWithProfile = await this.getUserWithProfile(otherUserId);
      if (userWithProfile) {
        connectionsWithUsers.push({
          ...conn,
          user: userWithProfile,
        });
      }
    }

    return connectionsWithUsers;
  }

  async getPendingReceivedConnections(userId: string): Promise<ConnectionWithUser[]> {
    const pendingConnections = await db
      .select()
      .from(connections)
      .where(
        and(
          eq(connections.receiverId, userId),
          eq(connections.status, 'pending')
        )
      );

    const connectionsWithUsers: ConnectionWithUser[] = [];
    for (const conn of pendingConnections) {
      const userWithProfile = await this.getUserWithProfile(conn.requesterId);
      if (userWithProfile) {
        connectionsWithUsers.push({
          ...conn,
          user: userWithProfile,
        });
      }
    }

    return connectionsWithUsers;
  }

  async getPendingSentConnections(userId: string): Promise<ConnectionWithUser[]> {
    const pendingConnections = await db
      .select()
      .from(connections)
      .where(
        and(
          eq(connections.requesterId, userId),
          eq(connections.status, 'pending')
        )
      );

    const connectionsWithUsers: ConnectionWithUser[] = [];
    for (const conn of pendingConnections) {
      const userWithProfile = await this.getUserWithProfile(conn.receiverId);
      if (userWithProfile) {
        connectionsWithUsers.push({
          ...conn,
          user: userWithProfile,
        });
      }
    }

    return connectionsWithUsers;
  }

  async getMutualConnectionsCount(userId1: string, userId2: string): Promise<number> {
    // Get all connections for user1
    const user1Connections = await db
      .select({ userId: connections.requesterId, otherUserId: connections.receiverId })
      .from(connections)
      .where(
        and(
          or(
            eq(connections.requesterId, userId1),
            eq(connections.receiverId, userId1)
          ),
          eq(connections.status, 'accepted')
        )
      );

    // Get IDs of all user1's connections
    const user1ConnectedIds = new Set(
      user1Connections.map(c => 
        c.userId === userId1 ? c.otherUserId : c.userId
      )
    );

    // Get all connections for user2
    const user2Connections = await db
      .select({ userId: connections.requesterId, otherUserId: connections.receiverId })
      .from(connections)
      .where(
        and(
          or(
            eq(connections.requesterId, userId2),
            eq(connections.receiverId, userId2)
          ),
          eq(connections.status, 'accepted')
        )
      );

    // Get IDs of all user2's connections
    const user2ConnectedIds = new Set(
      user2Connections.map(c => 
        c.userId === userId2 ? c.otherUserId : c.userId
      )
    );

    // Count mutual connections
    let mutualCount = 0;
    for (const id of Array.from(user1ConnectedIds)) {
      if (user2ConnectedIds.has(id)) {
        mutualCount++;
      }
    }

    return mutualCount;
  }

  // Message operations
  async sendMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(messageData)
      .returning();
    
    // Update sender's last activity timestamp
    await db
      .update(profiles)
      .set({ lastActivityAt: new Date() })
      .where(eq(profiles.userId, messageData.senderId));
    
    return message;
  }

  async getMessagesBetweenUsers(
    userId1: string,
    userId2: string,
    limit: number = 50
  ): Promise<Message[]> {
    const messageList = await db
      .select()
      .from(messages)
      .where(
        or(
          and(
            eq(messages.senderId, userId1),
            eq(messages.receiverId, userId2)
          ),
          and(
            eq(messages.senderId, userId2),
            eq(messages.receiverId, userId1)
          )
        )
      )
      .orderBy(desc(messages.createdAt))
      .limit(limit);

    return messageList.reverse();
  }

  async markMessagesAsRead(senderId: string, receiverId: string): Promise<void> {
    await db
      .update(messages)
      .set({ read: true })
      .where(
        and(
          eq(messages.senderId, senderId),
          eq(messages.receiverId, receiverId),
          eq(messages.read, false)
        )
      );
  }

  async getConversations(userId: string): Promise<ConversationPreview[]> {
    // Get all unique users the current user has messaged with
    const sentMessages = await db
      .select({ otherUserId: messages.receiverId })
      .from(messages)
      .where(eq(messages.senderId, userId))
      .groupBy(messages.receiverId);

    const receivedMessages = await db
      .select({ otherUserId: messages.senderId })
      .from(messages)
      .where(eq(messages.receiverId, userId))
      .groupBy(messages.senderId);

    const otherUserIds = new Set([
      ...sentMessages.map(m => m.otherUserId),
      ...receivedMessages.map(m => m.otherUserId),
    ]);

    const conversations: ConversationPreview[] = [];

    for (const otherUserId of Array.from(otherUserIds)) {
      const [lastMessage] = await db
        .select()
        .from(messages)
        .where(
          or(
            and(
              eq(messages.senderId, userId),
              eq(messages.receiverId, otherUserId)
            ),
            and(
              eq(messages.senderId, otherUserId),
              eq(messages.receiverId, userId)
            )
          )
        )
        .orderBy(desc(messages.createdAt))
        .limit(1);

      if (!lastMessage) continue;

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(messages)
        .where(
          and(
            eq(messages.senderId, otherUserId),
            eq(messages.receiverId, userId),
            eq(messages.read, false)
          )
        );

      const otherUser = await this.getUserWithProfile(otherUserId);
      if (!otherUser || !otherUser.profile) continue;

      // Skip conversations with blocked users (mutual blocking check)
      const isBlocked = await this.isUserBlocked(userId, otherUserId);
      if (isBlocked) continue;

      // Get conversation metadata
      const [metadata] = await db
        .select()
        .from(conversationMetadata)
        .where(
          and(
            eq(conversationMetadata.userId, userId),
            eq(conversationMetadata.otherUserId, otherUserId)
          )
        )
        .limit(1);

      // Skip deleted conversations
      if (metadata?.isDeleted) continue;

      conversations.push({
        userId: otherUserId,
        userName: otherUser.profile.name,
        userPhoto: otherUser.profile.photo || '',
        lastMessage: lastMessage.content,
        lastMessageTime: lastMessage.createdAt,
        unreadCount: count,
        isOnline: otherUser.isOnline || false,
        isPinned: metadata?.isPinned || false,
        isMuted: metadata?.isMuted || false,
      });
    }

    // Sort pinned conversations first, then by most recent message
    conversations.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
    });

    return conversations;
  }

  async getUnreadCount(userId: string): Promise<number> {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(messages)
      .where(
        and(
          eq(messages.receiverId, userId),
          eq(messages.read, false)
        )
      );
    return count;
  }

  // Message request operations
  async createMessageRequest(requestData: InsertMessageRequest): Promise<MessageRequest> {
    const [request] = await db
      .insert(messageRequests)
      .values(requestData)
      .returning();
    return request;
  }

  async getReceivedMessageRequests(userId: string): Promise<MessageRequestWithUser[]> {
    const requests = await db
      .select()
      .from(messageRequests)
      .where(
        and(
          eq(messageRequests.receiverId, userId),
          eq(messageRequests.status, 'pending')
        )
      )
      .orderBy(desc(messageRequests.createdAt));

    const requestsWithUsers: MessageRequestWithUser[] = [];
    for (const request of requests) {
      const senderUser = await this.getUserWithProfile(request.senderId);
      const receiverUser = await this.getUserWithProfile(request.receiverId);
      
      if (senderUser?.profile && receiverUser?.profile) {
        requestsWithUsers.push({
          ...request,
          sender: {
            id: senderUser.id,
            name: senderUser.profile.name,
            photo: senderUser.profile.photo || '',
          },
          receiver: {
            id: receiverUser.id,
            name: receiverUser.profile.name,
            photo: receiverUser.profile.photo || '',
          },
        });
      }
    }
    return requestsWithUsers;
  }

  async getSentMessageRequests(userId: string): Promise<MessageRequestWithUser[]> {
    const requests = await db
      .select()
      .from(messageRequests)
      .where(
        and(
          eq(messageRequests.senderId, userId),
          eq(messageRequests.status, 'pending')
        )
      )
      .orderBy(desc(messageRequests.createdAt));

    const requestsWithUsers: MessageRequestWithUser[] = [];
    for (const request of requests) {
      const senderUser = await this.getUserWithProfile(request.senderId);
      const receiverUser = await this.getUserWithProfile(request.receiverId);
      
      if (senderUser?.profile && receiverUser?.profile) {
        requestsWithUsers.push({
          ...request,
          sender: {
            id: senderUser.id,
            name: senderUser.profile.name,
            photo: senderUser.profile.photo || '',
          },
          receiver: {
            id: receiverUser.id,
            name: receiverUser.profile.name,
            photo: receiverUser.profile.photo || '',
          },
        });
      }
    }
    return requestsWithUsers;
  }

  async acceptMessageRequest(requestId: number): Promise<MessageRequest | undefined> {
    const [request] = await db
      .update(messageRequests)
      .set({ status: 'accepted', updatedAt: new Date() })
      .where(eq(messageRequests.id, requestId))
      .returning();
    return request;
  }

  async rejectMessageRequest(requestId: number): Promise<void> {
    await db
      .update(messageRequests)
      .set({ status: 'rejected', updatedAt: new Date() })
      .where(eq(messageRequests.id, requestId));
  }

  async getMessageRequestBetweenUsers(senderId: string, receiverId: string): Promise<MessageRequest | undefined> {
    const [request] = await db
      .select()
      .from(messageRequests)
      .where(
        and(
          eq(messageRequests.senderId, senderId),
          eq(messageRequests.receiverId, receiverId),
          eq(messageRequests.status, 'pending')
        )
      )
      .limit(1);
    return request;
  }

  // Conversation metadata operations
  async getConversationMetadata(userId: string, otherUserId: string): Promise<ConversationMetadata | undefined> {
    const [metadata] = await db
      .select()
      .from(conversationMetadata)
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      )
      .limit(1);
    return metadata;
  }

  async updateConversationReadReceipts(userId: string, otherUserId: string, sendReadReceipts: boolean): Promise<void> {
    const [existing] = await db
      .select()
      .from(conversationMetadata)
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(conversationMetadata)
        .set({ sendReadReceipts, updatedAt: new Date() })
        .where(eq(conversationMetadata.id, existing.id));
    } else {
      await db.insert(conversationMetadata).values({
        userId,
        otherUserId,
        isPinned: false,
        isMuted: false,
        sendReadReceipts,
        isDeleted: false,
      });
    }
  }

  async pinConversation(userId: string, otherUserId: string): Promise<void> {
    const [existing] = await db
      .select()
      .from(conversationMetadata)
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(conversationMetadata)
        .set({ isPinned: true, updatedAt: new Date() })
        .where(eq(conversationMetadata.id, existing.id));
    } else {
      await db.insert(conversationMetadata).values({
        userId,
        otherUserId,
        isPinned: true,
        isMuted: false,
        sendReadReceipts: true,
        isDeleted: false,
      });
    }
  }

  async unpinConversation(userId: string, otherUserId: string): Promise<void> {
    await db
      .update(conversationMetadata)
      .set({ isPinned: false, updatedAt: new Date() })
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      );
  }

  async muteConversation(userId: string, otherUserId: string): Promise<void> {
    const [existing] = await db
      .select()
      .from(conversationMetadata)
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(conversationMetadata)
        .set({ isMuted: true, updatedAt: new Date() })
        .where(eq(conversationMetadata.id, existing.id));
    } else {
      await db.insert(conversationMetadata).values({
        userId,
        otherUserId,
        isPinned: false,
        isMuted: true,
        sendReadReceipts: true,
        isDeleted: false,
      });
    }
  }

  async unmuteConversation(userId: string, otherUserId: string): Promise<void> {
    await db
      .update(conversationMetadata)
      .set({ isMuted: false, updatedAt: new Date() })
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      );
  }

  async deleteConversation(userId: string, otherUserId: string): Promise<void> {
    const [existing] = await db
      .select()
      .from(conversationMetadata)
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(conversationMetadata)
        .set({ isDeleted: true, updatedAt: new Date() })
        .where(eq(conversationMetadata.id, existing.id));
    } else {
      await db.insert(conversationMetadata).values({
        userId,
        otherUserId,
        isPinned: false,
        isMuted: false,
        sendReadReceipts: true,
        isDeleted: true,
      });
    }
  }

  async getDeletedConversations(userId: string): Promise<ConversationPreview[]> {
    // Get all unique users the current user has messaged with
    const sentMessages = await db
      .select({ otherUserId: messages.receiverId })
      .from(messages)
      .where(eq(messages.senderId, userId))
      .groupBy(messages.receiverId);

    const receivedMessages = await db
      .select({ otherUserId: messages.senderId })
      .from(messages)
      .where(eq(messages.receiverId, userId))
      .groupBy(messages.senderId);

    const otherUserIds = new Set([
      ...sentMessages.map(m => m.otherUserId),
      ...receivedMessages.map(m => m.otherUserId),
    ]);

    const conversations: ConversationPreview[] = [];

    for (const otherUserId of Array.from(otherUserIds)) {
      const [metadata] = await db
        .select()
        .from(conversationMetadata)
        .where(
          and(
            eq(conversationMetadata.userId, userId),
            eq(conversationMetadata.otherUserId, otherUserId)
          )
        )
        .limit(1);

      // Only include deleted conversations
      if (!metadata?.isDeleted) continue;

      const [lastMessage] = await db
        .select()
        .from(messages)
        .where(
          or(
            and(
              eq(messages.senderId, userId),
              eq(messages.receiverId, otherUserId)
            ),
            and(
              eq(messages.senderId, otherUserId),
              eq(messages.receiverId, userId)
            )
          )
        )
        .orderBy(desc(messages.createdAt))
        .limit(1);

      if (!lastMessage) continue;

      const otherUser = await this.getUserWithProfile(otherUserId);
      if (!otherUser || !otherUser.profile) continue;

      conversations.push({
        userId: otherUserId,
        userName: otherUser.profile.name,
        userPhoto: otherUser.profile.photo || '',
        lastMessage: lastMessage.content,
        lastMessageTime: lastMessage.createdAt,
        unreadCount: 0,
        isOnline: otherUser.isOnline || false,
        isPinned: false,
        isMuted: false,
      });
    }

    // Sort by most recent message
    conversations.sort((a, b) => 
      new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );

    return conversations;
  }

  async restoreConversation(userId: string, otherUserId: string): Promise<void> {
    await db
      .update(conversationMetadata)
      .set({ isDeleted: false, updatedAt: new Date() })
      .where(
        and(
          eq(conversationMetadata.userId, userId),
          eq(conversationMetadata.otherUserId, otherUserId)
        )
      );
  }

  // Saved profiles operations
  async saveProfile(savedProfileData: InsertSavedProfile): Promise<SavedProfile> {
    const [savedProfile] = await db
      .insert(savedProfiles)
      .values(savedProfileData)
      .returning();
    return savedProfile;
  }

  async unsaveProfile(userId: string, savedUserId: string): Promise<void> {
    await db
      .delete(savedProfiles)
      .where(
        and(
          eq(savedProfiles.userId, userId),
          eq(savedProfiles.savedUserId, savedUserId)
        )
      );
  }

  async getSavedProfiles(userId: string): Promise<UserWithProfile[]> {
    const saved = await db
      .select()
      .from(savedProfiles)
      .where(eq(savedProfiles.userId, userId))
      .orderBy(desc(savedProfiles.createdAt));

    const savedUsers: UserWithProfile[] = [];
    for (const s of saved) {
      const user = await this.getUserWithProfile(s.savedUserId);
      if (user) {
        savedUsers.push(user);
      }
    }
    return savedUsers;
  }

  async isProfileSaved(userId: string, savedUserId: string): Promise<boolean> {
    const [saved] = await db
      .select()
      .from(savedProfiles)
      .where(
        and(
          eq(savedProfiles.userId, userId),
          eq(savedProfiles.savedUserId, savedUserId)
        )
      )
      .limit(1);
    return !!saved;
  }

  // Blocked users operations
  async blockUser(blockedUserData: InsertBlockedUser): Promise<BlockedUser> {
    const [blockedUser] = await db
      .insert(blockedUsers)
      .values(blockedUserData)
      .returning();
    return blockedUser;
  }

  async unblockUser(userId: string, blockedUserId: string): Promise<void> {
    await db
      .delete(blockedUsers)
      .where(
        and(
          eq(blockedUsers.userId, userId),
          eq(blockedUsers.blockedUserId, blockedUserId)
        )
      );
  }

  async getBlockedUsers(userId: string): Promise<UserWithProfile[]> {
    const blocked = await db
      .select()
      .from(blockedUsers)
      .where(eq(blockedUsers.userId, userId))
      .orderBy(desc(blockedUsers.createdAt));

    const blockedUsersList: UserWithProfile[] = [];
    for (const b of blocked) {
      const user = await this.getUserWithProfile(b.blockedUserId);
      if (user) {
        blockedUsersList.push(user);
      }
    }
    return blockedUsersList;
  }

  async isUserBlocked(userId: string, blockedUserId: string): Promise<boolean> {
    // Check if either user has blocked the other (mutual blocking)
    const [blocked] = await db
      .select()
      .from(blockedUsers)
      .where(
        or(
          and(
            eq(blockedUsers.userId, userId),
            eq(blockedUsers.blockedUserId, blockedUserId)
          ),
          and(
            eq(blockedUsers.userId, blockedUserId),
            eq(blockedUsers.blockedUserId, userId)
          )
        )
      )
      .limit(1);
    return !!blocked;
  }

  // Report operations
  async createReport(reportData: InsertReport): Promise<Report> {
    const [report] = await db
      .insert(reports)
      .values(reportData)
      .returning();
    return report;
  }

  async getReportsByReporter(reporterId: string): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(eq(reports.reporterId, reporterId))
      .orderBy(desc(reports.createdAt));
  }

  // Feedback operations
  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const [feedbackItem] = await db
      .insert(feedback)
      .values(feedbackData)
      .returning();
    return feedbackItem;
  }

  async getAllFeedback(): Promise<any[]> {
    const allFeedback = await db.select().from(feedback).orderBy(desc(feedback.createdAt));
    
    // Get user details for each feedback
    const feedbackWithUsers = await Promise.all(
      allFeedback.map(async (item) => {
        const user = await this.getUserWithProfile(item.userId);
        return {
          ...item,
          user,
        };
      })
    );
    
    return feedbackWithUsers;
  }

  async updateFeedbackStatus(feedbackId: number, status: string): Promise<void> {
    await db
      .update(feedback)
      .set({ status })
      .where(eq(feedback.id, feedbackId));
  }

  // Event operations
  async createEvent(eventData: InsertEvent): Promise<Event> {
    const [event] = await db
      .insert(events)
      .values({
        ...eventData,
        startTime: new Date(eventData.startTime),
        endTime: new Date(eventData.endTime),
      })
      .returning();
    return event;
  }

  async getNearbyEvents(
    latitude: number,
    longitude: number,
    maxDistanceFeet: number
  ): Promise<EventWithCreator[]> {
    const earthRadiusFeet = 20902230;
    
    const nearbyEvents = await db
      .select({
        event: events,
        creatorProfile: profiles,
      })
      .from(events)
      .leftJoin(profiles, eq(events.creatorId, profiles.userId))
      .where(
        sql`(
          ${earthRadiusFeet} * 
          acos(
            cos(radians(${latitude})) * 
            cos(radians(${events.latitude})) * 
            cos(radians(${events.longitude}) - radians(${longitude})) + 
            sin(radians(${latitude})) * 
            sin(radians(${events.latitude}))
          )
        ) <= ${maxDistanceFeet}`
      )
      .orderBy(asc(events.startTime));
    
    return nearbyEvents.map(row => ({
      ...row.event,
      creatorName: row.creatorProfile?.name || 'Unknown User',
    }));
  }

  async getEvent(eventId: number): Promise<Event | undefined> {
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, eventId));
    return event;
  }

  async updateEvent(eventId: number, eventData: Partial<InsertEvent>): Promise<Event | undefined> {
    const updateData: any = { ...eventData, updatedAt: new Date() };
    if (eventData.startTime) {
      updateData.startTime = new Date(eventData.startTime);
    }
    if (eventData.endTime) {
      updateData.endTime = new Date(eventData.endTime);
    }
    
    const [event] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, eventId))
      .returning();
    return event;
  }

  async deleteEvent(eventId: number): Promise<void> {
    await db.delete(events).where(eq(events.id, eventId));
  }

  // Event attendee operations
  async addEventAttendee(attendeeData: InsertEventAttendee): Promise<EventAttendee> {
    const [attendee] = await db
      .insert(eventAttendees)
      .values(attendeeData)
      .returning();
    return attendee;
  }

  async removeEventAttendee(eventId: number, userId: string): Promise<void> {
    await db
      .delete(eventAttendees)
      .where(
        and(
          eq(eventAttendees.eventId, eventId),
          eq(eventAttendees.userId, userId)
        )
      );
  }

  async getEventAttendees(eventId: number): Promise<EventAttendee[]> {
    return await db
      .select()
      .from(eventAttendees)
      .where(eq(eventAttendees.eventId, eventId));
  }

  async getUserEventStatus(eventId: number, userId: string): Promise<EventAttendee | undefined> {
    const [attendee] = await db
      .select()
      .from(eventAttendees)
      .where(
        and(
          eq(eventAttendees.eventId, eventId),
          eq(eventAttendees.userId, userId)
        )
      )
      .limit(1);
    return attendee;
  }

  // Admin operations
  async getUserRole(userId: string): Promise<string> {
    const [userRole] = await db
      .select()
      .from(userRoles)
      .where(eq(userRoles.userId, userId))
      .limit(1);
    
    return userRole?.role || "user";
  }

  async setUserRole(userId: string, role: string): Promise<void> {
    const existing = await db
      .select()
      .from(userRoles)
      .where(eq(userRoles.userId, userId))
      .limit(1);
    
    if (existing.length > 0) {
      await db
        .update(userRoles)
        .set({ role })
        .where(eq(userRoles.userId, userId));
    } else {
      await db
        .insert(userRoles)
        .values({ userId, role });
    }
  }

  async getAllReports(): Promise<any[]> {
    const allReports = await db.select().from(reports);
    
    // Get user details for each report
    const reportsWithUsers = await Promise.all(
      allReports.map(async (report) => {
        const reporter = await this.getUserWithProfile(report.reporterId);
        const reportedUser = await this.getUserWithProfile(report.reportedUserId);
        return {
          ...report,
          reporter,
          reportedUser,
        };
      })
    );
    
    return reportsWithUsers;
  }

  async getAllUsersWithProfiles(): Promise<UserWithProfile[]> {
    const allUsers = await db.select().from(users);
    
    const usersWithProfiles = await Promise.all(
      allUsers.map(async (user) => {
        const profile = await this.getProfile(user.id);
        return {
          ...user,
          profile: profile || null,
        };
      })
    );
    
    return usersWithProfiles;
  }

  async getAnalytics(): Promise<any> {
    // Get counts
    const allUsers = await db.select().from(users);
    const allConnections = await db.select().from(connections).where(eq(connections.status, 'accepted'));
    const allMessages = await db.select().from(messages);
    const allEvents = await db.select().from(events);
    const allReports = await db.select().from(reports);
    
    // Calculate active users (users with location update in last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const allProfiles = await db.select().from(profiles);
    const activeUsers = allProfiles.filter(p => p.lastActivityAt && new Date(p.lastActivityAt) > oneDayAgo);
    
    // Calculate new users today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newUsers = allUsers.filter(u => u.createdAt && new Date(u.createdAt) >= today);
    
    return {
      totalUsers: allUsers.length,
      activeUsers: activeUsers.length,
      newUsers: newUsers.length,
      totalConnections: allConnections.length,
      totalMessages: allMessages.length,
      totalEvents: allEvents.length,
      totalReports: allReports.length,
      reportsOpened: allReports.filter(r => r.status === 'pending').length,
      reportsClosed: allReports.filter(r => r.status === 'resolved').length,
      bannedUsers: 0, // TODO: Implement when user banning is added
    };
  }

  async updateReportStatus(reportId: number, status: string): Promise<void> {
    await db
      .update(reports)
      .set({ status })
      .where(eq(reports.id, reportId));
  }

  // Subscription operations
  async getSubscription(userId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);
    return subscription;
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [newSubscription] = await db
      .insert(subscriptions)
      .values(subscription)
      .returning();
    return newSubscription;
  }

  async updateSubscription(userId: string, updates: Partial<InsertSubscription>): Promise<void> {
    await db
      .update(subscriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(subscriptions.userId, userId));
  }

  async deleteSubscription(userId: string): Promise<void> {
    await db
      .delete(subscriptions)
      .where(eq(subscriptions.userId, userId));
  }

  async getAllPremiumUsers(): Promise<any[]> {
    const allSubscriptions = await db.select().from(subscriptions);
    
    const usersWithSubscriptions = await Promise.all(
      allSubscriptions.map(async (subscription) => {
        const user = await this.getUserWithProfile(subscription.userId);
        return {
          ...user,
          subscription,
        };
      })
    );
    
    return usersWithSubscriptions;
  }

  async getRevenueStats(): Promise<{ monthlyRevenue: number; activeSubscriptions: number }> {
    const activeSubscriptions = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.status, 'active'));
    
    // Calculate monthly revenue
    const monthlyRevenue = activeSubscriptions.reduce((total, sub) => {
      if (sub.billingCycle === 'monthly') {
        return total + (sub.amount || 0);
      } else if (sub.billingCycle === 'weekly') {
        // Convert weekly to monthly (4.33 weeks per month)
        return total + ((sub.amount || 0) * 4.33);
      }
      return total;
    }, 0);
    
    return {
      monthlyRevenue: Math.round(monthlyRevenue * 100) / 100,
      activeSubscriptions: activeSubscriptions.length,
    };
  }

  // School account operations
  async getSchoolAccounts(): Promise<any[]> {
    const allProfiles = await db
      .select()
      .from(profiles)
      .where(eq(profiles.isStudentVerified, true));
    
    const schoolAccounts = await Promise.all(
      allProfiles.map(async (profile) => {
        const user = await this.getUser(profile.userId);
        return {
          userId: profile.userId,
          name: profile.name,
          username: profile.username,
          schoolEmail: profile.schoolEmail,
          schoolName: profile.schoolName,
          phoneNumber: profile.phoneNumber,
          userEmail: user?.email,
          verifiedAt: profile.updatedAt,
        };
      })
    );
    
    return schoolAccounts;
  }

  // User action operations (bans, warnings)
  async getActiveBan(userId: string): Promise<UserAction | undefined> {
    const [action] = await db
      .select()
      .from(userActions)
      .where(
        and(
          eq(userActions.userId, userId),
          eq(userActions.isActive, true),
          or(
            eq(userActions.actionType, 'temp_ban'),
            eq(userActions.actionType, 'perm_ban')
          )
        )
      )
      .orderBy(desc(userActions.createdAt))
      .limit(1);
    
    if (!action) return undefined;
    
    // Check if temp ban has expired
    if (action.actionType === 'temp_ban' && action.expiresAt && new Date() > action.expiresAt) {
      await db
        .update(userActions)
        .set({ isActive: false })
        .where(eq(userActions.id, action.id));
      return undefined;
    }
    
    return action;
  }

  async banUser(action: InsertUserAction): Promise<UserAction> {
    // Deactivate any existing active bans first
    await db
      .update(userActions)
      .set({ isActive: false })
      .where(
        and(
          eq(userActions.userId, action.userId),
          eq(userActions.isActive, true)
        )
      );

    // Create new ban/warning
    const [newAction] = await db
      .insert(userActions)
      .values(action)
      .returning();
    
    return newAction;
  }

  async unbanUser(userId: string, moderatorId: string): Promise<void> {
    // Deactivate all active bans
    await db
      .update(userActions)
      .set({ isActive: false })
      .where(
        and(
          eq(userActions.userId, userId),
          eq(userActions.isActive, true)
        )
      );

    // Create unbanned action
    await db.insert(userActions).values({
      userId,
      moderatorId,
      actionType: 'unbanned',
      reason: 'Ban removed by moderator',
      isActive: true,
    });
  }

  async getUserActions(userId: string): Promise<UserAction[]> {
    return await db
      .select()
      .from(userActions)
      .where(eq(userActions.userId, userId))
      .orderBy(desc(userActions.createdAt));
  }

  // Audit log operations
  async getAuditLogs(limit: number = 100): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [auditLog] = await db
      .insert(auditLogs)
      .values(log)
      .returning();
    
    return auditLog;
  }
}

export const storage = new DatabaseStorage();
