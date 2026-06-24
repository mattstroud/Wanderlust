import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Listing } from '@/types';
import { CategoryBadge } from './CategoryBadge';
import { useStore } from '@/store/useStore';
import { COLORS, SPACING, RADIUS, FONT_SIZE, SHADOW } from '@/constants/theme';

interface Props {
  listing: Listing;
  distance?: number;
  compact?: boolean;
}

const PLACEHOLDER_COLORS: Record<string, string> = {
  'tiki-bar': '#E5673A',
  'mid-century-lodging': '#2176AE',
  'vintage-diner': '#C8A43C',
  'roadside-attraction': '#1E5C3A',
  other: '#9E7B6B',
};

const PLACEHOLDER_ICONS: Record<string, string> = {
  'tiki-bar': '🍹',
  'mid-century-lodging': '🏨',
  'vintage-diner': '🍔',
  'roadside-attraction': '🛣️',
  other: '📍',
};

export function ListingCard({ listing, distance, compact = false }: Props) {
  const { getUserPlace, toggleFavorite } = useStore();
  const userPlace = getUserPlace(listing.id);
  const isFavorite = userPlace?.isFavorite ?? false;
  const hasVisited = userPlace?.hasVisited ?? false;

  const placeholderBg = PLACEHOLDER_COLORS[listing.category] ?? PLACEHOLDER_COLORS.other;
  const placeholderIcon = PLACEHOLDER_ICONS[listing.category] ?? '📍';

  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.cardCompact]}
      onPress={() => router.push(`/listing/${listing.id}`)}
      activeOpacity={0.92}
    >
      {/* Image / Placeholder */}
      <View style={[styles.imageContainer, compact && styles.imageContainerCompact]}>
        {listing.thumbnail ? (
          <Image
            source={{ uri: listing.thumbnail }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.placeholder, { backgroundColor: placeholderBg + '30' }]}>
            <Text style={styles.placeholderIcon}>{placeholderIcon}</Text>
          </View>
        )}
        {listing.featured && !compact && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>⭐ Featured</Text>
          </View>
        )}
        {hasVisited && (
          <View style={styles.visitedBadge}>
            <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={compact ? 1 : 2}>
            {listing.title}
          </Text>
          <TouchableOpacity
            onPress={() => toggleFavorite(listing.id)}
            hitSlop={8}
            style={styles.favoriteBtn}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorite ? COLORS.coral : COLORS.textLight}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.meta}>
          <Ionicons name="location-outline" size={13} color={COLORS.textLight} />
          <Text style={styles.location} numberOfLines={1}>
            {listing.city}, {listing.state}
            {distance !== undefined && ` · ${distance < 0.1 ? 'Here' : distance < 10 ? `${distance.toFixed(1)} mi` : `${Math.round(distance)} mi`}`}
          </Text>
        </View>

        {!compact && (
          <>
            <CategoryBadge category={listing.category} size="sm" />
            <Text style={styles.excerpt} numberOfLines={2}>
              {listing.excerpt}
            </Text>
          </>
        )}

        {compact && <CategoryBadge category={listing.category} size="sm" />}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOW.md,
  },
  cardCompact: {
    flexDirection: 'row',
    height: 100,
    marginBottom: SPACING.sm,
  },
  imageContainer: {
    height: 160,
    backgroundColor: COLORS.borderLight,
    position: 'relative',
  },
  imageContainerCompact: {
    height: 100,
    width: 100,
    flexShrink: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 40,
  },
  featuredBadge: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.primaryDark + 'E0',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
  },
  featuredText: {
    color: COLORS.accentLight,
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
  },
  visitedBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    padding: 2,
  },
  content: {
    padding: SPACING.md,
    gap: SPACING.xs,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 24,
  },
  titleCompact: {
    fontSize: FONT_SIZE.md,
    lineHeight: 20,
  },
  favoriteBtn: {
    marginTop: 1,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  location: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textLight,
    flex: 1,
  },
  excerpt: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: SPACING.xs,
  },
});
