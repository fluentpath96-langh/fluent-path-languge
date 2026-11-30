import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface UrduContextType {
  isUrduEnabled: boolean;
  toggleUrdu: () => void;
  setUrduEnabled: (enabled: boolean) => void;
}

const URDU_STORAGE_KEY = 'deutschflow_urdu_enabled';

// In-memory fallback if localStorage is blocked/unavailable
let inMemoryUrduState = false;

function getStoredUrduState(): boolean {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(URDU_STORAGE_KEY);
      if (saved !== null) {
        return saved === 'true';
      }
    }
  } catch (err) {
    console.warn('[UrduContext] localStorage unavailable, using memory store:', err);
  }
  return inMemoryUrduState;
}

function setStoredUrduState(enabled: boolean): void {
  inMemoryUrduState = enabled;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(URDU_STORAGE_KEY, String(enabled));
    }
  } catch (err) {
    console.warn('[UrduContext] Failed to persist to localStorage:', err);
  }
}

const UrduContext = createContext<UrduContextType>({
  isUrduEnabled: false,
  toggleUrdu: () => {},
  setUrduEnabled: () => {},
});

export const UrduProvider = ({ children }: { children: ReactNode }) => {
  const [isUrduEnabled, setIsUrduEnabledState] = useState<boolean>(() => getStoredUrduState());

  const setUrduEnabled = (enabled: boolean) => {
    setIsUrduEnabledState(enabled);
    setStoredUrduState(enabled);
  };

  const toggleUrdu = () => {
    setUrduEnabled(!isUrduEnabled);
  };

  // Synchronize state across tabs if needed
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === URDU_STORAGE_KEY && e.newValue !== null) {
        setIsUrduEnabledState(e.newValue === 'true');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <UrduContext.Provider value={{ isUrduEnabled, toggleUrdu, setUrduEnabled }}>
      {children}
    </UrduContext.Provider>
  );
};

export const useUrdu = (): UrduContextType => {
  return useContext(UrduContext);
};
