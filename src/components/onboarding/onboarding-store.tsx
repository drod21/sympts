import React, { createContext, useState } from "react";

import type { OnboardingCheckInResult } from "@/constants/onboarding-data";

interface OnboardingContextValue {
  hasCompletedOnboarding: boolean;
  lastCheckIn: OnboardingCheckInResult | null;
  completeOnboarding: (result: OnboardingCheckInResult | null) => void;
  resetOnboarding: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [lastCheckIn, setLastCheckIn] = useState<OnboardingCheckInResult | null>(null);

  function completeOnboarding(result: OnboardingCheckInResult | null) {
    setLastCheckIn(result);
    setHasCompletedOnboarding(true);
  }

  function resetOnboarding() {
    setHasCompletedOnboarding(false);
  }

  return (
    <OnboardingContext
      value={{
        hasCompletedOnboarding,
        lastCheckIn,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </OnboardingContext>
  );
}

export function useOnboarding() {
  const ctx = React.use(OnboardingContext);
  if (!ctx) {
    throw new Error("useOnboarding must be used inside OnboardingProvider");
  }
  return ctx;
}
