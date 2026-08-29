// ╔══════════════════════════════════════════════════════════════╗
// ║                  ✏️  CREATE TRIP SCREEN                     ║
// ║  Form where users fill in trip details, add photos & location║
// ╚══════════════════════════════════════════════════════════════╝
//
// HOW THIS SCREEN WORKS:
//
//   This is a form with 3 main sections:
//     1. Basic Info    → Trip title + description
//     2. Add Details   → Photo (opens Camera) + Location (opens Map) + People
//     3. Notes         → Free-text area for reminders
//
//   When the user taps "Photo" or "Location", we navigate to a
//   separate full-screen modal (/camera or /location). When they
//   confirm their choice, those screens send data BACK to us
//   via URL parameters (like ?photo=file://... or ?locationLat=28.6).
//
//   We read those parameters using useLocalSearchParams() and
//   display the captured photo / selected location in preview cards.
//
// DATA FLOW (Camera):
//   Create Trip ──▶ /camera ──▶ user takes photo ──▶ /create-trip?photo=file://...
//                                                         │
//                                              useLocalSearchParams() reads it
//                                                         │
//                                              setCapturedPhoto(params.photo)
//
// DATA FLOW (Location):
//   Create Trip ──▶ /location ──▶ GPS + Map ──▶ /create-trip?locationLat=28&locationLng=77&locationAddress=Delhi
//                                                         │
//                                              useLocalSearchParams() reads it
//                                                         │
//                                              setCapturedLocation({ lat, lng, address })

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

const { width } = Dimensions.get('window');
const PAD = 20; // Standard horizontal padding used across the screen

