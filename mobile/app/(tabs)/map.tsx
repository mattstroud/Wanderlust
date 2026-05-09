import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Region, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';

import { useListings } from '@/hooks/useListings';
import { COLORS, CATEGORY_COLORS, CATEGORY_ICONS, SPACING, FONT_SIZE, RADIUS, SHADOW } from '@/constants/theme';
import { Listing, CategoryType } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const GOOGLE_MAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? '';
const USE_GOOGLE = Platform.OS === 'android' || (Platform.OS === 'ios' && GOOGLE_MAPS_KEY.length > 0);

const INITIAL_REGION: Region = {
  latitude: 38.5,
  longitude: -96.0,
  latitudeDelta: 30,
  longitudeDelta: 40,
};

const CATEGORY_FILTERS: Array<{ key: CategoryType | 'all'; label: string; icon: string }> = [
  { key: 'all', label: 'All', icon: '🌴' },
  { key: 'tiki-bar', label: 'Tiki', icon: CATEGORY_ICONS['tiki-bar'] },
  { key: 'mid-century-lodging', label: 'Lodging', icon: CATEGORY_ICONS['mid-century-lodging'] },
  { key: 'vintage-diner', label: 'Diners', icon: CATEGORY_ICONS['vintage-diner'] },
  { key: 'roadside-attraction', label: 'Roadside', icon: CATEGORY_ICONS['roadside-attraction'] },
];

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryType | 'all'>('all');
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const { data: listings = [], isLoading } = useListings();

  const visible = listings.filter(
    (l) => categoryFilter === 'all' || l.category === categoryFilter,
  );

  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      if (status !== 'granted') return;
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).then((loc) => {
        setUserLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      });
    });
  }, []);

  const recenterUser = useCallback(() => {
    if (userLocation) {
      mapRef.current?.animateToRegion(
        { ...userLocation, latitudeDelta: 0.5, longitudeDelta: 0.5 },
        600,
      );
    }
  }, [userLocation]);

  const recenterAll = useCallback(() => {
    if (visible.length === 0) return;
    mapRef.current?.fitToCoordinates(
      visible.map((l) => ({ latitude: l.latitude, longitude: l.longitude })),
      { edgePadding: { top: 80, right: 40, bottom: 220, left: 40 }, animated: true },
    );
  }, [visible]);

  function handleMarkerPress(listing: Listing) {
    setSelected(listing);
    mapRef.current?.animateToRegion(
      { latitude: listing.latitude - 0.002, longitude: listing.longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 },
      400,
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={USE_GOOGLE ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
        initialRegion={INITIAL_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        onPress={() => setSelected(null)}
      >
        {visible.map((listing) => (
          <Marker
            key={listing.id}
            coordinate={{ latitude: listing.latitude, longitude: listing.longitude }}
            onPress={() => handleMarkerPress(listing)}
          >
            <View style={[
              styles.markerPin,
              { backgroundColor: CATEGORY_COLORS[listing.category] ?? COLORS.coral },
              selected?.id === listing.id && styles.markerPinSelected,
            ]}>
              <Text style={styles.markerIcon}>{CATEGORY_ICONS[listing.category] ?? '📍'}</Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Top overlay: title + filter pills */}
      <SafeAreaView style={styles.topOverlay} edges={['top']} pointerEvents="box-none">
        <View style={styles.topBar}>
          <View style={styles.titleBadge}>
            <Text style={styles.titleBadgeText}>🗺️ Map</Text>
            {!isLoading && (
              <Text style={styles.titleCount}>{visible.length}</Text>
            )}
            {isLoading && <ActivityIndicator size="small" color={COLORS.textInverse} style={{ marginLeft: 6 }} />}
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          pointerEvents="box-none"
        >
          {CATEGORY_FILTERS.map((f) => {
            const isActive = f.key === categoryFilter;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => { setCategoryFilter(f.key); setSelected(null); }}
                activeOpacity={0.85}
              >
                <Text style={styles.filterChipIcon}>{f.icon}</Text>
                <Text style={[styles.filterChipLabel, isActive && styles.filterChipLabelActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>

      {/* FABs */}
      <View style={styles.fabs}>
        <TouchableOpacity style={styles.fab} onPress={recenterAll}>
          <Ionicons name="expand" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        {userLocation && (
          <TouchableOpacity style={styles.fab} onPress={recenterUser}>
            <Ionicons name="locate" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Selected listing card */}
      {selected && (
        <Pressable
          style={styles.selectedCard}
          onPress={() => router.push(`/listing/${selected.id}`)}
        >
          <View style={styles.selectedCardInner}>
            <View style={[styles.selectedCategoryDot, { backgroundColor: CATEGORY_COLORS[selected.category] }]} />
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedTitle} numberOfLines={1}>{selected.title}</Text>
              <Text style={styles.selectedMeta} numberOfLines={1}>
                {CATEGORY_ICONS[selected.category]} {selected.city}, {selected.state}
                {selected.hours ? `  ·  ${selected.hours}` : ''}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </View>
          <Text style={styles.selectedCta}>Tap to view details →</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  topBar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mapOverlay,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    gap: 6,
  },
  titleBadgeText: {
    color: COLORS.textInverse,
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
  },
  titleCount: {
    color: COLORS.accentLight,
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },
  filterRow: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.mapOverlay,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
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

  markerPin: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: COLORS.surface,
    ...SHADOW.md,
  },
  markerPinSelected: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 3,
    borderColor: COLORS.accentLight,
  },
  markerIcon: { fontSize: 18 },

  fabs: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: 220,
    gap: SPACING.sm,
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.md,
  },

  selectedCard: {
    position: 'absolute',
    bottom: 90,
    left: SPACING.lg,
    right: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    gap: SPACING.xs,
    ...SHADOW.lg,
  },
  selectedCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  selectedCategoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    flexShrink: 0,
  },
  selectedInfo: { flex: 1 },
  selectedTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  selectedMeta: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  selectedCta: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
});
