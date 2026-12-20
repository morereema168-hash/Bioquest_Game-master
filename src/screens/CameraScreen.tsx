import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryBadge } from '../components/CategoryBadge';
import {
  SpeciesTaxonomyDetails,
  TaxonomicBreadcrumb,
} from '../components/SpeciesTaxonomyDetails';
import { useAppState } from '../context/AppStateContext';
import {
  classifySpeciesImage,
  getProviderLabelForCategory,
} from '../services/classifierService';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';
import {
  CaptureCategoryInput,
  CapturedLocation,
  CaptureOrigin,
  ClassificationResult,
  RootTabParamList,
} from '../types';

const CATEGORY_OPTIONS: {
  key: CaptureCategoryInput;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'plant', label: 'Plant', icon: 'leaf-outline' },
  { key: 'insect', label: 'Insect', icon: 'bug-outline' },
  { key: 'bird', label: 'Bird', icon: 'paper-plane-outline' },
  { key: 'animal', label: 'Animal', icon: 'paw-outline' },
];

export const CameraScreen: React.FC = () => {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const { addInventoryItem } = useAppState();

  const [selectedCategory, setSelectedCategory] =
    useState<CaptureCategoryInput>('plant');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [captureSource, setCaptureSource] = useState<CaptureOrigin>('camera');
  const [location, setLocation] = useState<CapturedLocation | undefined>(undefined);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const [classifying, setClassifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noMatchMessage, setNoMatchMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [savedToInventory, setSavedToInventory] = useState(false);
  const [saving, setSaving] = useState(false);

  const statusBadgeText = getProviderLabelForCategory(selectedCategory);

  const captureGpsIfPermitted = async (): Promise<CapturedLocation | undefined> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationStatus('Location permission not granted');
        return undefined;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords: CapturedLocation = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
      setLocation(coords);
      setLocationStatus(
        `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
      );
      return coords;
    } catch {
      setLocationStatus('GPS unavailable');
      return undefined;
    }
  };

  const processCapturedImage = async (
    uri: string,
    base64Data: string | null | undefined,
    origin: CaptureOrigin,
    targetCategory: CaptureCategoryInput
  ) => {
    setPhotoUri(uri);
    setCaptureSource(origin);
    setResult(null);
    setErrorMessage(null);
    setNoMatchMessage(null);
    setSavedToInventory(false);
    setClassifying(true);
    setLocation(undefined);
    setLocationStatus('Reading GPS...');

    const gpsPromise = captureGpsIfPermitted();

    try {
      const outcome = await classifySpeciesImage(
        uri,
        targetCategory,
        base64Data
      );
      await gpsPromise;
      if (outcome.status === 'matched') {
        setResult(outcome);
      } else if (outcome.status === 'no_match') {
        setNoMatchMessage(outcome.message);
      } else {
        setErrorMessage(outcome.message);
      }
    } catch (error) {
      await gpsPromise;
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Classification failed. Please retry capturing the specimen.'
      );
    } finally {
      setClassifying(false);
    }
  };

  const handleResetScan = () => {
    setPhotoUri(null);
    setResult(null);
    setErrorMessage(null);
    setNoMatchMessage(null);
    setSavedToInventory(false);
    setLocation(undefined);
    setLocationStatus(null);
  };

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Camera Permission Needed',
        'Please allow camera access in settings to photograph wildlife.'
      );
      return;
    }

    const activeCategory = selectedCategory;
    const picked = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
      base64: activeCategory === 'insect',
    });

    if (!picked.canceled && picked.assets[0]?.uri) {
      await processCapturedImage(
        picked.assets[0].uri,
        picked.assets[0].base64,
        'camera',
        activeCategory
      );
    }
  };

  const handlePickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Photo Library Permission Needed',
        'Please allow photo library access in settings to choose a species photo.'
      );
      return;
    }

    const activeCategory = selectedCategory;
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
      base64: activeCategory === 'insect',
    });

    if (!picked.canceled && picked.assets[0]?.uri) {
      await processCapturedImage(
        picked.assets[0].uri,
        picked.assets[0].base64,
        'gallery',
        activeCategory
      );
    }
  };

  const handleSaveToInventory = async () => {
    if (!photoUri || !result || savedToInventory || saving) return;
    setSaving(true);
    try {
      await addInventoryItem({
        photoUri,
        commonName: result.commonName,
        binomialName: result.binomialName,
        category: result.category,
        confidence: result.confidence,
        location,
        source: result.source,
        captureSource,
        taxonomy: result.taxonomy,
        nomenclature: result.nomenclature,
        biologicalFeatures: result.biologicalFeatures,
        notes: result.notes,
      });
      setSavedToInventory(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerTitleBlock}>
            <Text style={typography.headlineLg}>Field Scanner</Text>
            <Text style={typography.bodyMd}>
              Select a category, then capture or upload
            </Text>
          </View>

          <View style={styles.apiPill}>
            <View style={styles.apiDot} />
            <Text style={styles.apiPillText}>{statusBadgeText}</Text>
          </View>
        </View>

        {/* 4-Option Category Selector */}
        <View style={styles.categoryBar}>
          {CATEGORY_OPTIONS.map((option) => {
            const active = selectedCategory === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                activeOpacity={0.84}
                onPress={() => setSelectedCategory(option.key)}
                disabled={classifying}
                style={[
                  styles.categoryBtn,
                  active && styles.categoryBtnActive,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Ionicons
                  name={option.icon}
                  size={14}
                  color={active ? colors.surface : colors.primary}
                />
                <Text
                  style={[
                    styles.categoryBtnText,
                    active && styles.categoryBtnTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Camera & Gallery Control Bar */}
        <View style={styles.captureRow}>
          <TouchableOpacity
            activeOpacity={0.88}
            style={styles.primaryActionBtn}
            onPress={handleTakePhoto}
            disabled={classifying}
          >
            <Ionicons name="camera" size={20} color={colors.surfaceCard} />
            <Text style={styles.primaryActionText}>Take Live Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.86}
            style={styles.secondaryActionBtn}
            onPress={handlePickFromLibrary}
            disabled={classifying}
            accessibilityLabel="Upload from Gallery"
          >
            <Ionicons name="images-outline" size={20} color={colors.primary} />
            <Text style={styles.secondaryActionText}>Gallery</Text>
          </TouchableOpacity>
        </View>

        {/* Empty Viewfinder Prompt */}
        {!photoUri ? (
          <View style={styles.emptyFrame}>
            <View style={styles.viewfinderIcon}>
              <Ionicons name="scan-outline" size={44} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Ready to Scan the Wild</Text>
            <Text style={styles.emptySubtitle}>
              Choose Plant, Insect, Bird, or Animal above, then take a live photo or upload from Gallery.
            </Text>
          </View>
        ) : (
          <View style={styles.previewSection}>
            <View style={styles.photoCard}>
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
              <View style={styles.captureOriginPill}>
                <Ionicons
                  name={captureSource === 'gallery' ? 'images' : 'camera'}
                  size={12}
                  color={colors.surface}
                />
                <Text style={styles.captureOriginText}>
                  {captureSource === 'gallery' ? 'Gallery' : 'Live Camera'}
                </Text>
              </View>
              {locationStatus ? (
                <View style={styles.gpsOverlayPill}>
                  <Ionicons name="location" size={13} color={colors.amber} />
                  <Text style={styles.gpsOverlayText}>{locationStatus}</Text>
                </View>
              ) : null}
            </View>

            {classifying ? (
              <View style={styles.loadingCard}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={typography.titleMd}>Identifying specimen...</Text>
                <Text style={typography.bodyMd}>
                  Querying {statusBadgeText}
                </Text>
              </View>
            ) : noMatchMessage ? (
              <View style={styles.noMatchCard}>
                <View style={styles.noMatchIconCircle}>
                  <Ionicons
                    name="search-outline"
                    size={28}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.noMatchTitle}>No Clear Match</Text>
                <Text style={styles.noMatchBody}>{noMatchMessage}</Text>
                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.tryAgainBtn}
                  onPress={handleResetScan}
                >
                  <Ionicons name="camera-outline" size={18} color={colors.surfaceCard} />
                  <Text style={styles.tryAgainBtnText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : errorMessage ? (
              <View style={styles.errorCard}>
                <View style={styles.errorHeaderRow}>
                  <Ionicons name="alert-circle" size={22} color={colors.error} />
                  <Text style={styles.errorTitle}>Identification Failed</Text>
                </View>
                <Text style={styles.errorBody}>{errorMessage}</Text>
                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.retryBtn}
                  onPress={handleResetScan}
                >
                  <Ionicons name="refresh" size={17} color={colors.surfaceCard} />
                  <Text style={styles.retryBtnText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : result ? (
              <View style={styles.resultCard}>
                <View style={styles.resultTopRow}>
                  <View style={styles.badgesLeft}>
                    <CategoryBadge category={result.category} />
                    <View style={styles.sourceBadge}>
                      <Text style={styles.sourceBadgeText}>{result.source}</Text>
                    </View>
                  </View>
                  <View style={styles.confidencePill}>
                    <Text style={styles.confidenceText}>
                      {result.confidence}% Match
                    </Text>
                  </View>
                </View>

                <Text style={styles.commonName}>{result.commonName}</Text>
                <Text style={styles.binomialName}>{result.binomialName}</Text>

                {/* Hierarchical Rank Breadcrumb */}
                <TaxonomicBreadcrumb taxonomy={result.taxonomy} />

                {/* Confidence Progress Bar */}
                <View style={styles.confTrack}>
                  <View
                    style={[
                      styles.confFill,
                      { width: `${Math.max(8, result.confidence)}%` },
                    ]}
                  />
                </View>

                {/* Collapsible Biological Features & Structural/Nomenclature Info */}
                <SpeciesTaxonomyDetails species={result} />

                {result.notes ? (
                  <View style={styles.noteBox}>
                    <Ionicons
                      name="information-circle-outline"
                      size={16}
                      color={colors.secondaryDeep}
                    />
                    <Text style={styles.noteText}>{result.notes}</Text>
                  </View>
                ) : null}

                {savedToInventory ? (
                  <View style={styles.savedActions}>
                    <View style={styles.savedBanner}>
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.success}
                      />
                      <Text style={styles.savedBannerText}>
                        Saved to your BioDex Inventory!
                      </Text>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.86}
                      style={styles.viewBioDexBtn}
                      onPress={() => navigation.navigate('BioDex')}
                    >
                      <Text style={styles.viewBioDexText}>Open BioDex</Text>
                      <Ionicons
                        name="arrow-forward"
                        size={16}
                        color={colors.primary}
                      />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    activeOpacity={0.88}
                    style={styles.saveBtn}
                    onPress={handleSaveToInventory}
                    disabled={saving}
                  >
                    <Ionicons
                      name="bookmark-outline"
                      size={18}
                      color={colors.surfaceCard}
                    />
                    <Text style={styles.saveBtnText}>
                      {saving ? 'Saving...' : 'Save to Inventory'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.md,
    paddingBottom: spacing.section,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerTitleBlock: {
    flex: 1,
  },
  apiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    backgroundColor: '#E5F4E8',
    borderColor: '#A7D3B3',
  },
  apiDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  apiPillText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    fontWeight: '600',
    color: colors.ink,
  },
  categoryBar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceDim,
    borderRadius: radii.lg,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.secondary,
    gap: 4,
  },
  categoryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: 4,
    borderRadius: radii.md,
  },
  categoryBtnActive: {
    backgroundColor: colors.primary,
  },
  categoryBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  categoryBtnTextActive: {
    color: colors.surface,
  },
  captureRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  primaryActionBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.lg,
    ...shadows.card,
  },
  primaryActionText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
  secondaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.lg,
  },
  secondaryActionText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyFrame: {
    marginTop: spacing.sm,
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.outline,
    padding: spacing.section,
    alignItems: 'center',
    gap: spacing.sm,
  },
  viewfinderIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.outline,
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    ...typography.headlineMd,
    color: colors.primary,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.bodyMd,
    textAlign: 'center',
  },
  previewSection: {
    gap: spacing.md,
  },
  photoCard: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.outline,
    backgroundColor: colors.ink,
    position: 'relative',
    ...shadows.card,
  },
  previewImage: {
    width: '100%',
    height: 240,
    resizeMode: 'cover',
  },
  captureOriginPill: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(18, 69, 89, 0.85)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  captureOriginText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    fontWeight: '600',
    color: colors.surface,
  },
  gpsOverlayPill: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(1, 22, 30, 0.78)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  gpsOverlayText: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.surface,
  },
  loadingCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.page,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  errorCard: {
    backgroundColor: '#FDECEC',
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.error,
    gap: spacing.sm,
  },
  errorHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  errorTitle: {
    ...typography.titleMd,
    color: colors.error,
  },
  errorBody: {
    ...typography.bodyMd,
    color: colors.ink,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.sm + 2,
    marginTop: spacing.xxs,
  },
  retryBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
  noMatchCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.page,
    borderWidth: 1.5,
    borderColor: colors.outline,
    alignItems: 'center',
    gap: spacing.sm,
    ...shadows.card,
  },
  noMatchIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noMatchTitle: {
    ...typography.headlineMd,
    color: colors.primary,
    textAlign: 'center',
  },
  noMatchBody: {
    ...typography.bodyMd,
    textAlign: 'center',
  },
  tryAgainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.sm + 3,
    paddingHorizontal: spacing.page,
    marginTop: spacing.xxs,
  },
  tryAgainBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
  resultCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.outline,
    gap: spacing.xs,
    ...shadows.card,
  },
  resultTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    marginBottom: spacing.xxs,
  },
  badgesLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  sourceBadge: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  sourceBadgeText: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.primary,
  },
  confidencePill: {
    backgroundColor: colors.amber,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  confidenceText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  commonName: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  binomialName: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    fontStyle: 'italic',
    color: colors.secondaryDeep,
    marginBottom: spacing.xxs,
  },
  confTrack: {
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceDim,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  confFill: {
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radii.md,
    marginTop: spacing.xxs,
  },
  noteText: {
    ...typography.labelSm,
    color: colors.secondaryDeep,
    flex: 1,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.md - 2,
    marginTop: spacing.sm,
  },
  saveBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
  savedActions: {
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: '#E5F4E8',
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
  },
  savedBannerText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.success,
  },
  viewBioDexBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.xs,
  },
  viewBioDexText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
});
