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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { MinimapHUD } from '../components/MinimapHUD';
import { UrbanGardenStage } from '../components/UrbanGardenStage';
import { CategoryBadge } from '../components/CategoryBadge';
import { useAppState } from '../context/AppStateContext';
import { autoClassifySpecimen } from '../services/classifierService';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';
import {
  CapturedLocation,
  CaptureOrigin,
  ClassificationResult,
} from '../types';

// Sample nearby species for demo until Mumbai CSV is wired in
const NEARBY_SPECIES = [
  { name: 'House Crow', sci: 'Corvus splendens', category: 'Bird' as const, count: 342 },
  { name: 'Common Myna', sci: 'Acridotheres tristis', category: 'Bird' as const, count: 287 },
  { name: 'Rock Pigeon', sci: 'Columba livia', category: 'Bird' as const, count: 219 },
  { name: 'Indian Pond Heron', sci: 'Ardeola grayii', category: 'Bird' as const, count: 156 },
  { name: 'Common Mormon', sci: 'Papilio polytes', category: 'Insect' as const, count: 98 },
];

export const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { user, openAuthOrProfile, addInventoryItem } = useAppState();

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [captureSource, setCaptureSource] = useState<CaptureOrigin>('camera');
  const [location, setLocation] = useState<CapturedLocation | undefined>(undefined);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const [classifying, setClassifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [savedToInventory, setSavedToInventory] = useState(false);
  const [saving, setSaving] = useState(false);

  const explorerName = user ? user.displayName : 'Guest Explorer';
  const level = user ? user.level : 1;
  const xpProgress = user
    ? Math.min(100, Math.round((user.xp / user.xpToNextLevel) * 100))
    : 24;

  const initials = user
    ? user.displayName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('')
    : null;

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
    origin: CaptureOrigin
  ) => {
    setPhotoUri(uri);
    setCaptureSource(origin);
    setResult(null);
    setErrorMessage(null);
    setSavedToInventory(false);
    setClassifying(true);
    setLocation(undefined);
    setLocationStatus('Reading GPS...');

    const gpsPromise = captureGpsIfPermitted();

    try {
      const classification = await autoClassifySpecimen(uri, base64Data);
      await gpsPromise;
      setResult(classification);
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

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Camera Permission Needed',
        'Please allow camera access in settings to photograph wildlife.'
      );
      return;
    }

    const picked = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
      base64: true,
    });

    if (!picked.canceled && picked.assets[0]?.uri) {
      await processCapturedImage(
        picked.assets[0].uri,
        picked.assets[0].base64,
        'camera'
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

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
      base64: true,
    });

    if (!picked.canceled && picked.assets[0]?.uri) {
      await processCapturedImage(
        picked.assets[0].uri,
        picked.assets[0].base64,
        'gallery'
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
    <View style={styles.container}>
      {/* Top HUD Overlay */}
      <View
        style={[
          styles.topHudRow,
          { paddingTop: Math.max(insets.top, spacing.md) + spacing.xs },
        ]}
        pointerEvents="box-none"
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={openAuthOrProfile}
          style={styles.profilePill}
          accessibilityRole="button"
          accessibilityLabel="Open explorer profile or sign in"
        >
          <View style={styles.avatarBadge}>
            {initials ? (
              <Text style={styles.avatarInitials}>{initials}</Text>
            ) : (
              <Ionicons name="person" size={18} color={colors.surface} />
            )}
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.nameLevelRow}>
              <Text style={styles.explorerName} numberOfLines={1}>
                {explorerName}
              </Text>
              <View style={styles.levelChip}>
                <Text style={styles.levelText}>LVL {level}</Text>
              </View>
            </View>

            <View style={styles.xpTrack}>
              <View style={[styles.xpFill, { width: `${xpProgress}%` }]} />
            </View>
          </View>
        </TouchableOpacity>

        <MinimapHUD />
      </View>

      {/* Main scroll content: Scan + Nearby */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: spacing.section + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Scanner Stage */}
        <View style={styles.scannerCard}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.scannerPlaceholder}>
              <UrbanGardenStage />
              <View style={styles.scanOverlay}>
                <View style={styles.viewfinderRing}>
                  <Ionicons name="scan-outline" size={46} color={colors.surfaceCard} />
                </View>
                <Text style={styles.scanHint}>Point at a plant, bird, insect, or animal</Text>
              </View>
            </View>
          )}

          {photoUri && locationStatus ? (
            <View style={styles.gpsPill}>
              <Ionicons name="location" size={13} color={colors.amber} />
              <Text style={styles.gpsText}>{locationStatus}</Text>
            </View>
          ) : null}
        </View>

        {/* Capture controls */}
        <View style={styles.captureRow}>
          <TouchableOpacity
            activeOpacity={0.88}
            style={styles.primaryActionBtn}
            onPress={handleTakePhoto}
            disabled={classifying}
          >
            <Ionicons name="camera" size={20} color={colors.surfaceCard} />
            <Text style={styles.primaryActionText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.86}
            style={styles.secondaryActionBtn}
            onPress={handlePickFromLibrary}
            disabled={classifying}
          >
            <Ionicons name="images-outline" size={20} color={colors.primary} />
            <Text style={styles.secondaryActionText}>Gallery</Text>
          </TouchableOpacity>
        </View>

        {/* Classification state */}
        {classifying ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={typography.titleMd}>Identifying species...</Text>
            <Text style={typography.bodyMd}>
              Checking Mumbai biodiversity data and taxonomy
            </Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle" size={20} color={colors.error} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : result ? (
          <View style={styles.resultCard}>
            <View style={styles.resultTopRow}>
              <CategoryBadge category={result.category} />
              <View style={styles.confidencePill}>
                <Text style={styles.confidenceText}>{result.confidence}% Match</Text>
              </View>
            </View>
            <Text style={styles.commonName}>{result.commonName}</Text>
            <Text style={styles.binomialName}>{result.binomialName}</Text>

            {savedToInventory ? (
              <View style={styles.savedBanner}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                <Text style={styles.savedBannerText}>Saved to BioDex</Text>
              </View>
            ) : (
              <TouchableOpacity
                activeOpacity={0.88}
                style={styles.saveBtn}
                onPress={handleSaveToInventory}
                disabled={saving}
              >
                <Text style={styles.saveBtnText}>
                  {saving ? 'Saving...' : 'Save to BioDex'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        {/* Nearby Species */}
        <View style={styles.nearbySection}>
          <View style={styles.sectionHeader}>
            <Text style={typography.titleMd}>Species Nearby</Text>
            <Text style={styles.sectionSub}>Mumbai • last 12 months</Text>
          </View>

          {NEARBY_SPECIES.map((item) => (
            <View key={item.sci} style={styles.nearbyRow}>
              <View style={styles.nearbyIcon}>
                <Ionicons name="leaf" size={16} color={colors.primary} />
              </View>
              <View style={styles.nearbyCopy}>
                <Text style={styles.nearbyName}>{item.name}</Text>
                <Text style={styles.nearbySci}>{item.sci}</Text>
              </View>
              <Text style={styles.nearbyCount}>{item.count}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  topHudRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: radii.full,
    paddingVertical: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.outline,
    maxWidth: '68%',
    gap: spacing.xs + 2,
    ...shadows.floating,
  },
  avatarBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.amber,
  },
  avatarInitials: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface,
  },
  profileInfo: {
    flexShrink: 1,
    gap: 5,
  },
  nameLevelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  explorerName: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
    flexShrink: 1,
  },
  levelChip: {
    backgroundColor: colors.amber,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  levelText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    fontWeight: '700',
    color: colors.ink,
  },
  xpTrack: {
    height: 6,
    width: 112,
    backgroundColor: colors.surfaceDim,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
  },
  scrollContent: {
    paddingTop: 110,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  scannerCard: {
    height: 280,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.outline,
    backgroundColor: colors.surfaceDim,
    ...shadows.card,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  scannerPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanOverlay: {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(1, 22, 30, 0.28)',
},
  viewfinderRing: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  scanHint: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    fontWeight: '600',
    color: colors.surfaceCard,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  gpsPill: {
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
  gpsText: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    fontWeight: '500',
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
    borderRadius: radii.lg,
  },
  secondaryActionText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#FDECEC',
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    ...typography.bodyMd,
    color: colors.error,
    flex: 1,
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
    fontSize: 14,
    fontStyle: 'italic',
    color: colors.secondaryDeep,
  },
  saveBtn: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
  },
  saveBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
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
  nearbySection: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionSub: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.outlineDeep,
  },
  nearbyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  nearbyIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.outline,
  },
  nearbyCopy: {
    flex: 1,
  },
  nearbyName: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  nearbySci: {
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    fontStyle: 'italic',
    color: colors.secondaryDeep,
  },
  nearbyCount: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
});