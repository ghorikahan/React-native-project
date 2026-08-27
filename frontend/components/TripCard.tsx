import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Trip } from '@/data/dummyTrips';

const { width } = Dimensions.get('window');
const HP = width * 0.04; // 4% horizontal padding
const CARD_WIDTH = width - HP * 2;

interface TripCardProps {
  trip: Trip;
}

export default function TripCard({ trip }: TripCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({ pathname: '/trip-details', params: { id: trip.id } })
      }
      activeOpacity={0.92}
    >
      {/* Image */}
      <View style={styles.imageWrapper}>
        <Image source={{ uri: trip.image }} style={styles.image} resizeMode="cover" />
        <View style={styles.dateBadge}>
          <Text style={styles.dateBadgeText}>{trip.date}</Text>
        </View>
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {trip.title}
        </Text>
        <View style={styles.locationRow}>
          <Text style={styles.pin}>📍</Text>
          <Text style={styles.locationText} numberOfLines={1}>
            {trip.location}
          </Text>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {trip.description}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    marginHorizontal: HP,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 14,
    elevation: 5,
    overflow: 'hidden',
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 185,
  },
  dateBadge: {
    position: 'absolute',
    bottom: 10,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.52)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  dateBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  body: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 5,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pin: { fontSize: 12 },
  locationText: {
    fontSize: 13,
    color: '#6366F1',
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginTop: 2,
  },
});
