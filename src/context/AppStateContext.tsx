import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  buildFallbackBiologicalFeatures,
  buildFallbackNomenclature,
  buildFallbackTaxonomy,
} from '../services/classifierService';
import {
  BiologicalFeatures,
  ClassificationSource,
  InventoryItem,
  NomenclatureInfo,
  SpeciesCategory,
  TaxonomicRanks,
  UserProfile,
} from '../types';

interface ProfileRow {
  id: string;
  email: string | null;
  username: string | null;
  xp: number | null;
  level: number | null;
  avatar_url: string | null;
  frame_style: string | null;
  created_at: string | null;
}

interface SpecimenRow {
  id: string;
  user_id: string;
  common_name: string;
  scientific_name: string | null;
  category: SpeciesCategory;
  confidence: number | null;
  provider: string | null;
  capture_source: 'camera' | 'gallery' | null;
  image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  location_accuracy: number | null;
  taxonomy: TaxonomicRanks | null;
  nomenclature: NomenclatureInfo | null;
  biological_features: BiologicalFeatures | null;
  notes: string | null;
  captured_at: string;
}

interface AppStateContextValue {
  user: UserProfile | null;
  inventory: InventoryItem[];
  isHydrated: boolean;
  authModalVisible: boolean;
  profileModalVisible: boolean;
  settingsModalVisible: boolean;
  openAuthOrProfile: () => void;
  closeAuthModal: () => void;
  closeProfileModal: () => void;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;
  loginDemoUser: (params: {
    email: string;
    displayName?: string;
    provider: 'google' | 'email';
  }) => Promise<void>;
  logoutUser: () => Promise<void>;
  addInventoryItem: (
    item: Omit<InventoryItem, 'id' | 'capturedAt'>
  ) => Promise<InventoryItem>;
  removeInventoryItem: (id: string) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

const XP_PER_LEVEL = 1000;
const XP_PER_CAPTURE = 25;

function formatEmailPrefix(email: string): string {
  const prefix = email.split('@')[0]?.trim();
  if (!prefix) return 'Wild Ranger';
  return prefix
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeFrameStyle(
  raw: string | null | undefined
): UserProfile['frameStyle'] {
  if (
    raw === 'gold' ||
    raw === 'emerald' ||
    raw === 'bronze' ||
    raw === 'classic'
  ) {
    return raw;
  }
  return 'classic';
}

function mapSpecimenRowToInventoryItem(row: SpecimenRow): InventoryItem {
  const binomialName = row.scientific_name || row.common_name;
  const hasCoords =
    typeof row.latitude === 'number' &&
    Number.isFinite(row.latitude) &&
    typeof row.longitude === 'number' &&
    Number.isFinite(row.longitude);

  return {
    id: row.id,
    photoUri: row.image_url ?? '',
    commonName: row.common_name,
    binomialName,
    category: row.category,
    confidence: Math.round(row.confidence ?? 0),
    source: (row.provider as ClassificationSource) || 'Pl@ntNet (Live)',
    captureSource: row.capture_source ?? 'camera',
    capturedAt: row.captured_at,
    location: hasCoords
      ? {
          latitude: row.latitude as number,
          longitude: row.longitude as number,
          accuracy: row.location_accuracy ?? null,
        }
      : undefined,
    taxonomy:
      row.taxonomy ?? buildFallbackTaxonomy(binomialName, row.category),
    nomenclature:
      row.nomenclature ?? buildFallbackNomenclature(row.category),
    biologicalFeatures:
      row.biological_features ?? buildFallbackBiologicalFeatures(row.category),
    notes: row.notes ?? undefined,
  };
}

interface AppStateProviderProps {
  session: Session;
  children: React.ReactNode;
}

export const AppStateProvider: React.FC<AppStateProviderProps> = ({
  session,
  children,
}) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  const loadSupabaseUserData = useCallback(async () => {
    const userId = session.user.id;
    const fallbackName =
      (typeof session.user.user_metadata?.full_name === 'string' &&
        session.user.user_metadata.full_name.trim()) ||
      formatEmailPrefix(session.user.email ?? '');

    const [profileRes, specimensRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, email, username, xp, level, avatar_url, frame_style, created_at')
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('specimens')
        .select('*')
        .eq('user_id', userId)
        .order('captured_at', { ascending: false }),
    ]);

    if (profileRes.error) {
      console.warn('Failed to load profile from Supabase:', profileRes.error.message);
    }

    const profileRow = profileRes.data as ProfileRow | null;
    const level = profileRow?.level ?? 1;
    const xp = profileRow?.xp ?? 0;

    setUser({
      id: userId,
      displayName: profileRow?.username?.trim() || fallbackName,
      email: profileRow?.email || session.user.email || '',
      provider: 'email',
      level,
      xp,
      xpToNextLevel: XP_PER_LEVEL,
      avatarUri: profileRow?.avatar_url ?? null,
      frameStyle: normalizeFrameStyle(profileRow?.frame_style),
      createdAt: profileRow?.created_at ?? session.user.created_at,
    });

    if (specimensRes.error) {
      console.warn(
        'Failed to load specimens from Supabase:',
        specimensRes.error.message
      );
      setInventory([]);
    } else {
      const rows = (specimensRes.data ?? []) as SpecimenRow[];
      setInventory(rows.map(mapSpecimenRowToInventoryItem));
    }

    setIsHydrated(true);
  }, [session]);

