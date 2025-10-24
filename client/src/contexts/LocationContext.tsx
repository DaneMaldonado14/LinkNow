import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface LocationContextType {
  currentLocation: { latitude: number; longitude: number } | null;
  locationError: string | null;
  locationEnabled: boolean;
  updateLocation: () => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const currentUser = user as any;
  
  // Get location enabled state from user profile (single source of truth)
  const locationEnabled = currentUser?.profile?.locationEnabled ?? false;
  
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const updateLocation = async () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };

        setCurrentLocation(location);
        setLocationError(null);

        // Send location to backend if authenticated
        if (isAuthenticated) {
          try {
            await apiRequest("POST", "/api/location", location);
          } catch (error) {
            console.error("Failed to update location:", error);
          }
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        setLocationError(error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  useEffect(() => {
    // Only track location if user is authenticated AND has location enabled in profile
    if (!isAuthenticated || !locationEnabled) {
      // Stop tracking if running
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        console.log("Location tracking stopped");
      }
      return;
    }

    console.log("Location tracking started");
    
    // Update location immediately
    updateLocation();

    // Then update every 30 seconds
    intervalRef.current = setInterval(updateLocation, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isAuthenticated, locationEnabled]);

  return (
    <LocationContext.Provider
      value={{
        currentLocation,
        locationError,
        locationEnabled,
        updateLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error("useLocationContext must be used within a LocationProvider");
  }
  return context;
}
