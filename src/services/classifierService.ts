import { Platform } from 'react-native';
import {
  BiologicalFeatures,
  CaptureCategoryInput,
  ClassificationResult,
  NomenclatureCode,
  NomenclatureInfo,
  SpeciesCategory,
  TaxonomicRanks,
} from '../types';

const PLANTNET_ENDPOINT = 'https://my-api.plantnet.org/v2/identify/all';
const INSECTID_ENDPOINT =
  'https://insect.kindwise.com/api/v1/identification?details=common_names,description,taxonomy,url';
const REQUEST_TIMEOUT_MS = 18000;
const TRIAGE_TIMEOUT_MS = 8000;
const PLANTNET_LOW_CONFIDENCE_THRESHOLD = 30;
const TRIAGE_LABELS = [
  'plant or flower',
  'insect or bug',
  'animal or bird',
] as const;

interface PlantNetSpecies {
  scientificNameWithoutAuthor?: string;
  scientificName?: string;
  commonNames?: string[];
  genus?: { scientificNameWithoutAuthor?: string };
  family?: { scientificNameWithoutAuthor?: string };
}

interface PlantNetResultItem {
  score: number;
  species: PlantNetSpecies;
}

interface PlantNetResponse {
  bestMatch?: string;
  results?: PlantNetResultItem[];
}

interface InsectIdTaxonomy {
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
}

interface InsectIdSuggestion {
  name?: string;
  probability?: number;
  details?: {
    common_names?: string[];
    description?: { value?: string } | string;
    taxonomy?: InsectIdTaxonomy;
    synonyms?: string[];
    url?: string;
  };
}

interface InsectIdResponse {
  result?: {
    is_insect?: {
      binary?: boolean;
      probability?: number;
    };
    classification?: {
      suggestions?: InsectIdSuggestion[];
    };
  };
  suggestions?: InsectIdSuggestion[];
}

interface BioClipPrediction {
  label: string;
  score: number;
}

interface BioClipResponse {
  predictions?: BioClipPrediction[];
}

export function buildFallbackTaxonomy(
  binomialName: string,
  category: SpeciesCategory,
  familyOverride?: string,
  genusOverride?: string
): TaxonomicRanks {
  const parts = binomialName.trim().split(/\s+/);
  const inferredGenus = genusOverride || parts[0] || 'Unknown';

  if (category === 'Plant') {
    return {
      domain: 'Eukarya',
      kingdom: 'Plantae',
      phylumOrDivision: 'Tracheophyta (Reference data)',
      class: 'Magnoliopsida (Reference data)',
      order: 'Reference data (not returned by Pl@ntNet)',
      family: familyOverride || 'Reference data',
      genus: inferredGenus,
      species: binomialName,
      subRanks: 'Not visually verified from photo',
    };
  }

  return {
    domain: 'Eukarya',
    kingdom: 'Animalia',
    phylumOrDivision:
      category === 'Insect'
        ? 'Arthropoda (Reference data)'
        : 'Chordata (Reference data)',
    class:
      category === 'Bird'
        ? 'Aves (Reference data)'
        : category === 'Insect'
          ? 'Insecta (Reference data)'
          : 'Mammalia / Vertebrata (Reference data)',
    order: 'Reference data',
    family: familyOverride || 'Reference data',
    genus: inferredGenus,
    species: binomialName,
    subRanks: 'Not visually verified from photo',
  };
}

export function buildFallbackNomenclature(
  category: SpeciesCategory,
  synonyms?: string[],
  typeNoteOverride?: string
): NomenclatureInfo {
  const code: NomenclatureCode = category === 'Plant' ? 'ICN' : 'ICZN';
  return {
    code,
    synonyms:
      synonyms && synonyms.length > 0
        ? synonyms
        : [
            category === 'Plant'
              ? 'Reference data — verify full synonymy in IPNI / POWO'
              : 'Reference data — verify full synonymy in Catalogue of Life',
          ],
    typeSpecimenNote:
      typeNoteOverride ??
      (category === 'Plant'
        ? 'Not visually verified — herbarium voucher / holotype archived in reference collections.'
        : 'Not visually verified — museum type specimen archived in zoological collections.'),
  };
}

