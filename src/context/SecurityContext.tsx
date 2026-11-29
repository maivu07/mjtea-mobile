import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { STORAGE_KEYS } from '@/constants/store';

interface SecurityContextValue {
  loaded: boolean;
  faceIdEnabled: boolean;
  unlocked: boolean;
  setFaceIdEnabled: (enabled: boolean) => void;
  setUnlocked: (unlocked: boolean) => void;
}

const SecurityContext = createContext<SecurityContextValue | null>(null);

export function SecurityProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [faceIdEnabled, setFaceIdState] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.faceId)
      .then((saved) => setFaceIdState(saved === 'true'))
      .finally(() => setLoaded(true));
  }, []);

  const setFaceIdEnabled = (enabled: boolean) => {
    setFaceIdState(enabled);
    if (enabled) setUnlocked(true);
    AsyncStorage.setItem(STORAGE_KEYS.faceId, String(enabled));
  };

  return (
    <SecurityContext.Provider
      value={{ loaded, faceIdEnabled, unlocked, setFaceIdEnabled, setUnlocked }}>
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const context = useContext(SecurityContext);
  if (!context) throw new Error('useSecurity must be used inside SecurityProvider');
  return context;
}