export default function CreateTripScreen() {

  // ──────────────────────────────────────────────────
  // FORM STATE: The text inputs the user fills in
  // ──────────────────────────────────────────────────
  const [title, setTitle] = useState('');          // Trip name (e.g. "Santorini Escape")
  const [description, setDescription] = useState(''); // What's this trip about?
  const [notes, setNotes] = useState('');           // Packing list, reminders, etc.

  // ──────────────────────────────────────────────────
  // CAPTURED DATA: Photo and Location from other screens
  // ──────────────────────────────────────────────────

  // Stores the file path of the photo the user took with the camera
  // Example: "file:///data/user/0/com.app/cache/Camera/photo123.jpg"
  // Starts as null (no photo taken yet)
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  // Stores the location the user selected on the map
  // Has latitude, longitude, and a human-readable address
  // Starts as null (no location selected yet)
  const [capturedLocation, setCapturedLocation] = useState<{
    latitude: string;
    longitude: string;
    address: string;
  } | null>(null);

  // ──────────────────────────────────────────────────
  // READING DATA FROM OTHER SCREENS
  // ──────────────────────────────────────────────────
  // When the Camera or Location screen is done, they navigate back
  // to this screen and attach data as URL parameters.
  //
  // useLocalSearchParams() reads those URL parameters.
  // Think of it like reading ?photo=xxx&locationLat=yyy from a web URL.
  const params = useLocalSearchParams<{
    photo?: string;           // Photo file path (from camera)
    locationLat?: string;     // Latitude (from location screen)
    locationLng?: string;     // Longitude (from location screen)
    locationAddress?: string; // Address text (from location screen)
  }>();

  // When the camera screen sends back a photo, save it to our state.
  // useEffect runs whenever params.photo changes.
  React.useEffect(() => {
    if (params.photo) {
      setCapturedPhoto(params.photo);
    }
  }, [params.photo]);

  // When the location screen sends back coordinates, save them to our state.
  // useEffect runs whenever the location params change.
  React.useEffect(() => {
    if (params.locationLat && params.locationLng) {
      setCapturedLocation({
        latitude: params.locationLat,
        longitude: params.locationLng,
        address: params.locationAddress ?? `${params.locationLat}, ${params.locationLng}`,
      });
    }
  }, [params.locationLat, params.locationLng, params.locationAddress]);

  // ──────────────────────────────────────────────────
  // BUTTON HANDLERS
  // ──────────────────────────────────────────────────

  // Open the camera screen (it will come back with a photo)
  const handleOpenCamera = () => {
    router.push('/camera');
  };

  // Remove the captured photo (user changed their mind)
  const handleRemovePhoto = () => {
    setCapturedPhoto(null);
  };

  // Open the location/map screen (it will come back with coordinates)
  const handleOpenLocation = () => {
    router.push('/location');
  };

  // Remove the selected location (user changed their mind)
  const handleRemoveLocation = () => {
    setCapturedLocation(null);
  };

  // ╔════════════════════════════════════════════════╗
  // ║              RENDER THE SCREEN                 ║
  // ╚════════════════════════════════════════════════╝

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />

      {/* KeyboardAvoidingView pushes the form up when the keyboard opens,
          so the text inputs don't get hidden behind the keyboard */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* ── Header bar with back button and title ──── */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.75}
          >
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Trip</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* ── Scrollable form body ──────────────────── */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* ════════════════════════════════════════════
              CARD 1: Basic Info (Title + Description)
              ════════════════════════════════════════════ */}
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardIcon}>✏️</Text>
              <Text style={styles.cardTitle}>Basic Info</Text>
            </View>

            {/* Trip Title input */}
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Trip Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Santorini Escape"
                placeholderTextColor="#A0AEC0"
                value={title}
                onChangeText={setTitle}
                returnKeyType="next"
              />
            </View>

            {/* Description input (multi-line) */}
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="What's this trip about?"
                placeholderTextColor="#A0AEC0"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* ════════════════════════════════════════════
              CARD 2: Add Details (Photo / Location / People)
              Three horizontal buttons that open different features
              ════════════════════════════════════════════ */}
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardIcon}>📎</Text>
              <Text style={styles.cardTitle}>Add Details</Text>
            </View>

            <View style={styles.actionsRow}>

              {/* 📸 PHOTO BUTTON
                  - Tapping this opens the Camera screen
                  - If a photo is already captured, the button turns purple
                    and the label changes to "Retake" */}
              <TouchableOpacity
                style={[
                  styles.actionCard,
                  capturedPhoto && styles.actionCardActive, // purple highlight when photo exists
                ]}
                activeOpacity={0.8}
                onPress={handleOpenCamera}
              >
                <View style={[styles.actionIconCircle, { backgroundColor: '#EEF2FF' }]}>
                  <Text style={styles.actionEmoji}>📸</Text>
                </View>
                <Text style={styles.actionLabel}>
                  {capturedPhoto ? 'Retake' : 'Photo'}
                </Text>
              </TouchableOpacity>

              {/* 📍 LOCATION BUTTON
                  - Tapping this opens the Location/Map screen
                  - If a location is already selected, the button turns green
                    and the label changes to "Change" */}
              <TouchableOpacity
                style={[
                  styles.actionCard,
                  capturedLocation && styles.actionCardActiveGreen, // green highlight when location exists
                ]}
                activeOpacity={0.8}
                onPress={handleOpenLocation}
              >
                <View style={[styles.actionIconCircle, { backgroundColor: '#ECFDF5' }]}>
                  <Text style={styles.actionEmoji}>📍</Text>
                </View>
                <Text style={styles.actionLabel}>
                  {capturedLocation ? 'Change' : 'Location'}
                </Text>
              </TouchableOpacity>

              {/* 👥 PEOPLE BUTTON (placeholder — not wired up yet) */}
              <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
                <View style={[styles.actionIconCircle, { backgroundColor: '#FFF7ED' }]}>
                  <Text style={styles.actionEmoji}>👥</Text>
                </View>
                <Text style={styles.actionLabel}>People</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ════════════════════════════════════════════
              CARD 2b: Photo Preview
              Only visible AFTER the user captures a photo.
              Shows the image with "Retake" and "Remove" buttons.
              ════════════════════════════════════════════ */}
          {capturedPhoto && (
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardIcon}>🖼️</Text>
                <Text style={styles.cardTitle}>Captured Photo</Text>
              </View>

              <View style={styles.photoPreviewWrap}>
                {/* The actual captured photo */}
                <Image
                  source={{ uri: capturedPhoto }}
                  style={styles.photoPreview}
                  resizeMode="cover"
                />

                {/* Buttons overlaid on the bottom of the photo */}
                <View style={styles.photoActions}>
                  {/* Retake → re-open camera */}
                  <TouchableOpacity
                    style={styles.photoActionBtn}
                    onPress={handleOpenCamera}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.photoActionIcon}>📸</Text>
                    <Text style={styles.photoActionText}>Retake</Text>
                  </TouchableOpacity>

                  {/* Remove → delete the photo from this trip */}
                  <TouchableOpacity
                    style={[styles.photoActionBtn, styles.photoRemoveBtn]}
                    onPress={handleRemovePhoto}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.photoActionIcon}>🗑️</Text>
                    <Text style={styles.photoActionText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* ════════════════════════════════════════════
              CARD 2c: Location Preview
              Only visible AFTER the user selects a location.
              Shows address + coordinates with "Change" and "Remove" buttons.
              ════════════════════════════════════════════ */}
          {capturedLocation && (
            <View style={styles.card}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardIcon}>📍</Text>
                <Text style={styles.cardTitle}>Selected Location</Text>
              </View>

              <View style={styles.locationPreviewWrap}>
                {/* Row 1: Address (human-readable) */}
                <View style={styles.locationRow}>
                  <View style={[styles.locationIconWrap, { backgroundColor: '#ECFDF5' }]}>
                    <Text style={styles.locationIconEmoji}>🏠</Text>
                  </View>
                  <View style={styles.locationInfo}>
                    <Text style={styles.locationLabel}>ADDRESS</Text>
                    <Text style={styles.locationValue} numberOfLines={2}>
                      {capturedLocation.address}
                    </Text>
                  </View>
                </View>

                {/* Row 2: Coordinates (latitude, longitude) */}
                <View style={styles.locationRow}>
                  <View style={styles.locationIconWrap}>
                    <Text style={styles.locationIconEmoji}>🌐</Text>
                  </View>
                  <View style={styles.locationInfo}>
                    <Text style={styles.locationLabel}>COORDINATES</Text>
                    <Text style={styles.locationCoords}>
                      {parseFloat(capturedLocation.latitude).toFixed(6)},{' '}
                      {parseFloat(capturedLocation.longitude).toFixed(6)}
                    </Text>
                  </View>
                </View>

                {/* Row 3: Change / Remove buttons */}
                <View style={styles.locationActions}>
                  <TouchableOpacity
                    style={styles.locationChangeBtn}
                    onPress={handleOpenLocation}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.locationChangeBtnIcon}>📍</Text>
                    <Text style={styles.locationChangeBtnText}>Change</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.locationRemoveBtn}
                    onPress={handleRemoveLocation}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.locationChangeBtnIcon}>🗑️</Text>
                    <Text style={styles.locationRemoveBtnText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* ════════════════════════════════════════════
              CARD 3: Notes
              Free-text area for packing lists, reminders, etc.
              ════════════════════════════════════════════ */}
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardIcon}>📝</Text>
              <Text style={styles.cardTitle}>Notes</Text>
            </View>

            <TextInput
              style={[styles.input, styles.notesInput]}
              placeholder="Packing list, reminders, ideas…"
              placeholderTextColor="#A0AEC0"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Empty space at bottom so the sticky Save button doesn't cover content */}
          <View style={{ height: 80 }} />

        </ScrollView>

        {/* ════════════════════════════════════════════
            STICKY SAVE BUTTON (always visible at the bottom)
            Disabled (grayed out) until the user enters a title.
            ════════════════════════════════════════════ */}
        <View style={styles.saveWrap}>
          <TouchableOpacity
            style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]}
            onPress={() => router.back()}
            disabled={!title.trim()} // can't save without a title
            activeOpacity={0.85}
          >
            <Text style={styles.saveBtnText}>
              {title.trim() ? '💾  Save Trip' : 'Enter a title to save'}
            </Text>
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ╔══════════════════════════════════════════════════════════════╗
// ║                        STYLES                               ║
// ║  Organized by section so it's easy to find what you need    ║
// ╚══════════════════════════════════════════════════════════════╝

