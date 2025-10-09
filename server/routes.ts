import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertProfileSchema, insertLocationSchema, insertConnectionSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";
import { sendVerificationCode, verifyCode } from "./twilio";

// WebSocket connection tracking
const userSockets = new Map<string, WebSocket>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  // Profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  app.post('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const verifiedPhoneNumber = (req.session as any).verifiedPhoneNumber;
      
      // Ensure phone number is verified
      if (!verifiedPhoneNumber) {
        return res.status(400).json({ message: "Phone number must be verified before creating profile" });
      }
      
      // Ensure submitted phone matches verified phone
      if (req.body.phoneNumber !== verifiedPhoneNumber) {
        return res.status(400).json({ message: "Phone number does not match verified number" });
      }
      
      const profileData = insertProfileSchema.parse({
        ...req.body,
        userId,
        phoneNumber: verifiedPhoneNumber,
      });
      
      const profile = await storage.createProfile(profileData);
      
      // Mark phone as verified in profile
      await storage.updateProfile({
        userId,
        phoneVerified: true,
      });
      
      // Clear verified phone from session
      delete (req.session as any).verifiedPhoneNumber;
      
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  app.patch('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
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

  // Phone verification routes (authenticated)
  app.post('/api/verify/send', isAuthenticated, async (req: any, res) => {
    try {
      const { phoneNumber } = req.body;
      const userId = req.user.claims.sub;
      
      if (!phoneNumber) {
        return res.status(400).json({ message: "Phone number is required" });
      }
      
      await sendVerificationCode(userId, phoneNumber);
      res.json({ message: "Verification code sent" });
    } catch (error: any) {
      console.error("Error sending verification code:", error);
      res.status(500).json({ message: error.message || "Failed to send verification code" });
    }
  });

  app.post('/api/verify/check', isAuthenticated, async (req: any, res) => {
    try {
      const { code } = req.body;
      const userId = req.user.claims.sub;
      
      if (!code) {
        return res.status(400).json({ message: "Verification code is required" });
      }
      
      const result = verifyCode(userId, code);
      
      if (result.verified) {
        // Store verified phone number in session for profile creation
        (req.session as any).verifiedPhoneNumber = result.phoneNumber;
        res.json({ verified: true, phoneNumber: result.phoneNumber });
      } else {
        res.status(400).json({ verified: false, message: "Invalid or expired code" });
      }
    } catch (error) {
      console.error("Error verifying code:", error);
      res.status(500).json({ message: "Failed to verify code" });
    }
  });

  app.get('/api/profile/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const currentUserId = req.user.claims.sub;
      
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

  // Location routes
  app.post('/api/location', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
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
      const userId = req.user.claims.sub;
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
      
      // Filter out current user and users without profiles
      const filteredUsers = nearbyUsers.filter(u => u.id !== userId && u.profile);
      
      // Get mutual connections for each user
      for (const user of filteredUsers) {
        const mutualCount = await storage.getMutualConnectionsCount(userId, user.id);
        user.mutualConnections = mutualCount;
      }
      
      res.json(filteredUsers);
    } catch (error) {
      console.error("Error fetching nearby users:", error);
      res.status(500).json({ message: "Failed to fetch nearby users" });
    }
  });

  // Connection routes
  app.post('/api/connections', isAuthenticated, async (req: any, res) => {
    try {
      const requesterId = req.user.claims.sub;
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
      
      if (!['accepted', 'declined', 'blocked'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const connection = await storage.updateConnectionStatus(parseInt(id), status);
      
      if (!connection) {
        return res.status(404).json({ message: "Connection not found" });
      }
      
      res.json(connection);
    } catch (error) {
      console.error("Error updating connection:", error);
      res.status(500).json({ message: "Failed to update connection" });
    }
  });

  app.get('/api/connections', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const connections = await storage.getAcceptedConnections(userId);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching connections:", error);
      res.status(500).json({ message: "Failed to fetch connections" });
    }
  });

  app.get('/api/connections/pending-received', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const connections = await storage.getPendingReceivedConnections(userId);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching pending connections:", error);
      res.status(500).json({ message: "Failed to fetch pending connections" });
    }
  });

  app.get('/api/connections/pending-sent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const connections = await storage.getPendingSentConnections(userId);
      res.json(connections);
    } catch (error) {
      console.error("Error fetching sent connections:", error);
      res.status(500).json({ message: "Failed to fetch sent connections" });
    }
  });

  // Message routes
  app.get('/api/messages/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
      const senderId = req.user.claims.sub;
      
      const messageData = insertMessageSchema.parse({
        ...req.body,
        senderId,
      });
      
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
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.get('/api/messages/unread/count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const count = await storage.getUnreadCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      res.status(500).json({ message: "Failed to fetch unread count" });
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
