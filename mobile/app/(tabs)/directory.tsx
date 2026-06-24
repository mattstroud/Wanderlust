import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';

import { useFilteredListings } from '@/hooks/useListings';
import { ListingCard } from '@/components/ListingCard';
import { SearchBar } from '@/components/SearchBar';
import { EmptyState } from '@/components/EmptyState';
import { COLORS, SPACING, FONT_SIZE, RADIUS, CATEGORY_ICONS, CATEGORY_LABELS } from '@/constants/theme';
import { CategoryType } from '@/types';

const ALL_CATEGORIES: Array<{ key: CategoryType | undefined; label: string; icon: string }> = [
  { key: undefined, label: 'All', icon: '🌴' },
  { key: 'tiki-bar', label: 'Tiki Bars', icon: CATEGORY_ICONS['tiki-bar'] },
  { key: 'mid-century-lodging', label: 'Lodging', icon: CATEGORY_ICONS['mid-century-lodging'] },
  { key: 'vintage-diner', label: 'Diners', icon: CATEGORY_ICONS['vintage-diner'] },
  { key: 'roadside-attraction', label: 'Roadside', icon: CATEGORY_ICONS['roadside-attraction'] },
];

export default function DirectoryScreen() {
  const params = useLocalSearchParams<{ q?: string; category?: string }>();

  const [searchQuery, setSearchQuery] = useState(params.q ?? '');
  const [activeCategory, setActiveCategory] = useState<CategoryType | undefined>(
    params.category as CategoryType | undefined,
  );

  useEffect(() => {
    if (params.q) setSearchQuery(params.q);
    if (params.category) setActiveCategory(params.category as CategoryType);
  }, [params.q, params.category]);

  const filters = useMemo(
    () => ({ category: activeCategory, searchQuery, showFavoritesOnly: false, showVisitedOnly: false }),
    [activeCategory, searchQuery],
  );

  const { data: listings = [], isLoading, isError } = useFilteredListings(filters);

  const sortedListings = useMemo(
    () => [...listings].sort((a, b) => a.title.localeCompare(b.title)),
    [listings],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Directory</Text>
        <Text style={styles.headerCount}>
          {isLoading ? '…' : `${listings.length} listing${listings.length !== 1 ? 's' : ''}`}
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by name, city, state…"
        />
      </View>

      {/* Category filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {ALL_CATEGORIES.map((cat) => {
          const isActive = cat.key === activeCategory;
          return (
            <TouchableOpacity
              key={cat.label}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => setActiveCategory(cat.key)}
              activeOpacity={0.8}
            >
              <Text style={styles.filterChipIcon}>{cat.icon}</Text>
              <Text style={[styles.filterChipLabel, isActive && styles.filterChipLabelActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Results */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading directory…</Text>
        </View>
      ) : isError ? (
        <EmptyState
          icon="⚠️"
          title="Couldn't load listings"
          subtitle="Check your connection and try again."
        />
      ) : sortedListings.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No results found"
          subtitle={
            searchQuery
              ? `No listings match "${searchQuery}". Try a different search.`
              : 'No listings in this category yet.'
          }
        />
      ) : (
        <FlatList
          data={sortedListings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <ListingCard listing={item} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.primaryDark,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '800',
    color: COLORS.textInverse,
  },
  headerCount: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.accentLight,
    fontWeight: '600',
  },
  searchWrap: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primaryDark,
  },
  filterRow: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    backgroundColor: COLORS.primaryDark,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary + '40',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.primaryLight + '60',
  },
  filterChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterChipIcon: { fontSize: 14 },
  filterChipLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textInverse,
    fontWeight: '600',
  },
  filterChipLabelActive: {
    color: COLORS.primaryDark,
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
});