const styles = StyleSheet.create({

  // -- Screen background --
  safe: {
    flex: 1,
    backgroundColor: '#F8F9FB', // light gray background
  },
  flex: {
    flex: 1,
  },

  // -- Header bar (back button + title) --
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F7F8FA',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  backArrow: {
    fontSize: 20,
    color: '#1A202C',
    fontWeight: '600',
    lineHeight: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: -0.3,
  },
  headerSpacer: {
    width: 42, // same width as back button to center the title
  },

  // -- Scroll container --
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: PAD,
    paddingTop: 20,
    paddingBottom: 20,
    gap: 16, // space between cards
  },

  // -- White cards (each section is wrapped in a card) --
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F5',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardIcon: {
    fontSize: 18,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: -0.2,
  },

  // -- Form fields (label + text input) --
  fieldWrap: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#718096',
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: '#F7F8FA',
    borderWidth: 1.5,
    borderColor: '#EDF2F7',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1A202C',
    fontWeight: '500',
  },
  multiline: {
    height: 100,
    paddingTop: 14,
  },
  notesInput: {
    height: 130,
    paddingTop: 14,
  },

  // -- Horizontal action buttons (Photo / Location / People) --
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 8,
    backgroundColor: '#FAFBFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#EDF2F7',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  // Purple highlight when photo is captured
  actionCardActive: {
    borderColor: '#6C63FF',
    backgroundColor: '#F5F3FF',
  },
  // Green highlight when location is selected
  actionCardActiveGreen: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  actionIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionEmoji: {
    fontSize: 24,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
    letterSpacing: 0.1,
  },

  // -- Photo preview card (shows captured photo) --
  photoPreviewWrap: {
    borderRadius: 16,
    overflow: 'hidden',  // clips the image corners to match the card
    position: 'relative', // needed so the overlay buttons sit on top of the image
  },
  photoPreview: {
    width: '100%',
    height: 220,
    borderRadius: 16,
  },
  photoActions: {
    position: 'absolute', // overlaid on bottom of the photo
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingVertical: 14,
    paddingBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.4)', // dark semi-transparent background
  },
  photoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  photoRemoveBtn: {
    backgroundColor: 'rgba(239,68,68,0.3)', // red tint for "delete"
    borderColor: 'rgba(239,68,68,0.5)',
  },
  photoActionIcon: {
    fontSize: 14,
  },
  photoActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  // -- Location preview card (shows address + coordinates) --
  locationPreviewWrap: {
    gap: 14,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationIconEmoji: {
    fontSize: 20,
  },
  locationInfo: {
    flex: 1,
    gap: 2,
  },
  locationLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A0AEC0',
    letterSpacing: 0.6,
  },
  locationValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    lineHeight: 20,
  },
  locationCoords: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6C63FF',      // purple to stand out
    fontVariant: ['tabular-nums'] as any, // monospaced digits for alignment
    letterSpacing: 0.3,
  },
  locationActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  locationChangeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#F0EEFF',   // light purple
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  locationChangeBtnIcon: {
    fontSize: 14,
  },
  locationChangeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6C63FF',
  },
  locationRemoveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',   // light red
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  locationRemoveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },

  // -- Sticky save button (fixed at the bottom of the screen) --
  saveWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: PAD,
    paddingVertical: 16,
    backgroundColor: 'rgba(248, 249, 251, 0.95)', // semi-transparent so content peeks through
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
  },
  saveBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  // Grayed out state when title is empty
  saveBtnDisabled: {
    backgroundColor: '#CBD5E0',
    shadowColor: '#CBD5E0',
    shadowOpacity: 0.2,
    elevation: 2,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
