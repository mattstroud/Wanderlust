import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';

import { useListings, useNearbyListings } from '@/hooks/useListings';
import { ListingCard } from '@/components/ListingCard';
import { SearchBar } from '@/components/SearchBar';
import { COLORS, SPACING, FONT_SIZE, RADIUS, CATEGORY_LABELS, CATEGORY_ICONS } from '@/constants/theme';
import { CategoryType } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.72;

const CATEGORIES: CategoryType[] = ['tiki-bar', 'mid-century-lodging', 'vintage-diner', 'roadside-attraction'];

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const { data: listings = [], isLoading } = useListings();
  const { data: nearby = [] } = useNearbyListings(userLocation?.lat ?? null, userLocation?.lng ?? null, 100);

  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      if (status !== 'granted') return;
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).then((loc) => {
        setUserLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      });
    });
  }, []);

  const featured = listings.filter((l) => l.featured);
  const recentlyAdded = [...listings].sort((a, b) => b.dateAdded.localeCompare(a.dateAdded)).slice(0, 6);

  function handleSearch() {
    router.push({ pathname: '/(tabs)/directory', params: { q: searchQuery } });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Hero Header */}
        <LinearGradient
          colors={[COLORS.primaryDark, COLORS.primary]}
          style={styles.hero}
        >
          <Text style={styles.heroEmoji}>🌴</Text>
          <Text style={styles.heroTitle}>Tiki Wanderlust</Text>
          <Text style={styles.heroSub}>Tiki Bars · Mid-Century Stays · Classic Eats</Text>

          <View style={styles.searchWrap}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search bars, cities, states..."
              onClear={() => setSearchQuery('')}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
                <Ionicons name="arrow-forward" size={20} color={COLORS.textInverse} />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>

        {/* Category Quick Filters */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse by Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={styles.categoryChip}
                onPress={() => router.push({ pathname: '/(tabs)/directory', params: { category: cat } })}
                activeOpacity={0.8}
              >
                <Text style={styles.categoryChipIcon}>{CATEGORY_ICONS[cat]}</Text>
                <Text style={styles.categoryChipLabel}>{CATEGORY_LABELS[cat]}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Listings */}
        {isLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading listings…</Text>
          </View>
        ) : featured.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⭐ Featured</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/directory')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={featured}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredRow}
              snapToInterval={CARD_WIDTH + SPACING.md}
              decelerationRate="fast"
              renderItem={({ item }) => (
                <View style={{ width: CARD_WIDTH, marginRight: SPACING.md }}>
                  <ListingCard listing={item} />
                </View>
              )}
            />
          </View>
        ) : null}

        {/* Nearby */}
        {nearby.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📍 Near You</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/map')}>
                <Text style={styles.seeAll}>View map</Text>
              </TouchableOpacity>
            </View>
            {nearby.slice(0, 3).map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                distance={(item as typeof item & { distance: number }).distance}
                compact
              />
            ))}
          </View>
        )}

        {/* Recently Added */}
        {recentlyAdded.length > 0 && (
          <View style={[styles.section, styles.sectionLast]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🆕 Recently Added</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/directory')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            {recentlyAdded.map((item) => (
              <ListingCard key={item.id} listing={item} compact />
            ))}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.primaryDark },
  scroll: { flex: 1, backgroundColor: COLORS.background },
  hero: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  heroEmoji: { fontSize: 48 },
  heroTitle: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '800',
    color: COLORS.textInverse,
    letterSpacing: 0.5,
  },
  heroSub: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.accentLight,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    gap: SPACING.sm,
    width: '100%',
    marginTop: SPACING.sm,
  },
  searchBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.full,
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  sectionLast: {
    paddingBottom: SPACING.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAll: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  categoryRow: {
    paddingBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  categoryChip: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    alignItems: 'center',
    gap: SPACING.xs,
    minWidth: 90,
    shadowColor: '#2C1810',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryChipIcon: { fontSize: 26 },
  categoryChipLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  featuredRow: {
    paddingBottom: SPACING.xs,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  loadingText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
});
