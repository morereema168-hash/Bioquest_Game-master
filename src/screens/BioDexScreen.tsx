import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryBadge } from '../components/CategoryBadge';
import { OwlEmblem } from '../components/OwlEmblem';
import {
  SpeciesTaxonomyDetails,
  TaxonomicBreadcrumb,
} from '../components/SpeciesTaxonomyDetails';
import { useAppState } from '../context/AppStateContext';
import { colors, fontFamilies, radii, shadows, spacing, typography } from '../theme/tokens';
import {
  ClassificationSource,
  InventoryItem,
} from '../types';

type BioDexTab = 'cards' | 'inventory';

function formatCapturedDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function formatCapturedDateTime(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatSourceLabel(source: ClassificationSource): string {
  if (source === 'plantnet') return 'Pl@ntNet (Live)';
  if (source === 'demo') return 'Demo Classifier';
  return source;
}

export const BioDexScreen: React.FC = () => {
  const { inventory, removeInventoryItem } = useAppState();
  const [activeTab, setActiveTab] = useState<BioDexTab>('inventory');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const handleDeleteSelected = async () => {
    if (!selectedItem) return;
    const id = selectedItem.id;
    try {
      await removeInventoryItem(id);
      setSelectedItem(null);
    } catch (error) {
      Alert.alert(
        'Delete Failed',
        error instanceof Error
          ? error.message
          : 'Could not delete specimen from Supabase.'
      );
    }
  };

  const renderInventoryCard = ({ item }: { item: InventoryItem }) => (
    <TouchableOpacity
      activeOpacity={0.88}
      style={styles.inventoryCard}
      onPress={() => setSelectedItem(item)}
    >
      {item.photoUri ? (
        <Image source={{ uri: item.photoUri }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder]}>
          <Ionicons name="leaf-outline" size={26} color={colors.secondary} />
        </View>
      )}
      <View style={styles.cardBody}>
        <View style={styles.cardTopRow}>
          <CategoryBadge category={item.category} compact />
          <View style={styles.confChip}>
            <Text style={styles.confChipText}>{item.confidence}%</Text>
          </View>
        </View>

        <Text style={styles.itemCommon} numberOfLines={1}>
          {item.commonName}
        </Text>
        <Text style={styles.itemBinomial} numberOfLines={1}>
          {item.binomialName}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={12} color={colors.outlineDeep} />
            <Text style={styles.metaText}>{formatCapturedDate(item.capturedAt)}</Text>
          </View>
          {item.location ? (
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={12} color={colors.primary} />
              <Text style={styles.metaText}>
                {item.location.latitude.toFixed(2)}, {item.location.longitude.toFixed(2)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={typography.headlineLg}>BioDex</Text>
        <Text style={typography.bodyMd}>
          {inventory.length} {inventory.length === 1 ? 'specimen' : 'specimens'} logged
        </Text>
      </View>

      {/* Top Segmented Toggle */}
      <View style={styles.segmentWrap}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.segmentBtn, activeTab === 'cards' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('cards')}
        >
          <Ionicons
            name="albums-outline"
            size={16}
            color={activeTab === 'cards' ? colors.surfaceCard : colors.primary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'cards' && styles.segmentTextActive,
            ]}
          >
            Cards
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.segmentBtn,
            activeTab === 'inventory' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('inventory')}
        >
          <Ionicons
            name="grid-outline"
            size={16}
            color={activeTab === 'inventory' ? colors.surfaceCard : colors.primary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'inventory' && styles.segmentTextActive,
            ]}
          >
            Inventory ({inventory.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'cards' ? (
        <ScrollView contentContainerStyle={styles.cardsComingSoonWrap}>
          <View style={styles.tcgCard}>
            <View style={styles.comingPill}>
              <Ionicons name="sparkles" size={14} color={colors.ink} />
              <Text style={styles.comingPillText}>NEXT UPDATE</Text>
            </View>

            <View style={styles.tcgFrame}>
              <OwlEmblem size={92} />
              <View style={styles.tcgLines}>
                <View style={styles.tcgBarWide} />
                <View style={styles.tcgBarShort} />
              </View>
            </View>

            <Text style={styles.tcgTitle}>Species TCG Cards — Coming Soon</Text>
            <Text style={styles.tcgDesc}>
              Illustrated collectible cards with habitat stats, rarity foils, and field abilities will unlock in the next update for every species you capture.
            </Text>
          </View>
        </ScrollView>
      ) : inventory.length === 0 ? (
        <View style={styles.emptyInventory}>
          <Text style={styles.emptyTitle}>No specimen captured yet</Text>
        </View>
      ) : (
        <FlatList
          data={inventory}
          keyExtractor={(item) => item.id}
          renderItem={renderInventoryCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Detail Modal */}
      <Modal
        visible={Boolean(selectedItem)}
        animationType="fade"
        transparent
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.detailModalCard}>
            {selectedItem ? (
              <>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                >
                  <View style={styles.detailImageWrap}>
                    {selectedItem.photoUri ? (
                      <Image
                        source={{ uri: selectedItem.photoUri }}
                        style={styles.detailImage}
                      />
                    ) : (
                      <View
                        style={[styles.detailImage, styles.thumbPlaceholder]}
                      >
                        <Ionicons
                          name="leaf-outline"
                          size={48}
                          color={colors.secondary}
                        />
                      </View>
                    )}
                    <Pressable
                      onPress={() => setSelectedItem(null)}
                      style={styles.modalCloseBtn}
                    >
                      <Ionicons name="close" size={20} color={colors.ink} />
                    </Pressable>
                  </View>

                  <View style={styles.detailBody}>
                    <View style={styles.detailTopRow}>
                      <CategoryBadge category={selectedItem.category} />
                      <View style={styles.confChip}>
                        <Text style={styles.confChipText}>
                          {selectedItem.confidence}% Confidence
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.detailCommon}>{selectedItem.commonName}</Text>
                    <Text style={styles.detailBinomial}>
                      {selectedItem.binomialName}
                    </Text>

                    <TaxonomicBreadcrumb taxonomy={selectedItem.taxonomy} />

                    <View style={styles.detailMetaBlock}>
                      <View style={styles.detailMetaRow}>
                        <Ionicons
                          name="time-outline"
                          size={16}
                          color={colors.primary}
                        />
                        <Text style={typography.bodyMd}>
                          Captured {formatCapturedDateTime(selectedItem.capturedAt)}
                        </Text>
                      </View>

                      <View style={styles.detailMetaRow}>
                        <Ionicons
                          name="location-outline"
                          size={16}
                          color={colors.primary}
                        />
                        <Text style={typography.bodyMd}>
                          {selectedItem.location
                            ? `${selectedItem.location.latitude.toFixed(5)}, ${selectedItem.location.longitude.toFixed(5)}`
                            : 'No GPS coordinates recorded'}
                        </Text>
                      </View>

                      <View style={styles.detailMetaRow}>
                        <Ionicons
                          name="hardware-chip-outline"
                          size={16}
                          color={colors.primary}
                        />
                        <Text style={typography.bodyMd}>
                          Source: {formatSourceLabel(selectedItem.source)}
                        </Text>
                      </View>

                      <View style={styles.detailMetaRow}>
                        <Ionicons
                          name={
                            selectedItem.captureSource === 'gallery'
                              ? 'images-outline'
                              : 'camera-outline'
                          }
                          size={16}
                          color={colors.primary}
                        />
                        <Text style={typography.bodyMd}>
                          Capture:{' '}
                          {selectedItem.captureSource === 'gallery'
                            ? 'Gallery Upload'
                            : 'Live Camera'}
                        </Text>
                      </View>
                    </View>

                    <SpeciesTaxonomyDetails species={selectedItem} />

                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.deleteBtn}
                      onPress={handleDeleteSelected}
                    >
                      <Ionicons name="trash-outline" size={16} color={colors.error} />
                      <Text style={styles.deleteBtnText}>Remove from Inventory</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    paddingHorizontal: spacing.page,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: 2,
  },
  segmentWrap: {
    flexDirection: 'row',
    marginHorizontal: spacing.page,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceDim,
    borderRadius: radii.lg,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.md,
  },
  segmentBtnActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  segmentTextActive: {
    color: colors.surfaceCard,
  },
  cardsComingSoonWrap: {
    paddingHorizontal: spacing.page,
    paddingBottom: spacing.section,
  },
  tcgCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    padding: spacing.page,
    borderWidth: 1.5,
    borderColor: colors.outline,
    alignItems: 'center',
    ...shadows.card,
  },
  comingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.amber,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
    marginBottom: spacing.md,
  },
  comingPillText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: 0.7,
  },
  tcgFrame: {
    width: 170,
    height: 210,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  tcgLines: {
    width: '72%',
    gap: 6,
    alignItems: 'center',
  },
  tcgBarWide: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.outline,
  },
  tcgBarShort: {
    width: '62%',
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceDim,
  },
  tcgTitle: {
    ...typography.headlineMd,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  tcgDesc: {
    ...typography.bodyMd,
    textAlign: 'center',
  },
  emptyInventory: {
    flex: 1,
    paddingHorizontal: spacing.section,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1.5,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    ...typography.headlineMd,
    color: colors.primary,
    textAlign: 'center',
  },
  emptyBody: {
    ...typography.bodyMd,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  goCameraBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.full,
  },
  goCameraText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.surfaceCard,
  },
  listContent: {
    paddingHorizontal: spacing.page,
    paddingBottom: spacing.section,
    gap: spacing.sm,
  },
  inventoryCard: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outline,
    gap: spacing.sm,
    ...shadows.card,
  },
  thumb: {
    width: 88,
    height: 88,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceDim,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  confChip: {
    backgroundColor: colors.amber,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  confChipText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink,
  },
  itemCommon: {
    ...typography.titleMd,
    marginTop: 2,
  },
  itemBinomial: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.secondaryDeep,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.outlineDeep,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(1, 22, 30, 0.72)',
    justifyContent: 'center',
    padding: spacing.page,
  },
  detailModalCard: {
    maxHeight: '88%',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.outline,
    ...shadows.floating,
  },
  detailImageWrap: {
    position: 'relative',
  },
  detailImage: {
    width: '100%',
    height: 240,
    backgroundColor: colors.surfaceDim,
  },
  modalCloseBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(239, 246, 224, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBody: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  detailTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailCommon: {
    ...typography.headlineMd,
    marginTop: 4,
  },
  detailBinomial: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    fontStyle: 'italic',
    color: colors.secondaryDeep,
    marginBottom: spacing.xxs,
  },
  detailMetaBlock: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.sm,
    gap: spacing.xs,
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.error,
  },
  deleteBtnText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    fontWeight: '600',
    color: colors.error,
  },
});
