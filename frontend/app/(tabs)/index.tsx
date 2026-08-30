import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { dummyTrips } from '@/data/dummyTrips';
import TripCard from '@/components/TripCard';

const { width } = Dimensions.get('window');
const PAD = 20;

// ─────────────────────────────────────────────────
// Home Screen — Premium Travel Dashboard
// ─────────────────────────────────────────────────
export default function HomeScreen() {
  const [query, setQuery] = useState('');

  const filtered = dummyTrips.filter(
    (t) =>
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.location.toLowerCase().includes(query.toLowerCase())
  );

  // ── Header + Search (scrolls with list) ────────
  const ListHeader = () => (
    <View style={styles.headerSection}>

      {/* Top Row: Title + Avatar */}
      <View style={styles.topRow}>
        <View style={styles.titleGroup}>
          <Text style={styles.greeting}>🌍 Travel Companion</Text>
          <Text style={styles.subtitle}>Capture your journeys</Text>
        </View>
        <TouchableOpacity style={styles.avatarShadow}>
          <Image
            source={{ uri: 'https://api.dicebear.com/7.x/thumbs/png?seed=traveler&backgroundColor=6366f1' }}
            style={styles.avatar}
          />
        </TouchableOpacity>
      </View>

      {/* Search Pill */}
      <View style={styles.searchPill}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Where do you want to go?"
          placeholderTextColor="#A0AEC0"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Section Row */}
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Your Trips</Text>
        <View style={styles.countChip}>
          <Text style={styles.countText}>{filtered.length}</Text>
        </View>
      </View>
    </View>
  );

  // ── Empty State ────────────────────────────────
  const EmptyState = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconCircle}>
        <Text style={styles.emptyIcon}>✈️</Text>
      </View>
      <Text style={styles.emptyTitle}>No trips yet</Text>
      <Text style={styles.emptySub}>Start capturing your travel memories</Text>
      <TouchableOpacity
        style={styles.emptyBtn}
        onPress={() => router.push('/create-trip')}
        activeOpacity={0.85}
      >
        <Text style={styles.emptyBtnText}>+ Create Your First Trip</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <TripCard
            trip={item}
            isFirst={index === 0}
            onPress={() =>
              router.push({ pathname: '/trip-details', params: { id: item.id } })
            }
          />
        )}
        ListHeaderComponent={<ListHeader />}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={[
          styles.listContent,
          filtered.length === 0 && styles.listGrow,
        ]}
        showsVerticalScrollIndicator={false}
      />

      {/* ── Floating Action Button ────────────────── */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => router.push('/create-trip')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContent: {
    paddingBottom: 120,
  },
  listGrow: {
    flexGrow: 1,
  },

  // ── Header Section ────────────────────────────
  headerSection: {
    paddingHorizontal: PAD,
    paddingTop: 16,
    paddingBottom: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  titleGroup: {
    flex: 1,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A202C',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 15,
    color: '#A0AEC0',
    marginTop: 4,
    fontWeight: '500',
    letterSpacing: 0.1,
  },

  // Avatar with shadow ring
  avatarShadow: {
    width: 50,
    height: 50,
    borderRadius: 25,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    marginLeft: 16,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2.5,
    borderColor: '#6C63FF',
  },

  // ── Search Pill ───────────────────────────────
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F8FA',
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginBottom: 24,
    gap: 12,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#2D3748',
    fontWeight: '500',
    padding: 0,
  },
  clearIcon: {
    fontSize: 14,
    color: '#A0AEC0',
    fontWeight: '700',
  },

  // ── Section Row ───────────────────────────────
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: -0.3,
  },
  countChip: {
    backgroundColor: '#6C63FF',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // ── Empty State ───────────────────────────────
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 48,
    paddingHorizontal: PAD * 2,
    gap: 12,
  },
  emptyIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F0EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A202C',
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 15,
    color: '#A0AEC0',
    textAlign: 'center',
    lineHeight: 22,
  },
  emptyBtn: {
    marginTop: 12,
    backgroundColor: '#6C63FF',
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 16,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── FAB ───────────────────────────────────────
  fab: {
    position: 'absolute',
    bottom: 30,
    right: PAD,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6C63FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  fabIcon: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 36,
  },
});
