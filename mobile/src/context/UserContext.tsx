import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthState, registerDevice, isAuthenticated } from '../services/auth.service';
import { getSubscriptionStatus, SubscriptionStatus } from '../services/subscription.service';
// import { initializePurchases } from '../services/revenuecat.service'; // Disabled for Expo Go testing

interface UserContextType {
  auth: AuthState | null;
  subscription: SubscriptionStatus | null;
  loading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  updateAuth: (auth: AuthState) => void;
  refreshSubscription: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initialize = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if already authenticated
      const authenticated = await isAuthenticated();

      if (!authenticated) {
        // Register device
        const authState = await registerDevice();
        setAuth(authState);
        
        // Initialize RevenueCat (disabled for Expo Go)
        // await initializePurchases(authState.userId);
      } else {
        // Fetch subscription status to get current state
        const subStatus = await getSubscriptionStatus();
        setSubscription(subStatus);
        
        // Reconstruct auth state (simplified)
        // In production, you might want to validate token or refetch user data
      }

      // Fetch subscription status
      await refreshSubscription();
    } catch (err: any) {
      console.error('Initialization error:', err);
      setError(err.message || 'Failed to initialize');
    } finally {
      setLoading(false);
    }
  };

  const updateAuth = (newAuth: AuthState) => {
    setAuth(newAuth);
    // initializePurchases(newAuth.userId); // Disabled for Expo Go
  };

  const refreshSubscription = async () => {
    try {
      const subStatus = await getSubscriptionStatus();
      setSubscription(subStatus);
      
      // Update auth tier if available
      if (auth) {
        setAuth({ ...auth, tier: subStatus.tier });
      }
    } catch (err) {
      console.error('Error refreshing subscription:', err);
    }
  };

  useEffect(() => {
    initialize();
  }, []);

  return (
    <UserContext.Provider
      value={{
        auth,
        subscription,
        loading,
        error,
        initialize,
        updateAuth,
        refreshSubscription,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
