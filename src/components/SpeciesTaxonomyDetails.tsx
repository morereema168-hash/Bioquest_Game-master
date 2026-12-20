import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, radii, spacing, typography } from '../theme/tokens';
import { SpeciesClassificationBase, TaxonomicRanks } from '../types';

function compactRankLabel(value: string): string {
  const cleaned = value.replace(/\s*\([^)]*\)/g, '').trim();
  return cleaned || value;
}

interface TaxonomicBreadcrumbProps {
  taxonomy: TaxonomicRanks;
}

export const TaxonomicBreadcrumb: React.FC<TaxonomicBreadcrumbProps> = ({
  taxonomy,
}) => {
  const ranks = [
    taxonomy.domain,
    taxonomy.kingdom,
    taxonomy.phylumOrDivision,
    taxonomy.class,
    taxonomy.order,
    taxonomy.family,
    taxonomy.genus,
    taxonomy.species,
  ]
    .map(compactRankLabel)
    .filter((item) => item && !item.toLowerCase().startsWith('reference data'));

  return (
    <View style={styles.breadcrumbBox}>
      <Text style={styles.breadcrumbCaption}>Taxonomic Hierarchy</Text>
      <View style={styles.breadcrumbFlow}>
        {ranks.map((rank, index) => {
          const isLast = index === ranks.length - 1;
          return (
            <View key={`${rank}-${index}`} style={styles.breadcrumbNode}>
              <Text
                style={[
                  styles.breadcrumbText,
                  isLast && styles.breadcrumbSpeciesText,
                ]}
              >
                {rank}
              </Text>
              {!isLast ? (
                <Text style={styles.breadcrumbArrow}> → </Text>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
};

interface CollapsibleSectionProps {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  subtitle,
  icon,
  expanded,
  onToggle,
  children,
}) => (
  <View style={styles.accordionCard}>
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onToggle}
      style={styles.accordionHeader}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
    >
      <View style={styles.accordionTitleGroup}>
        <View style={styles.accordionIcon}>
          <Ionicons name={icon} size={16} color={colors.primary} />
        </View>
        <View style={styles.accordionCopy}>
          <Text style={styles.accordionTitle}>{title}</Text>
          <Text style={styles.accordionSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <Ionicons
        name={expanded ? 'chevron-up' : 'chevron-down'}
        size={18}
        color={colors.primary}
      />
    </TouchableOpacity>

    {expanded ? <View style={styles.accordionBody}>{children}</View> : null}
  </View>
);

interface SpeciesTaxonomyDetailsProps {
  species: Pick<
    SpeciesClassificationBase,
    'binomialName' | 'taxonomy' | 'nomenclature' | 'biologicalFeatures'
  >;
  defaultExpandedBio?: boolean;
  defaultExpandedTaxonomy?: boolean;
}

export const SpeciesTaxonomyDetails: React.FC<SpeciesTaxonomyDetailsProps> = ({
  species,
  defaultExpandedBio = false,
  defaultExpandedTaxonomy = false,
}) => {
  const [bioExpanded, setBioExpanded] = useState(defaultExpandedBio);
  const [taxonomyExpanded, setTaxonomyExpanded] = useState(
    defaultExpandedTaxonomy
  );

  const { biologicalFeatures, taxonomy, nomenclature, binomialName } = species;

  const bioRows: { label: string; value: string }[] = [
    {
      label: 'Morphology & Anatomy',
      value: biologicalFeatures.morphologyAndAnatomy,
    },
    {
      label: 'Cell & Tissue Organization',
      value: biologicalFeatures.cellAndTissueOrganization,
    },
    {
      label: 'Genetics & Molecular Data',
      value: biologicalFeatures.geneticsAndMolecular,
    },
    {
      label: 'Evolutionary History',
      value: biologicalFeatures.evolutionaryHistory,
    },
    {
      label: 'Developmental Traits',
      value: biologicalFeatures.developmentalTraits,
    },
    {
      label: 'Reproduction & Interbreeding',
      value: biologicalFeatures.reproductionAndInterbreeding,
    },
    {
      label: 'Ecology & Physiology',
      value: biologicalFeatures.ecologyAndPhysiology,
    },
  ];

  const rankRows: { label: string; value: string; italic?: boolean }[] = [
    { label: 'Domain', value: taxonomy.domain },
    { label: 'Kingdom', value: taxonomy.kingdom },
    { label: 'Phylum / Division', value: taxonomy.phylumOrDivision },
    { label: 'Class', value: taxonomy.class },
    { label: 'Order', value: taxonomy.order },
    { label: 'Family', value: taxonomy.family },
    { label: 'Genus', value: taxonomy.genus, italic: true },
    { label: 'Species', value: taxonomy.species, italic: true },
    ...(taxonomy.subRanks
      ? [{ label: 'Sub-ranks', value: taxonomy.subRanks }]
      : []),
  ];

  return (
    <View style={styles.container}>
      <CollapsibleSection
        title="Biological Features"
        subtitle="7 cellular, genetic, developmental & ecological traits"
        icon="flask-outline"
        expanded={bioExpanded}
        onToggle={() => setBioExpanded((prev) => !prev)}
      >
        {bioRows.map((row, idx) => (
          <View
            key={row.label}
            style={[styles.traitRow, idx > 0 && styles.traitDivider]}
          >
            <Text style={styles.traitLabel}>{row.label}</Text>
            <Text style={styles.traitValue}>{row.value}</Text>
          </View>
        ))}
      </CollapsibleSection>

      <CollapsibleSection
        title="Structural & Nomenclature Info"
        subtitle={`Full taxonomy • ${nomenclature.code} code`}
        icon="git-network-outline"
        expanded={taxonomyExpanded}
        onToggle={() => setTaxonomyExpanded((prev) => !prev)}
      >
        <View style={styles.nomenclaturePillRow}>
          <View style={styles.codeBadge}>
            <Text style={styles.codeBadgeText}>
              Governing Code: {nomenclature.code}
            </Text>
          </View>
        </View>

        <View style={styles.binomialBox}>
          <Text style={styles.traitLabel}>Binomial Naming</Text>
          <Text style={styles.binomialValue}>{binomialName}</Text>
        </View>

        <View style={styles.ranksTable}>
          {rankRows.map((row, idx) => (
            <View
              key={row.label}
              style={[styles.rankRow, idx > 0 && styles.traitDivider]}
            >
              <Text style={styles.rankKey}>{row.label}</Text>
              <Text style={[styles.rankVal, row.italic && styles.italicVal]}>
                {row.value}
              </Text>
            </View>
          ))}
        </View>

        {nomenclature.synonyms && nomenclature.synonyms.length > 0 ? (
          <View style={styles.metaSubBlock}>
            <Text style={styles.traitLabel}>Synonyms / Aliases</Text>
            <Text style={styles.traitValue}>
              {nomenclature.synonyms.join(' • ')}
            </Text>
          </View>
        ) : null}

        {nomenclature.typeSpecimenNote ? (
          <View style={styles.metaSubBlock}>
            <Text style={styles.traitLabel}>Type Specimen Note</Text>
            <Text style={styles.traitValue}>
              {nomenclature.typeSpecimenNote}
            </Text>
          </View>
        ) : null}
      </CollapsibleSection>
    </View>
  );
};

const styles = StyleSheet.create({
  breadcrumbBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderWidth: 1,
    borderColor: colors.outline,
    marginTop: spacing.xxs,
    marginBottom: spacing.xs,
  },
  breadcrumbCaption: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  breadcrumbFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  breadcrumbNode: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breadcrumbText: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink,
  },
  breadcrumbSpeciesText: {
    fontFamily: fontFamilies.semiBold,
    fontWeight: '600',
    fontStyle: 'italic',
    color: colors.primary,
  },
  breadcrumbArrow: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.secondary,
  },
  container: {
    gap: spacing.xs + 2,
    marginTop: spacing.xs,
  },
  accordionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1.2,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  accordionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flex: 1,
  },
  accordionIcon: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accordionCopy: {
    flex: 1,
  },
  accordionTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  accordionSubtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    color: colors.outlineDeep,
  },
  accordionBody: {
    backgroundColor: colors.surfaceCard,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  traitRow: {
    paddingTop: spacing.xs,
    gap: 2,
  },
  traitDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.surfaceDim,
  },
  traitLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  traitValue: {
    ...typography.bodyMd,
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  nomenclaturePillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  codeBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  codeBadgeText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    fontWeight: '600',
    color: colors.surface,
  },
  binomialBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  binomialValue: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    fontWeight: '600',
    fontStyle: 'italic',
    color: colors.ink,
    marginTop: 2,
  },
  ranksTable: {
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.surfaceDim,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  rankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 6,
    gap: spacing.sm,
  },
  rankKey: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    fontWeight: '500',
    color: colors.outlineDeep,
    minWidth: 108,
  },
  rankVal: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink,
    flex: 1,
    textAlign: 'right',
  },
  italicVal: {
    fontStyle: 'italic',
  },
  metaSubBlock: {
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    padding: spacing.xs + 2,
    borderWidth: 1,
    borderColor: colors.surfaceDim,
    gap: 2,
  },
});