export function buildFallbackBiologicalFeatures(
  category: SpeciesCategory,
  descriptionSnippet?: string
): BiologicalFeatures {
  if (category === 'Plant') {
    return {
      morphologyAndAnatomy:
        descriptionSnippet ||
        'Observed vascular plant structures (foliage, stems, bracts, or floral parts visible in capture). Detailed microscopic anatomy not visually verified.',
      cellAndTissueOrganization:
        'Reference data — Eukaryotic multicellular plant tissues with cellulose cell walls, central vacuoles, and plastids.',
      geneticsAndMolecular:
        'Not visually verified — DNA barcoding (rbcL, matK, ITS) required for molecular confirmation.',
      evolutionaryHistory:
        'Reference data — Vascular land plant lineage (Tracheophyta / Viridiplantae).',
      developmentalTraits:
        'Reference data — Apical meristem growth with alternation of generations and dominant sporophyte phase.',
      reproductionAndInterbreeding:
        'Reference data — Sexual reproduction via pollen/ovules or vegetative propagation; hybridization propensity varies by genus.',
      ecologyAndPhysiology:
        'Reference data — Oxygenic photoautotroph; adapts transpiration and nutrient uptake to local urban microhabitats.',
    };
  }

  if (category === 'Insect') {
    return {
      morphologyAndAnatomy:
        descriptionSnippet ||
        'Observed arthropod body plan (segmented head, thorax, abdomen, chitinous exoskeleton, antennae, or wings visible in capture).',
      cellAndTissueOrganization:
        'Reference data — Eukaryotic arthropod tissues with striated flight/leg musculature, hemocoel, and tracheal spiracle network.',
      geneticsAndMolecular:
        'Not visually verified — Mitochondrial COI DNA barcoding required for molecular species confirmation.',
      evolutionaryHistory:
        'Reference data — Hexapod / Insecta lineage exhibiting specialized mouthparts and appendage diversification.',
      developmentalTraits:
        'Reference data — Post-embryonic molting (ecdysis) via hemimetabolous or holometabolous metamorphosis.',
      reproductionAndInterbreeding:
        'Reference data — Sexual reproduction (occasionally parthenogenetic in select taxa) with species-specific pheromone/visual cues.',
      ecologyAndPhysiology:
        'Reference data — Ectothermic consumer functioning as pollinator, decomposer, herbivore, or predator in local habitats.',
    };
  }

  return {
    morphologyAndAnatomy:
      descriptionSnippet ||
      'Observed external vertebrate body plan, plumage/coat, or posture captured in photo; internal skeletal traits not visually verified.',
    cellAndTissueOrganization:
      'Reference data — Eukaryotic animal tissues lacking cell walls, organized into specialized organ and sensory systems.',
    geneticsAndMolecular:
      'Not visually verified — Mitochondrial COI / Cytb DNA barcoding required for molecular confirmation.',
    evolutionaryHistory:
      'Reference data — Metazoan vertebrate lineage shaped by adaptive radiation in terrestrial or urban-edge ecosystems.',
    developmentalTraits:
      'Reference data — Embryonic cleavage and post-embryonic juvenile-to-adult maturation characteristic of this taxon.',
    reproductionAndInterbreeding:
      'Reference data — Sexual reproduction with species-specific courtship and seasonal breeding cycles.',
    ecologyAndPhysiology:
      'Reference data — Endothermic heterotroph participating in urban park trophic webs and seed/nutrient dispersal.',
  };
}

function getPlantNetKey(): string {
  return process.env.EXPO_PUBLIC_PLANTNET_API_KEY?.trim() ?? '';
}