  useEffect(() => {
    setIsHydrated(false);
    void loadSupabaseUserData();
  }, [loadSupabaseUserData]);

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

  const openSettingsModal = useCallback(() => {
    setProfileModalVisible(false);
    setSettingsModalVisible(true);
  }, []);

  const closeSettingsModal = useCallback(() => {
    setSettingsModalVisible(false);
  }, []);

  const loginDemoUser = useCallback(async () => {
    setAuthModalVisible(false);
  }, []);

  const logoutUser = useCallback(async () => {
    setProfileModalVisible(false);
    setSettingsModalVisible(false);
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.warn('Supabase signOut error:', error.message);
    }
    setUser(null);
    setInventory([]);
  }, []);

  const addInventoryItem = useCallback(
    async (
      item: Omit<InventoryItem, 'id' | 'capturedAt'>
    ): Promise<InventoryItem> => {
      const insertPayload = {
        user_id: session.user.id,
        common_name: item.commonName,
        scientific_name: item.binomialName,
        category: item.category,
        confidence: item.confidence,
        provider: item.source,
        capture_source: item.captureSource ?? 'camera',
        image_url: item.photoUri || null,
        latitude: item.location?.latitude ?? null,
        longitude: item.location?.longitude ?? null,
        location_accuracy: item.location?.accuracy ?? null,
        taxonomy: item.taxonomy,
        nomenclature: item.nomenclature,
        biological_features: item.biologicalFeatures,
        notes: item.notes ?? null,
      };

      const { data, error } = await supabase
        .from('specimens')
        .insert(insertPayload)
        .select('*')
        .single();

      if (error || !data) {
        throw new Error(
          error?.message || 'Failed to save specimen to Supabase.'
        );
      }

      const savedItem = mapSpecimenRowToInventoryItem(data as SpecimenRow);
      setInventory((prev) => [savedItem, ...prev]);

      // Non-blocking XP progression update in public.profiles
      if (user) {
        const totalXp = user.xp + XP_PER_CAPTURE;
        const nextLevel = user.level + Math.floor(totalXp / XP_PER_LEVEL);
        const nextXp = totalXp % XP_PER_LEVEL;
        setUser((prev) =>
          prev ? { ...prev, xp: nextXp, level: nextLevel } : prev
        );
        void supabase
          .from('profiles')
          .update({ xp: nextXp, level: nextLevel })
          .eq('id', session.user.id);
      }

      return savedItem;
    },
    [session.user.id, user]
  );

  const removeInventoryItem = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from('specimens')
        .delete()
        .eq('id', id)
        .eq('user_id', session.user.id);

      if (error) {
        throw new Error(error.message);
      }

      setInventory((prev) => prev.filter((item) => item.id !== id));
    },
    [session.user.id]
  );

  return (
    <AppStateContext.Provider
      value={{
        user,
        inventory,
        isHydrated,
        authModalVisible,
        profileModalVisible,
        settingsModalVisible,
        openAuthOrProfile,
        closeAuthModal,
        closeProfileModal,
        openSettingsModal,
        closeSettingsModal,
        loginDemoUser,
        logoutUser,
        addInventoryItem,
        removeInventoryItem,
        refreshUserData: loadSupabaseUserData,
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
