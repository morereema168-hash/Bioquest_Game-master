import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  buildFallbackBiologicalFeatures,
  buildFallbackNomenclature,
  buildFallbackTaxonomy,
} from './classifierService';
import {
  CaptureOrigin,
  ClassificationSource,
  InventoryItem,
  SpeciesCategory,
  UserProfile,
} from '../types';

const AUTH_STORAGE_KEY = '@bioquest/auth_user_v1';
const INVENTORY_STORAGE_KEY = '@bioquest/inventory_v1';

interface LegacyInventoryShape {
  id: string;
  photoUri: string;
  commonName: string;
  binomialName?: string;
  scientificName?: string;
  category: SpeciesCategory;
  confidence: number;
  capturedAt: string;
  source: ClassificationSource;
  captureSource?: CaptureOrigin;
  location?: InventoryItem['location'];
  taxonomy?: InventoryItem['taxonomy'];
  nomenclature?: InventoryItem['nomenclature'];
  biologicalFeatures?: InventoryItem['biologicalFeatures'];
  notes?: string;
}

function hydrateInventoryItem(raw: LegacyInventoryShape): InventoryItem {
  const binomialName =
    raw.binomialName || raw.scientificName || 'Unknown species';
  return {
    id: raw.id,
    photoUri: raw.photoUri,
    commonName: raw.commonName,
    binomialName,
    category: raw.category,
    confidence: raw.confidence,
    capturedAt: raw.capturedAt,
    location: raw.location,
    source: raw.source,
    captureSource: raw.captureSource ?? 'camera',
    notes: raw.notes,
    taxonomy: raw.taxonomy ?? buildFallbackTaxonomy(binomialName, raw.category),
    nomenclature:
      raw.nomenclature ?? buildFallbackNomenclature(raw.category),
    biologicalFeatures:
      raw.biologicalFeatures ?? buildFallbackBiologicalFeatures(raw.category),
  };
}

export async function loadStoredUser(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch (error) {
    console.warn('Failed to load stored user:', error);
    return null;
  }
}

export async function saveStoredUser(user: UserProfile | null): Promise<void> {
  try {
    if (!user) {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.warn('Failed to persist user:', error);
  }
}

export async function loadInventory(): Promise<InventoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LegacyInventoryShape[];
    return Array.isArray(parsed) ? parsed.map(hydrateInventoryItem) : [];
  } catch (error) {
    console.warn('Failed to load inventory:', error);
    return [];
  }
}

export async function saveInventory(items: InventoryItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn('Failed to save inventory:', error);
  }
}
