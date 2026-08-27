import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { dummyTrips } from '@/data/dummyTrips';

const { width } = Dimensions.get('window');
const HP = width * 0.04; // 4% horizontal padding

const PEOPLE = [
  { id: '1', name: 'Alex R.', avatar: 'https://api.dicebear.com/7.x/thumbs/png?seed=alex&backgroundColor=6366f1' },
  { id: '2', name: 'Sam K.', avatar: 'https://api.dicebear.com/7.x/thumbs/png?seed=sam&backgroundColor=f59e0b' },
  { id: '3', name: 'Jordan M.', avatar: 'https://api.dicebear.com/7.x/thumbs/png?seed=jordan&backgroundColor=10b981' },
];

export default function TripDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = dummyTrips.find((t) => t.id === id) ?? dummyTrips[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Hero Image ──────────────────────────────── */}
        <View style={styles.heroContainer}>
          <Image source={{ uri: trip.image }} style={styles.heroImage} resizeMode="cover" />
          {/* Gradient Overlay */}
          <View style={styles.heroOverlay} />

          {/* Back Button */}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          {/* Hero Text */}
          <View style={styles.heroText}>
            <View style={styles.locationPill}>
              <Text style={styles.locationPillText}>📍 {trip.location}</Text>
            </View>
            <Text style={styles.heroTitle}>{trip.title}</Text>
            <Text style={styles.heroDate}>{trip.date}</Text>
          </View>
        </View>

        {/* ── Content ────────────────────────────────── */}
        <View style={styles.content}>

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>About this Trip</Text>
            <Text style={styles.descriptionText}>{trip.description}</Text>
          </View>

          {/* Location Card */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>📍 Location</Text>
            {/* Map Placeholder */}
            <View style={styles.mapPlaceholder}>
              <Text style={styles.mapEmoji}>🗺️</Text>
              <Text style={styles.mapPlaceholderText}>{trip.location}</Text>
              <Text style={styles.mapSubText}>Map view coming soon</Text>
            </View>
          </View>

          {/* People Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}>👥 Companions</Text>
              <TouchableOpacity>
                <Text style={styles.addMoreText}>+ Add</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.peopleRow}>
              {PEOPLE.map((person) => (
                <View key={person.id} style={styles.personItem}>
                  <Image source={{ uri: person.avatar }} style={styles.personAvatar} />
                  <Text style={styles.personName}>{person.name}</Text>
                </View>
              ))}
              <TouchableOpacity style={styles.addPersonBtn}>
                <Text style={styles.addPersonIcon}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Notes Card */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>📝 Notes</Text>
            <Text style={styles.notesText}>
              Pack light — evening temperatures can drop.{'\n'}
              Book a sunset boat tour in advance.{'\n'}
              Try local wine at the caldera restaurants.
            </Text>
          </View>

          {/* Edit Button */}
          <TouchableOpacity style={styles.editBtn} activeOpacity={0.85}>
            <Text style={styles.editBtnText}>✏️  Edit Trip</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: { flex: 1 },

  // Hero
  heroContainer: {
    position: 'relative',
    height: 320,
  },
  heroImage: {
    width: width,
    height: 320,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: 'rgba(0,0,0,0)',
    // Simulated gradient using multiple overlapping views
    backgroundImage: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: HP,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: '600',
    lineHeight: 24,
  },
  heroText: {
    position: 'absolute',
    bottom: 20,
    left: HP,
    right: HP,
    gap: 6,
  },
  locationPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(99,102,241,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  locationPillText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroDate: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
  },

  // Content
  content: {
    paddingHorizontal: HP,
    paddingTop: 20,
    paddingBottom: 40,
    gap: HP,
  },

  // Cards
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  addMoreText: {
    fontSize: 13,
    color: '#6366F1',
    fontWeight: '700',
  },

  // Description
  descriptionText: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
  },

  // Map
  mapPlaceholder: {
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  mapEmoji: { fontSize: 36 },
  mapPlaceholderText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  mapSubText: {
    fontSize: 12,
    color: '#9CA3AF',
  },

  // People
  peopleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flexWrap: 'wrap',
  },
  personItem: {
    alignItems: 'center',
    gap: 6,
  },
  personAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#E0E7FF',
  },
  personName: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  addPersonBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    borderStyle: 'dashed',
  },
  addPersonIcon: {
    fontSize: 24,
    color: '#6366F1',
    fontWeight: '300',
    lineHeight: 28,
  },

  // Notes
  notesText: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 26,
  },

  // Edit Button
  editBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.40,
    shadowRadius: 16,
    elevation: 8,
    marginTop: 4,
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
