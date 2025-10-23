import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  // If there's an error (not just 401), treat as not authenticated
  // This prevents infinite loading on server errors
  if (error) {
    return {
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error,
    };
  }

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error: null,
  };
}
