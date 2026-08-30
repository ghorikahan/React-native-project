import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Trip } from '@/data/dummyTrips';

const { width } = Dimensions.get('window');
const PAD = 20;
const CARD_WIDTH = width - PAD * 2;

// ── Card heights: first card taller for visual emphasis ──
const CARD_HEIGHT_LARGE = 260;
const CARD_HEIGHT_NORMAL = 220;

interface TripCardProps {
  trip: Trip;
  isFirst?: boolean;
  onPress?: () => void;
}

// ─────────────────────────────────────────────────
// TripCard — Image-first with gradient overlay
// Text renders ON TOP of the image (Airbnb style)
// ─────────────────────────────────────────────────
export default function TripCard({ trip, isFirst = false, onPress }: TripCardProps) {
  const cardHeight = isFirst ? CARD_HEIGHT_LARGE : CARD_HEIGHT_NORMAL;

  return (
    <TouchableOpacity
      style={[styles.card, { height: cardHeight }]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* ── Full background image ────────────────── */}
      <Image
        source={{ uri: trip.image }}
        style={[styles.image, { height: cardHeight }]}
        resizeMode="cover"
      />

      {/* ── Dark gradient overlay (bottom half) ──── */}
      <View style={styles.gradientOverlay} />

      {/* ── Date badge (top-right) ───────────────── */}
      <View style={styles.dateBadge}>
        <Text style={styles.dateBadgeText}>{trip.date}</Text>
      </View>

      {/* ── Text content on top of image (bottom) ── */}
      <View style={styles.textOverlay}>
        {/* Location pill */}
        <View style={styles.locationPill}>
          <Text style={styles.locationText}>📍 {trip.location}</Text>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={1}>
          {trip.title}
        </Text>

        {/* Description */}
        <Text style={styles.description} numberOfLines={2}>
          {trip.description}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    marginHorizontal: PAD,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    backgroundColor: '#1A202C', // fallback while image loads
  },

  // Full background image
  image: {
    width: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  // Dark gradient — covers bottom 65% of card
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '65%',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },

  // Date badge — frosted glass style (top-right)
  dateBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  dateBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Text overlay — positioned at bottom of card
  textOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    gap: 6,
  },

  // Location pill
  locationPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(108, 99, 255, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  locationText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // Title — white, bold, on top of dark overlay
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },

  // Description — lighter white text
  description: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.75)',
    lineHeight: 19,
    fontWeight: '500',
  },
});
