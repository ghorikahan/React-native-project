import React, { useState, useEffect } from 'react';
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
  Animated,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { dummyTrips } from '@/data/dummyTrips';
import { useClipboard } from '@/hooks/useClipboard';

const { width } = Dimensions.get('window');
const PAD = 20;
const HERO_H = 380;

// ── Dummy companion data ─────────────────────────
const COMPANIONS = [
  { id: '1', name: 'Alex R.', role: 'Organizer', avatar: 'https://api.dicebear.com/7.x/thumbs/png?seed=alex&backgroundColor=6C63FF' },
  { id: '2', name: 'Sam K.', role: 'Photographer', avatar: 'https://api.dicebear.com/7.x/thumbs/png?seed=sam&backgroundColor=f59e0b' },
  { id: '3', name: 'Jordan M.', role: 'Navigator', avatar: 'https://api.dicebear.com/7.x/thumbs/png?seed=jordan&backgroundColor=10b981' },
  { id: '4', name: 'Casey L.', role: 'Chef', avatar: 'https://api.dicebear.com/7.x/thumbs/png?seed=casey&backgroundColor=ec4899' },
];

// ─────────────────────────────────────────────────
// Trip Details Screen — Premium Immersive Layout
// ─────────────────────────────────────────────────
// ── Notes data for copying ──────────────────────
const NOTES = [
  'Pack light — evening temperatures can drop.',
  'Book a sunset boat tour in advance.',
  'Try local wine at the caldera restaurants.',
  "Don't forget sunscreen and a hat!",
];

const NOTE_COLORS = ['#6C63FF', '#F59E0B', '#10B981', '#EC4899'];

