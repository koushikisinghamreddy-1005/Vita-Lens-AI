import React, { createContext, useContext, useState, useEffect } from 'react';
import { storage } from '../utils/storage';
import { useAuth } from '@clerk/expo';

interface OnboardingContextType {
  isOnboarded: boolean | null;
  setIsOnboarded: (value: boolean) => void;
  checkOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnboarded, setIsOnboardedState] = useState<boolean | null>(null);
  const { userId, isSignedIn } = useAuth();

  const checkOnboarding = async () => {
    if (!userId) {
      setIsOnboardedState(false);
      return;
    }
    try {
      const status = await storage.getItem(`hasCompletedOnboarding_${userId}`);
      setIsOnboardedState(status === 'true');
    } catch (err) {
      console.error('[OnboardingContext] Error checking onboarding:', err);
      setIsOnboardedState(false);
    }
  };

  const setIsOnboarded = (value: boolean) => {
    setIsOnboardedState(value);
  };

  useEffect(() => {
    if (isSignedIn) {
      checkOnboarding();
    } else {
      setIsOnboardedState(null);
    }
  }, [isSignedIn, userId]);

  return (
    <OnboardingContext.Provider value={{ isOnboarded, setIsOnboarded, checkOnboarding }}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};
