import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadInventory,
  loadStoredUser,
  saveInventory,
  saveStoredUser,
} from '../services/storageService';
import { InventoryItem, UserProfile } from '../types';

interface AppStateContextValue {
  user: UserProfile | null;
  inventory: InventoryItem[];
  isHydrated: boolean;
  authModalVisible: boolean;
  profileModalVisible: boolean;
  openAuthOrProfile: () => void;
  closeAuthModal: () => void;
  closeProfileModal: () => void;
  loginDemoUser: (params: {
    email: string;
    displayName?: string;
    provider: 'google' | 'email';
  }) => Promise<void>;
  logoutUser: () => Promise<void>;
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'capturedAt'>) => Promise<InventoryItem>;
  removeInventoryItem: (id: string) => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

function formatEmailPrefix(email: string): string {
  const prefix = email.split('@')[0]?.trim();
  if (!prefix) return 'Field Explorer';
  return prefix
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [storedUser, storedInventory] = await Promise.all([
        loadStoredUser(),
        loadInventory(),
      ]);
      if (!mounted) return;
      setUser(storedUser);
      setInventory(storedInventory);
      setIsHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const openAuthOrProfile = useCallback(() => {
    if (user) {
      setProfileModalVisible(true);
    } else {
      setAuthModalVisible(true);
    }
  }, [user]);

  const closeAuthModal = useCallback(() => {
    setAuthModalVisible(false);
  }, []);

  const closeProfileModal = useCallback(() => {
    setProfileModalVisible(false);
  }, []);

  const loginDemoUser = useCallback(
    async ({
      email,
      displayName,
      provider,
    }: {
      email: string;
      displayName?: string;
      provider: 'google' | 'email';
    }) => {
      const cleanEmail = email.trim().toLowerCase() || 'explorer@bioquest.app';
      const resolvedName = displayName?.trim() || formatEmailPrefix(cleanEmail);
      const profile: UserProfile = {
        id: `explorer_${Date.now()}`,
        displayName: resolvedName,
        email: cleanEmail,
        provider,
        level: 12,
        xp: 740,
        xpToNextLevel: 1000,
        createdAt: new Date().toISOString(),
      };
      setUser(profile);
      await saveStoredUser(profile);
      setAuthModalVisible(false);
    },
    []
  );

  const logoutUser = useCallback(async () => {
    setUser(null);
    await saveStoredUser(null);
    setProfileModalVisible(false);
  }, []);

  const addInventoryItem = useCallback(
    async (item: Omit<InventoryItem, 'id' | 'capturedAt'>): Promise<InventoryItem> => {
      const newEntry: InventoryItem = {
        ...item,
        id: `spec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        capturedAt: new Date().toISOString(),
      };
      setInventory((prev) => {
        const next = [newEntry, ...prev];
        void saveInventory(next);
        return next;
      });
      return newEntry;
    },
    []
  );

  const removeInventoryItem = useCallback(async (id: string) => {
    setInventory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      void saveInventory(next);
      return next;
    });
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        user,
        inventory,
        isHydrated,
        authModalVisible,
        profileModalVisible,
        openAuthOrProfile,
        closeAuthModal,
        closeProfileModal,
        loginDemoUser,
        logoutUser,
        addInventoryItem,
        removeInventoryItem,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
