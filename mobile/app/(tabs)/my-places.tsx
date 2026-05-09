import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useListings } from '@/hooks/useListings';
import { useStore } from '@/store/useStore';
import { ListingCard } from '@/components/ListingCard';
import { EmptyState } from '@/components/EmptyState';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '@/constants/theme';

type Tab = 'favorites' | 'visited';

export default function MyPlacesScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('favorites');
  const { data: allListings = [] } = useListings();
  const { getFavoriteIds, getVisitedIds } = useStore();

  const favoriteIds = getFavoriteIds();
  const visitedIds = getVisitedIds();

  const favorites = allListings.filter((l) => favoriteIds.includes(l.id));
  const visited = allListings.filter((l) => visitedIds.includes(l.id));

  const displayed = activeTab === 'favorites' ? favorites : visited;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Places</Text>
        <Text style={styles.headerSub}>
          {favoriteIds.length} saved · {visitedIds.length} visited
        </Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'favorites' && styles.tabActive]}
          onPress={() => setActiveTab('favorites')}
        >
          <Text style={[styles.tabLabel, activeTab === 'favorites' && styles.tabLabelActive]}>
            ❤️ Saved ({favoriteIds.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'visited' && styles.tabActive]}
          onPress={() => setActiveTab('visited')}
        >
          <Text style={[styles.tabLabel, activeTab === 'visited' && styles.tabLabelActive]}>
            ✅ Visited ({visitedIds.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {displayed.length === 0 ? (
        activeTab === 'favorites' ? (
          <EmptyState
            icon="❤️"
            title="No saved places yet"
            subtitle="Tap the heart icon on any listing to save your favorites for quick access."
          />
        ) : (
          <EmptyState
            icon="✅"
            title="No visited places yet"
            subtitle="Open a listing and tap 'Mark as Visited' to track the tiki bars you've explored."
          />
        )
      ) : (
        <FlatList
          data={displayed}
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
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '800',
    color: COLORS.textInverse,
  },
  headerSub: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.accentLight,
    marginTop: 2,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    backgroundColor: COLORS.primary + '40',
    borderWidth: 1,
    borderColor: COLORS.primaryLight + '60',
  },
  tabActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  tabLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: COLORS.textInverse,
  },
  tabLabelActive: {
    color: COLORS.primaryDark,
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
});
