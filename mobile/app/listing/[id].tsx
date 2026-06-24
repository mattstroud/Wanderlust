import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from 'react-native-maps';

import { useListing } from '@/hooks/useListings';
import { useStore } from '@/store/useStore';
import { CategoryBadge } from '@/components/CategoryBadge';
import { COLORS, SPACING, FONT_SIZE, RADIUS, SHADOW, CATEGORY_COLORS } from '@/constants/theme';

const GOOGLE_MAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? '';
const USE_GOOGLE = Platform.OS === 'android' || (Platform.OS === 'ios' && GOOGLE_MAPS_KEY.length > 0);

interface ActionButtonProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  color?: string;
}

function ActionButton({ icon, label, onPress, color = COLORS.primary }: ActionButtonProps) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { borderColor: color + '40' }]} onPress={onPress}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.actionBtnLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: listing, isLoading } = useListing(id);
  const { getUserPlace, toggleFavorite, toggleVisited } = useStore();

  const userPlace = getUserPlace(id);
  const isFavorite = userPlace?.isFavorite ?? false;
  const hasVisited = userPlace?.hasVisited ?? false;

  const openMaps = useCallback(() => {
    if (!listing) return;
    const addr = `${listing.address}, ${listing.city}, ${listing.state}`;
    const encodedAddr = encodeURIComponent(addr);
    const url =
      Platform.OS === 'ios'
        ? `maps:0,0?q=${encodedAddr}`
        : `geo:${listing.latitude},${listing.longitude}?q=${encodedAddr}`;
    Linking.openURL(url).catch(() =>
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodedAddr}`),
    );
  }, [listing]);

  const openWebsite = useCallback(() => {
    if (listing?.website) Linking.openURL(listing.website);
  }, [listing]);

  const callPhone = useCallback(() => {
    if (listing?.phone) Linking.openURL(`tel:${listing.phone.replace(/\D/g, '')}`);
  }, [listing]);

  const openInstagram = useCallback(() => {
    if (!listing?.instagram) return;
    const handle = listing.instagram.replace('@', '');
    Linking.openURL(`https://instagram.com/${handle}`).catch(() => {});
  }, [listing]);

  const handleToggleVisited = useCallback(() => {
    if (!listing) return;
    if (hasVisited) {
      Alert.alert(
        'Mark as not visited?',
        'Remove this place from your visited list?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => toggleVisited(listing.id) },
        ],
      );
    } else {
      toggleVisited(listing.id);
    }
  }, [listing, hasVisited, toggleVisited]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  if (!listing) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorIcon}>😢</Text>
        <Text style={styles.loadingText}>Listing not found</Text>
      </View>
    );
  }

  const markerColor = CATEGORY_COLORS[listing.category] ?? COLORS.coral;

  return (
    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Hero image / placeholder */}
      <View style={styles.hero}>
        {listing.thumbnail ? (
          <Image source={{ uri: listing.thumbnail }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={[styles.heroPlaceholder, { backgroundColor: markerColor + '25' }]}>
            <Text style={styles.heroPlaceholderIcon}>
              {listing.category === 'tiki-bar' ? '🍹' :
               listing.category === 'mid-century-lodging' ? '🏨' :
               listing.category === 'vintage-diner' ? '🍔' : '🛣️'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        {/* Title + favorite */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{listing.title}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(listing.id)} hitSlop={8}>
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={28}
              color={isFavorite ? COLORS.coral : COLORS.textLight}
            />
          </TouchableOpacity>
        </View>

        <CategoryBadge category={listing.category} />

        {/* Location */}
        <TouchableOpacity style={styles.locationRow} onPress={openMaps}>
          <Ionicons name="location" size={16} color={COLORS.primary} />
          <Text style={styles.locationText}>
            {listing.address ? `${listing.address}, ` : ''}{listing.city}, {listing.state}
            {listing.zip ? ` ${listing.zip}` : ''}
          </Text>
          <Ionicons name="open-outline" size={14} color={COLORS.textLight} />
        </TouchableOpacity>

        {/* Hours */}
        {listing.hours && (
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={16} color={COLORS.textLight} />
            <Text style={styles.infoText}>{listing.hours}</Text>
          </View>
        )}

        {/* Action buttons */}
        <View style={styles.actions}>
          {listing.phone && (
            <ActionButton icon="call" label="Call" onPress={callPhone} />
          )}
          {listing.website && (
            <ActionButton icon="globe" label="Website" onPress={openWebsite} />
          )}
          <ActionButton icon="navigate" label="Directions" onPress={openMaps} />
          {listing.instagram && (
            <ActionButton icon="logo-instagram" label="Instagram" onPress={openInstagram} color="#C13584" />
          )}
        </View>

        {/* Visited / Favorite CTAs */}
        <View style={styles.trackRow}>
          <TouchableOpacity
            style={[styles.trackBtn, isFavorite && styles.trackBtnActive]}
            onPress={() => toggleFavorite(listing.id)}
          >
            <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={18} color={isFavorite ? COLORS.surface : COLORS.coral} />
            <Text style={[styles.trackBtnLabel, isFavorite && styles.trackBtnLabelActive]}>
              {isFavorite ? 'Saved' : 'Save'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.trackBtn, hasVisited && styles.trackBtnVisited]}
            onPress={handleToggleVisited}
          >
            <Ionicons name={hasVisited ? 'checkmark-circle' : 'checkmark-circle-outline'} size={18} color={hasVisited ? COLORS.surface : COLORS.success} />
            <Text style={[styles.trackBtnLabel, hasVisited && styles.trackBtnLabelActive]}>
              {hasVisited ? 'Visited!' : 'Mark Visited'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        {listing.description && listing.description !== listing.excerpt && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{listing.description}</Text>
          </View>
        )}

        {/* Mini map */}
        {listing.latitude !== 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>
            <TouchableOpacity onPress={openMaps} activeOpacity={0.9}>
              <View style={styles.miniMap}>
                <MapView
                  style={styles.miniMapView}
                  provider={USE_GOOGLE ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
                  region={{
                    latitude: listing.latitude,
                    longitude: listing.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                  pitchEnabled={false}
                  rotateEnabled={false}
                  pointerEvents="none"
                >
                  <Marker
                    coordinate={{ latitude: listing.latitude, longitude: listing.longitude }}
                    pinColor={markerColor}
                  />
                </MapView>
                <View style={styles.miniMapOverlay}>
                  <Text style={styles.miniMapCta}>Open in Maps →</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Tags */}
        {listing.tags.length > 0 && (
          <View style={[styles.section, styles.sectionLast]}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tagRow}>
              {listing.tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagLabel}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.background },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.background,
  },
  loadingText: { fontSize: FONT_SIZE.md, color: COLORS.textSecondary },
  errorIcon: { fontSize: 48 },

  hero: { height: 240, backgroundColor: COLORS.borderLight },
  heroImage: { width: '100%', height: '100%' },
  heroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPlaceholderIcon: { fontSize: 72 },

  body: { padding: SPACING.lg, gap: SPACING.md },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    fontSize: FONT_SIZE.xxl,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 34,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  locationText: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.primary,
    fontWeight: '500',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  infoText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    backgroundColor: COLORS.surface,
    ...SHADOW.sm,
  },
  actionBtnLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },

  trackRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  trackBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  trackBtnActive: {
    backgroundColor: COLORS.coral,
    borderColor: COLORS.coral,
  },
  trackBtnVisited: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  trackBtnLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  trackBtnLabelActive: {
    color: COLORS.surface,
  },

  section: { gap: SPACING.sm },
  sectionLast: { paddingBottom: SPACING.xxl },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  description: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },

  miniMap: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    height: 160,
    ...SHADOW.md,
  },
  miniMapView: { flex: 1 },
  miniMapOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.mapOverlay,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  miniMapCta: {
    color: COLORS.textInverse,
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
  },

  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tag: {
    backgroundColor: COLORS.borderLight,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  tagLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