export default function TripDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = dummyTrips.find((t) => t.id === id) ?? dummyTrips[0];

  // ── Clipboard hook for copy functionality ──────
  const { copyToClipboard, isCopied, copiedText } = useClipboard({ resetAfter: 2500 });

  // ── Toast animation ────────────────────────────
  const [toastAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (isCopied) {
      Animated.spring(toastAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
    } else {
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [isCopied]);

  // ── Copy handlers ──────────────────────────────
  const handleCopyLocation = () => {
    copyToClipboard(trip.location);
  };

  const handleCopyNotes = () => {
    const allNotes = NOTES.join('\n• ');
    copyToClipboard(`📝 Trip Notes — ${trip.title}\n\n• ${allNotes}`);
  };

  const handleCopyTripInfo = () => {
    const info = `✈️ ${trip.title}\n📍 ${trip.location}\n🗓 ${trip.date}\n\n${trip.description}`;
    copyToClipboard(info);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >

        {/* ═══════════════════════════════════════════
            HERO IMAGE — Full-width with rounded bottom
            ═══════════════════════════════════════════ */}
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: trip.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          {/* Gradient overlays */}
          <View style={styles.gradientTop} />
          <View style={styles.gradientBottom} />

          {/* Back button */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.75}
          >
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>

          {/* Share button */}
          <TouchableOpacity style={styles.shareBtn} activeOpacity={0.75}>
            <Text style={styles.shareIcon}>↗</Text>
          </TouchableOpacity>

          {/* Hero text overlay */}
          <View style={styles.heroTextWrap}>
            <View style={styles.datePill}>
              <Text style={styles.datePillText}>🗓  {trip.date}</Text>
            </View>
            <Text style={styles.heroTitle}>{trip.title}</Text>
            <View style={styles.locationRow}>
              <Text style={styles.locationPin}>📍</Text>
              <Text style={styles.locationLabel}>{trip.location}</Text>
            </View>
          </View>
        </View>

        {/* ═══════════════════════════════════════════
            CONTENT AREA
            ═══════════════════════════════════════════ */}
        <View style={styles.content}>

          {/* ── Quick Stats ──────────────────────── */}
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>9</Text>
              <Text style={styles.statLabel}>Days</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>4</Text>
              <Text style={styles.statLabel}>People</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>12</Text>
              <Text style={styles.statLabel}>Photos</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>3</Text>
              <Text style={styles.statLabel}>Notes</Text>
            </View>
          </View>

          {/* ── About ────────────────────────────── */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>📖</Text>
              <Text style={styles.cardTitle}>About</Text>
            </View>
            <Text style={styles.bodyText}>{trip.description}</Text>
            <Text style={styles.bodyText}>
              A journey through breathtaking landscapes, vibrant culture, and
              unforgettable experiences. Every moment becomes a story.
            </Text>
          </View>

          {/* ── Location ─────────────────────────── */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>📍</Text>
              <Text style={styles.cardTitle}>Location</Text>
              {/* Copy Location button */}
              <TouchableOpacity
                style={[
                  styles.copyChip,
                  isCopied && copiedText === trip.location && styles.copyChipActive,
                ]}
                onPress={handleCopyLocation}
                activeOpacity={0.75}
              >
                <Text style={styles.copyChipIcon}>
                  {isCopied && copiedText === trip.location ? '✅' : '📋'}
                </Text>
                <Text style={[
                  styles.copyChipText,
                  isCopied && copiedText === trip.location && styles.copyChipTextActive,
                ]}>
                  {isCopied && copiedText === trip.location ? 'Copied!' : 'Copy'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Map placeholder */}
            <View style={styles.mapBox}>
              <Text style={styles.mapIcon}>🗺️</Text>
              <Text style={styles.mapTitle}>{trip.location}</Text>
              <Text style={styles.mapSub}>Interactive map coming soon</Text>
            </View>

            {/* Location details */}
            <View style={styles.locDetailRow}>
              <View style={styles.locDot} />
              <View style={styles.locDetailText}>
                <Text style={styles.locDetailTitle}>Destination</Text>
                <Text style={styles.locDetailValue}>{trip.location}</Text>
              </View>
            </View>
          </View>

          {/* ── People ───────────────────────────── */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>👥</Text>
              <Text style={styles.cardTitle}>People</Text>
              <TouchableOpacity style={styles.inviteChip} activeOpacity={0.75}>
                <Text style={styles.inviteChipText}>+ Invite</Text>
              </TouchableOpacity>
            </View>

            {/* People list */}
            {COMPANIONS.map((p) => (
              <View key={p.id} style={styles.personRow}>
                <Image source={{ uri: p.avatar }} style={styles.personAvatar} />
                <View style={styles.personInfo}>
                  <Text style={styles.personName}>{p.name}</Text>
                  <Text style={styles.personRole}>{p.role}</Text>
                </View>
                <View style={styles.onlineDot} />
              </View>
            ))}

            {/* Add person */}
            <TouchableOpacity style={styles.addPersonRow} activeOpacity={0.75}>
              <View style={styles.addPersonCircle}>
                <Text style={styles.addPersonPlus}>+</Text>
              </View>
              <Text style={styles.addPersonText}>Add a companion</Text>
            </TouchableOpacity>
          </View>

          {/* ── Notes ────────────────────────────── */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardEmoji}>📝</Text>
              <Text style={styles.cardTitle}>Notes</Text>
              {/* Copy All Notes button */}
              <TouchableOpacity
                style={[
                  styles.copyChip,
                  isCopied && copiedText?.startsWith('📝') && styles.copyChipActive,
                ]}
                onPress={handleCopyNotes}
                activeOpacity={0.75}
              >
                <Text style={styles.copyChipIcon}>
                  {isCopied && copiedText?.startsWith('📝') ? '✅' : '📋'}
                </Text>
                <Text style={[
                  styles.copyChipText,
                  isCopied && copiedText?.startsWith('📝') && styles.copyChipTextActive,
                ]}>
                  {isCopied && copiedText?.startsWith('📝') ? 'Copied!' : 'Copy All'}
                </Text>
              </TouchableOpacity>
            </View>

            {NOTES.map((note, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.noteItem,
                  isCopied && copiedText === note && styles.noteItemCopied,
                ]}
                onPress={() => copyToClipboard(note)}
                activeOpacity={0.7}
              >
                <View style={[styles.noteDot, { backgroundColor: NOTE_COLORS[index] }]} />
                <Text style={styles.noteText}>{note}</Text>
                <Text style={styles.noteCopyHint}>
                  {isCopied && copiedText === note ? '✅' : '📋'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Actions ──────────────────────────── */}
          {/* Copy Full Trip Info */}
          <TouchableOpacity
            style={[
              styles.copyTripBtn,
              isCopied && copiedText?.startsWith('✈️') && styles.copyTripBtnActive,
            ]}
            onPress={handleCopyTripInfo}
            activeOpacity={0.85}
          >
            <Text style={styles.copyTripBtnText}>
              {isCopied && copiedText?.startsWith('✈️')
                ? '✅  Trip Info Copied!'
                : '📋  Copy Trip Info'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.editBtn} activeOpacity={0.85}>
            <Text style={styles.editBtnText}>✏️  Edit Trip</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteBtn} activeOpacity={0.85}>
            <Text style={styles.deleteBtnText}>🗑  Delete Trip</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* ── Animated Success Toast ─────────────── */}
      <Animated.View
        style={[
          styles.toast,
          {
            transform: [{
              translateY: toastAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [100, 0],
              }),
            }],
            opacity: toastAnim,
          },
        ]}
        pointerEvents="none"
      >
        <Text style={styles.toastIcon}>✅</Text>
        <Text style={styles.toastText}>Copied to clipboard!</Text>
      </Animated.View>
    </View>
  );
}

// ─────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  scroll: {
    flex: 1,
  },

  // ── Hero ──────────────────────────────────────
  heroWrap: {
    position: 'relative',
    height: HERO_H,
  },
  heroImage: {
    width: width,
    height: HERO_H,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 220,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  // Buttons on hero
  backBtn: {
    position: 'absolute',
    top: 52,
    left: PAD,
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  backArrow: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: '600',
    lineHeight: 24,
  },
  shareBtn: {
    position: 'absolute',
    top: 52,
    right: PAD,
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  shareIcon: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: '600',
  },

  // Hero text
  heroTextWrap: {
    position: 'absolute',
    bottom: 28,
    left: PAD,
    right: PAD,
    gap: 8,
  },
  datePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  datePillText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -0.8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  locationPin: {
    fontSize: 14,
  },
  locationLabel: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },

  // ── Content ───────────────────────────────────
  content: {
    paddingHorizontal: PAD,
    paddingTop: 20,
    paddingBottom: 48,
    gap: 16,
  },

  // ── Stats Bar ─────────────────────────────────
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F5',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNum: {
    fontSize: 24,
    fontWeight: '800',
    color: '#6C63FF',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#A0AEC0',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#EDF2F7',
  },

  // ── Cards ─────────────────────────────────────
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F5',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardEmoji: {
    fontSize: 18,
  },
  cardTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: -0.2,
  },
  bodyText: {
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 24,
  },

  // ── Map Placeholder ───────────────────────────
  mapBox: {
    backgroundColor: '#F7F8FA',
    borderRadius: 16,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: '#EDF2F7',
    borderStyle: 'dashed',
  },
  mapIcon: {
    fontSize: 44,
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
  },
  mapSub: {
    fontSize: 12,
    color: '#A0AEC0',
  },

  // Location detail
  locDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 4,
  },
  locDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#6C63FF',
  },
  locDetailText: {
    flex: 1,
  },
  locDetailTitle: {
    fontSize: 12,
    color: '#A0AEC0',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  locDetailValue: {
    fontSize: 15,
    color: '#1A202C',
    fontWeight: '600',
    marginTop: 2,
  },

  // ── People ────────────────────────────────────
  inviteChip: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  inviteChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6C63FF',
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 6,
  },
  personAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: '#EDF2F7',
  },
  personInfo: {
    flex: 1,
  },
  personName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A202C',
  },
  personRole: {
    fontSize: 12,
    color: '#A0AEC0',
    fontWeight: '500',
    marginTop: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#48BB78',
  },
  addPersonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 6,
  },
  addPersonCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F0EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#D6CCFF',
    borderStyle: 'dashed',
  },
  addPersonPlus: {
    fontSize: 22,
    color: '#6C63FF',
    fontWeight: '300',
    lineHeight: 26,
  },
  addPersonText: {
    fontSize: 14,
    color: '#6C63FF',
    fontWeight: '600',
  },

  // ── Notes ─────────────────────────────────────
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  noteDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 24,
  },

  // ── Action Buttons ────────────────────────────
  editBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
    marginTop: 4,
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  deleteBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FED7D7',
  },
  deleteBtnText: {
    color: '#E53E3E',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── Copy Chip (inline button in card headers) ──
  copyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0EEFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0DAFA',
  },
  copyChipActive: {
    backgroundColor: '#D1FAE5',
    borderColor: '#A7F3D0',
  },
  copyChipIcon: {
    fontSize: 12,
  },
  copyChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6C63FF',
  },
  copyChipTextActive: {
    color: '#059669',
  },

  // ── Note item (now tappable to copy) ───────────
  noteItemCopied: {
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginHorizontal: -8,
  },
  noteCopyHint: {
    fontSize: 14,
    marginLeft: 4,
  },

  // ── Copy Trip Info button ──────────────────────
  copyTripBtn: {
    backgroundColor: '#F0EEFF',
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    marginTop: 4,
  },
  copyTripBtnActive: {
    backgroundColor: '#D1FAE5',
    borderColor: '#A7F3D0',
  },
  copyTripBtnText: {
    color: '#6C63FF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── Success Toast ──────────────────────────────
  toast: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A202C',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  toastIcon: {
    fontSize: 16,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