function getInsectIdKey(): string {
  return process.env.EXPO_PUBLIC_INSECTID_API_KEY?.trim() ?? '';
}

function getBioClipUrl(): string {
  return process.env.EXPO_PUBLIC_BIOCLIP_URL?.trim() ?? '';
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function buildMultipartFilePart(
  imageUri: string,
  filename: string
): Promise<Blob> {
  if (Platform.OS === 'web') {
    const blobResponse = await fetch(imageUri);
    return await blobResponse.blob();
  }
  return {
    uri: imageUri,
    name: filename,
    type: 'image/jpeg',
  } as unknown as Blob;
}

async function imageUriToBase64(imageUri: string): Promise<string> {
  const response = await fetch(imageUri);
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      const base64 = commaIndex >= 0 ? result.slice(commaIndex + 1) : result;
      if (!base64) {
        reject(new Error('Failed to encode captured image to base64.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => {
      reject(new Error('Unable to read captured image file for encoding.'));
    };
    reader.readAsDataURL(blob);
  });
}

async function classifyWithPlantNet(
  imageUri: string
): Promise<ClassificationResult> {
  const apiKey = getPlantNetKey();
  if (!apiKey) {
    throw new Error(
      'Pl@ntNet API key is missing. Add EXPO_PUBLIC_PLANTNET_API_KEY in .env.'
    );
  }

  const formData = new FormData();
  const filePart = await buildMultipartFilePart(imageUri, 'photo.jpg');
  formData.append('images', filePart);
  formData.append('organs', 'auto');

  const url = `${PLANTNET_ENDPOINT}?api-key=${encodeURIComponent(apiKey)}&lang=en&nb-results=3`;

  let response: Response;
  try {
    response = await fetchWithTimeout(url, {
      method: 'POST',
      body: formData,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    throw new Error(
      isAbort
        ? 'Pl@ntNet request timed out. Check your connection and retry.'
        : 'Could not reach Pl@ntNet API. Check your internet connection and retry.'
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `Pl@ntNet identification failed (HTTP ${response.status})${detail ? `: ${detail.slice(0, 120)}` : '.'}`
    );
  }

  const json = (await response.json()) as PlantNetResponse;
  const top = json.results?.[0];
  if (!top || !top.species) {
    throw new Error(
      'Pl@ntNet could not identify a plant in this photo.'
    );
  }

  const binomialName =
    top.species.scientificNameWithoutAuthor ||
    top.species.scientificName ||
    'Unknown plant';
  const commonName =
    top.species.commonNames?.[0] || json.bestMatch || binomialName;
  const confidence = Math.max(
    1,
    Math.min(99, Math.round((top.score ?? 0) * 100))
  );
  const genusName =
    top.species.genus?.scientificNameWithoutAuthor ||
    binomialName.split(/\s+/)[0] ||
    'Unknown';
  const familyName = top.species.family?.scientificNameWithoutAuthor;

  const taxonomy = buildFallbackTaxonomy(
    binomialName,
    'Plant',
    familyName,
    genusName
  );
  if (
    top.species.scientificName &&
    top.species.scientificName !== binomialName
  ) {
    taxonomy.subRanks = `Published name with authority: ${top.species.scientificName}`;
  }

  const alternateNames =
    top.species.commonNames && top.species.commonNames.length > 1
      ? top.species.commonNames.slice(1, 3).map((n) => `Common alias: ${n}`)
      : undefined;

  return {
    commonName,
    binomialName,
    category: 'Plant',
    confidence,
    source: 'Pl@ntNet (Live)',
    taxonomy,
    nomenclature: buildFallbackNomenclature('Plant', alternateNames),
    biologicalFeatures: buildFallbackBiologicalFeatures('Plant'),
    notes: familyName
      ? `Family ${familyName} • Identified via Pl@ntNet (Live)`
      : 'Identified via Pl@ntNet (Live)',
  };
}

async function classifyWithInsectId(
  imageUri: string,
  base64Data?: string | null
): Promise<ClassificationResult> {
  const apiKey = getInsectIdKey();
  if (!apiKey) {
    throw new Error(
      'Insect.id API key is missing. Add EXPO_PUBLIC_INSECTID_API_KEY in .env.'
    );
  }

  const rawBase64 = base64Data?.trim()
    ? base64Data.replace(/^data:[^;]+;base64,/, '')
    : await imageUriToBase64(imageUri);

  let response: Response;
  try {
    response = await fetchWithTimeout(INSECTID_ENDPOINT, {
      method: 'POST',
      headers: {
        'Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        images: [rawBase64],
      }),
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    throw new Error(
      isAbort
        ? 'Insect.id request timed out. Check your connection and retry.'
        : 'Could not reach Insect.id (Kindwise) API. Check your internet connection and retry.'
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `Insect.id identification failed (HTTP ${response.status})${detail ? `: ${detail.slice(0, 120)}` : '.'}`
    );
  }

  const json = (await response.json()) as InsectIdResponse;
  const suggestions =
    json.result?.classification?.suggestions ?? json.suggestions ?? [];
  const top = suggestions[0];

  if (json.result?.is_insect?.binary === false && !top) {
    throw new Error('Insect.id did not detect an insect in this photo.');
  }

  if (!top || !top.name) {
    throw new Error('Insect.id returned no species match for this photo.');
  }

  const binomialName = top.name;
  const commonName = top.details?.common_names?.[0] || binomialName;
  const confidence = Math.max(
    1,
    Math.min(99, Math.round((top.probability ?? 0) * 100))
  );

  const apiTax = top.details?.taxonomy;
  const inferredGenus =
    apiTax?.genus || binomialName.split(/\s+/)[0] || 'Unknown';

  const taxonomy: TaxonomicRanks = {
    domain: 'Eukarya',
    kingdom: apiTax?.kingdom || 'Animalia',
    phylumOrDivision: apiTax?.phylum || 'Arthropoda (Reference data)',
    class: apiTax?.class || 'Insecta (Reference data)',
    order: apiTax?.order || 'Reference data',
    family: apiTax?.family || 'Reference data',
    genus: inferredGenus,
    species: binomialName,
    subRanks: 'Not visually verified from photo',
  };

  const descriptionText =
    typeof top.details?.description === 'string'
      ? top.details.description
      : top.details?.description?.value;

  const trimmedDescription = descriptionText
    ? descriptionText.trim().slice(0, 260) +
      (descriptionText.trim().length > 260 ? '…' : '')
    : undefined;

  const synonyms =
    top.details?.synonyms && top.details.synonyms.length > 0
      ? top.details.synonyms.slice(0, 3)
      : top.details?.common_names && top.details.common_names.length > 1
        ? top.details.common_names.slice(1, 3).map((n) => `Common alias: ${n}`)
        : undefined;

  return {
    commonName,
    binomialName,
    category: 'Insect',
    confidence,
    source: 'Insect.id (Live)',
    taxonomy,
    nomenclature: buildFallbackNomenclature(
      'Insect',
      synonyms,
      top.details?.url
        ? `Not visually verified — reference entry: ${top.details.url}`
        : undefined
    ),
    biologicalFeatures: buildFallbackBiologicalFeatures(
      'Insect',
      trimmedDescription
    ),
    notes: apiTax?.order
      ? `Order ${apiTax.order}${apiTax.family ? ` • Family ${apiTax.family}` : ''} • Identified via Insect.id (Live)`
      : 'Identified via Insect.id (Live)',
  };
}

const BIRD_KEYWORDS = [
  'bird',
  'robin',
  'sparrow',
  'hawk',
  'pigeon',
  'dove',
  'eagle',
  'owl',
  'crow',
  'raven',
  'jay',
  'finch',
  'duck',
  'goose',
  'heron',
  'gull',
  'kingfisher',
  'warbler',
  'woodpecker',
  'thrush',
  'aves',
  'turdus',
  'buteo',
  'columba',
];

function parseBioClipLabel(rawLabel: string): {
  commonName: string;
  binomialName: string;
  inferredCategory: SpeciesCategory;
  familyHint?: string;
} {
  const cleaned = rawLabel.replace(/_/g, ' ').trim();
  const parenMatch = cleaned.match(/^(.+?)\s*\(([^)]+)\)\s*$/);

  let commonName = cleaned || 'Unknown Animal';
  let binomialName = cleaned || 'Animalia sp.';

  if (parenMatch) {
    commonName = parenMatch[1].trim();
    binomialName = parenMatch[2].trim();
  } else {
    const words = cleaned.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      const looksBinomial =
        /^[A-Z][a-z-]+$/.test(words[0]) && /^[a-z-]+$/.test(words[1]);
      if (looksBinomial && words.length === 2) {
        binomialName = `${words[0]} ${words[1]}`;
        commonName = binomialName;
      } else if (words.length >= 6) {
        const tailTwo = `${words[words.length - 2]} ${words[words.length - 1]}`;
        binomialName = tailTwo;
        commonName = tailTwo;
      } else {
        commonName = cleaned;
        binomialName = `${cleaned} (Reference binomial pending)`;
      }
    }
  }

  const lower = cleaned.toLowerCase();
  const isBird = BIRD_KEYWORDS.some((kw) => lower.includes(kw));

  return {
    commonName,
    binomialName,
    inferredCategory: isBird ? 'Bird' : 'Animal',
  };
}

async function postBioClipRequest(
  imageUri: string,
  labels?: readonly string[],
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<BioClipResponse> {
  const endpoint = getBioClipUrl();
  if (!endpoint) {
    throw new Error(
      'BioCLIP endpoint URL is missing. Add EXPO_PUBLIC_BIOCLIP_URL in .env.'
    );
  }

  const formData = new FormData();
  const filePart = await buildMultipartFilePart(imageUri, 'photo.jpg');
  formData.append('file', filePart);
  if (labels && labels.length > 0) {
    formData.append('labels', JSON.stringify(labels));
  }

  let response: Response;
  try {
    response = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        body: formData,
      },
      timeoutMs
    );
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    throw new Error(
      isAbort
        ? `Local BioCLIP server timed out (${endpoint}).`
        : `Could not reach local BioCLIP server at ${endpoint}.`
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `BioCLIP server returned HTTP ${response.status}${detail ? `: ${detail.slice(0, 120)}` : '.'}`
    );
  }

  return (await response.json()) as BioClipResponse;
}

async function classifyWithBioClip(
  imageUri: string
): Promise<ClassificationResult> {
  const json = await postBioClipRequest(imageUri);
  const top = json.predictions?.[0];
  if (!top || !top.label) {
    throw new Error(
      'BioCLIP returned no predictions for this capture. Try taking another photo.'
    );
  }

  const rawScore = top.score ?? 0;
  const normalizedPct = rawScore <= 1 ? rawScore * 100 : rawScore;
  const confidence = Math.max(1, Math.min(99, Math.round(normalizedPct)));

  const parsed = parseBioClipLabel(top.label);
  const taxonomy = buildFallbackTaxonomy(
    parsed.binomialName,
    parsed.inferredCategory,
    parsed.familyHint
  );

  const runnerUpNotes =
    json.predictions && json.predictions.length > 1
      ? json.predictions
          .slice(1, 3)
          .map((p) => {
            const pct = Math.round((p.score <= 1 ? p.score * 100 : p.score) || 0);
            return `${p.label} (${pct}%)`;
          })
          .join(', ')
      : undefined;

  return {
    commonName: parsed.commonName,
    binomialName: parsed.binomialName,
    category: parsed.inferredCategory,
    confidence,
    source: 'BioCLIP (Local)',
    taxonomy,
    nomenclature: buildFallbackNomenclature(parsed.inferredCategory),
    biologicalFeatures: buildFallbackBiologicalFeatures(parsed.inferredCategory),
    notes: runnerUpNotes
      ? `BioCLIP (Local) • Other candidates: ${runnerUpNotes}`
      : 'Identified via local BioCLIP FastAPI server',
  };
}

type TriageRoute = 'plant' | 'insect' | 'animal';

function mapTriageLabelToRoute(label: string): TriageRoute {
  const lower = label.toLowerCase();
  if (lower.includes('plant') || lower.includes('flower')) return 'plant';
  if (lower.includes('insect') || lower.includes('bug')) return 'insect';
  return 'animal';
}

async function fallbackWithoutBioClip(
  imageUri: string,
  base64Data: string | null | undefined,
  triageError: string
): Promise<ClassificationResult> {
  let plantResult: ClassificationResult | null = null;
  let plantError: string | null = null;

  try {
    plantResult = await classifyWithPlantNet(imageUri);
    if (plantResult.confidence >= PLANTNET_LOW_CONFIDENCE_THRESHOLD) {
      return {
        ...plantResult,
        notes: `${plantResult.notes ?? 'Identified via Pl@ntNet (Live)'} (BioCLIP unavailable fallback)`,
      };
    }
  } catch (err) {
    plantError = err instanceof Error ? err.message : 'Pl@ntNet failed.';
  }

  try {
    const insectResult = await classifyWithInsectId(imageUri, base64Data);
    return {
      ...insectResult,
      notes: `${insectResult.notes ?? 'Identified via Insect.id (Live)'} (BioCLIP unavailable fallback)`,
    };
  } catch (err) {
    if (plantResult) {
      return {
        ...plantResult,
        notes: `${plantResult.notes ?? 'Identified via Pl@ntNet (Live)'} (BioCLIP unavailable fallback)`,
      };
    }
    const insectError = err instanceof Error ? err.message : 'Insect.id failed.';
    throw new Error(
      `All live identification services failed. BioCLIP: ${triageError} | Pl@ntNet: ${plantError ?? 'low/no confidence'} | Insect.id: ${insectError}`
    );
  }
}

export async function autoClassifySpecimen(
  imageUri: string,
  base64Data?: string | null
): Promise<ClassificationResult> {
  let triageJson: BioClipResponse | null = null;
  let triageErrorMessage = '';

  try {
    triageJson = await postBioClipRequest(
      imageUri,
      TRIAGE_LABELS,
      TRIAGE_TIMEOUT_MS
    );
  } catch (err) {
    triageErrorMessage =
      err instanceof Error ? err.message : 'Local BioCLIP server unreachable.';
    return fallbackWithoutBioClip(imageUri, base64Data, triageErrorMessage);
  }

  const topTriage = triageJson.predictions?.[0];
  if (!topTriage || !topTriage.label) {
    return fallbackWithoutBioClip(
      imageUri,
      base64Data,
      'BioCLIP triage returned no broad category label.'
    );
  }

  const route = mapTriageLabelToRoute(topTriage.label);

  if (route === 'plant') {
    return classifyWithPlantNet(imageUri);
  }
  if (route === 'insect') {
    return classifyWithInsectId(imageUri, base64Data);
  }
  return classifyWithBioClip(imageUri);
}

export async function classifySpeciesImage(
  imageUri: string,
  targetCategory: CaptureCategoryInput,
  base64Data?: string | null
): Promise<ClassificationResult> {
  switch (targetCategory) {
    case 'plant':
      return classifyWithPlantNet(imageUri);
    case 'insect':
      return classifyWithInsectId(imageUri, base64Data);
    case 'animal':
      return classifyWithBioClip(imageUri);
  }
}
