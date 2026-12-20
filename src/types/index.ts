export type SpeciesCategory = 'Plant' | 'Bird' | 'Insect' | 'Animal';

export type CaptureCategoryInput = 'plant' | 'insect' | 'bird' | 'animal';

export type CaptureOrigin = 'camera' | 'gallery';

export type ClassificationSource =
  | 'Pl@ntNet (Live)'
  | 'Insect.id (Live)'
  | 'BioCLIP (Local)'
  | 'plantnet'
  | 'demo';

export type NomenclatureCode = 'ICZN' | 'ICN' | 'Other';

export interface TaxonomicRanks {
  domain: string;
  kingdom: string;
  phylumOrDivision: string;
  class: string;
  order: string;
  family: string;
  genus: string;
  species: string;
  subRanks?: string;
}

export interface NomenclatureInfo {
  code: NomenclatureCode;
  synonyms?: string[];
  typeSpecimenNote?: string;
}

export interface BiologicalFeatures {
  morphologyAndAnatomy: string;
  cellAndTissueOrganization: string;
  geneticsAndMolecular: string;
  evolutionaryHistory: string;
  developmentalTraits: string;
  reproductionAndInterbreeding: string;
  ecologyAndPhysiology: string;
}

export interface CapturedLocation {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
}

export interface SpeciesClassificationBase {
  commonName: string;
  binomialName: string;
  category: SpeciesCategory;
  confidence: number;
  source: ClassificationSource;
  taxonomy: TaxonomicRanks;
  nomenclature: NomenclatureInfo;
  biologicalFeatures: BiologicalFeatures;
  notes?: string;
}

export type ClassificationResult = SpeciesClassificationBase;

export type AutoClassifyOutcome =
  | ({ status: 'matched' } & ClassificationResult)
  | { status: 'no_match'; message: string; reason?: string }
  | { status: 'error'; message: string };

export interface InventoryItem extends SpeciesClassificationBase {
  id: string;
  photoUri: string;
  capturedAt: string;
  location?: CapturedLocation;
  captureSource?: CaptureOrigin;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  provider: 'google' | 'email';
  level: number;
  xp: number;
  xpToNextLevel: number;
  avatarUri?: string | null;
  frameStyle?: 'classic' | 'gold' | 'emerald' | 'bronze';
  createdAt: string;
}

export type RootTabParamList = {
  Home: undefined;
  BioDex: undefined;
  Arena: undefined;
};
