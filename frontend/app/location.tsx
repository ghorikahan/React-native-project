// ╔══════════════════════════════════════════════════════════════╗
// ║                   📍  LOCATION SCREEN                       ║
// ║  Gets user's GPS location and shows it on an interactive map║
// ╚══════════════════════════════════════════════════════════════╝
//
// HOW THIS SCREEN WORKS (simple flow):
//
//   ┌─────────────────────┐
//   │ Ask for location    │── Denied ──▶ Show "Grant Access" screen
//   │ permission          │
//   └────── Granted ──────┘
//           │
//           ▼
//   ┌─────────────────────┐
//   │ Fetch GPS position  │ ← Shows "Finding your location…" spinner
//   │ + reverse geocode   │   (converts lat/lng → readable address)
//   └─────────────────────┘
//           │
//           ▼
//   ┌─────────────────────┐
//   │ Show interactive map│
//   │ with marker + info  │
//   │ card at bottom      │
//   └─────────────────────┘
//           │
//     "Use This Location"
//           │
//           ▼
//   Go back to Create Trip (with lat, lng, address attached)
//
// WHAT EACH HOOK DOES:
//   • useState('location')       → stores { latitude, longitude }
//   • useState('address')        → stores the human-readable address
//   • useState('isLoading')      → true while GPS is being fetched
//   • useState('permissionDenied') → true if user said "no"
//   • useEffect()                → runs once on mount to get location
//   • useRef('mapRef')           → "remote control" for the MapView

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function LocationScreen() {

  // ──────────────────────────────────────────────────
  // STATE: Things that change as the user interacts
  // ──────────────────────────────────────────────────

  // The user's GPS coordinates (null until we fetch them)
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  // Human-readable address like "123 Main St, New York, USA"
  // (null if reverse geocoding fails — that's okay, we still have coordinates)
  const [address, setAddress] = useState<string | null>(null);

  // Error message to show if something goes wrong
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // true while we're fetching the GPS position (shows spinner)
  const [isLoading, setIsLoading] = useState(true);

  // true if user denied location permission
  const [permissionDenied, setPermissionDenied] = useState(false);

  // A "remote control" for the map — we use this to animate/pan the map
  const mapRef = useRef<MapView>(null);

  // ──────────────────────────────────────────────────
  // ON MOUNT: Ask for permission → fetch GPS location
  // ──────────────────────────────────────────────────
  // useEffect with [] runs ONCE when the screen first opens.
  // It does three things in order:
  //   1. Request location permission
  //   2. Get current GPS coordinates
  //   3. Convert coordinates to a readable address (reverse geocoding)
  useEffect(() => {
    (async () => {
      try {
        // --- Step 1: Ask for permission ---
        // This shows the system popup: "Allow app to access your location?"
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          // User said "no" → show the permission-denied screen
          setPermissionDenied(true);
          setIsLoading(false);
          return;
        }

        // --- Step 2: Get current GPS position ---
        // accuracy: Highest = most precise GPS reading available
        // This gives street-level precision for exact address detection
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Highest,
        });

        const coords = {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        };
        setLocation(coords);

        // --- Step 3: Convert lat/lng to a readable address ---
        // This is called "reverse geocoding" — it turns numbers into a street name.
        // Example: (40.7128, -74.0060) → "123 Wall Street, Financial District, New York, NY 10005, USA"
        try {
          const reverseGeocode = await Location.reverseGeocodeAsync(coords);
          if (reverseGeocode.length > 0) {
            const place = reverseGeocode[0];

            // Build a PRECISE address using all available components
            // We construct it piece by piece for maximum detail:
            //   "123 Main Street, Downtown, New York, NY 10001, USA"

            // Street part: combine house number + street name
            // e.g. "123" + "Main Street" → "123 Main Street"
            const streetPart = [
              place.streetNumber,  // "123"
              place.street,        // "Main Street"
            ].filter(Boolean).join(' ');

            // If the place has a specific name different from the street
            // (like "Central Park" or "Taj Mahal"), include it
            const placeName = place.name && place.name !== place.street && place.name !== place.streetNumber
              ? place.name
              : null;

            // Build the full address from most specific → least specific
            const parts = [
              placeName,                              // "Central Park" (landmark name, if any)
              streetPart || null,                      // "123 Main Street"
              place.district || place.subregion,       // "Downtown" / neighborhood
              place.city,                              // "New York"
              place.region,                            // "NY" / state
              place.postalCode,                        // "10001"
              place.country,                           // "USA"
            ].filter(Boolean);

            // Remove consecutive duplicates
            // (sometimes city and region are the same, e.g. "Delhi, Delhi")
            const dedupedParts = parts.filter(
              (part, index) => index === 0 || part !== parts[index - 1]
            );

            setAddress(dedupedParts.join(', '));
          }
        } catch {
          // If reverse geocoding fails, that's fine — we still have the coordinates
          console.warn('Reverse geocoding failed (non-critical)');
        }
      } catch (error) {
        setErrorMsg('Could not fetch location. Please try again.');
        console.warn('Location error:', error);
      } finally {
        // Whether success or failure, stop showing the loading spinner
        setIsLoading(false);
      }
    })();
  }, []);

  // ──────────────────────────────────────────────────
  // BUTTON HANDLERS
  // ──────────────────────────────────────────────────

  // ✅ User taps "Use This Location" → send data back to Create Trip
  const handleConfirm = () => {
    if (!location) return;
    // router.replace() goes back to Create Trip and passes the location as URL params.
    // Create Trip reads these with useLocalSearchParams().
    router.replace({
      pathname: '/create-trip',
      params: {
        locationLat: location.latitude.toString(),
        locationLng: location.longitude.toString(),
        locationAddress: address ?? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
      },
    });
  };

  // ◎ User taps re-center → smoothly pan the map back to their position
  const handleRecenter = () => {
    if (!location || !mapRef.current) return;
    mapRef.current.animateToRegion(
      {
        ...location,
        latitudeDelta: 0.01,   // zoom level (smaller = more zoomed in)
        longitudeDelta: 0.01,
      },
      800 // animation takes 800 milliseconds
    );
  };

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Permission denied               ║
  // ╚════════════════════════════════════════════════╝
  if (permissionDenied) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.permissionCard}>
          <View style={styles.permIconCircle}>
            <Text style={styles.permIcon}>📍</Text>
          </View>

          <Text style={styles.permTitle}>Location Access Needed</Text>
          <Text style={styles.permSubtitle}>
            We need your location to pin your travel destination on the map.
            Your location data stays private and is only used within the app.
          </Text>

          {/* Retry: ask for permission again */}
          <TouchableOpacity
            style={styles.permButton}
            onPress={async () => {
              setPermissionDenied(false);
              setIsLoading(true);
              const { status } = await Location.requestForegroundPermissionsAsync();
              if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({
                  accuracy: Location.Accuracy.Highest,
                });
                const coords = {
                  latitude: loc.coords.latitude,
                  longitude: loc.coords.longitude,
                };
                setLocation(coords);

                // Also reverse geocode for a precise address
                try {
                  const reverseGeocode = await Location.reverseGeocodeAsync(coords);
                  if (reverseGeocode.length > 0) {
                    const place = reverseGeocode[0];
                    const streetPart = [place.streetNumber, place.street].filter(Boolean).join(' ');
                    const placeName = place.name && place.name !== place.street && place.name !== place.streetNumber
                      ? place.name : null;
                    const parts = [
                      placeName, streetPart || null, place.district || place.subregion,
                      place.city, place.region, place.postalCode, place.country,
                    ].filter(Boolean);
                    const dedupedParts = parts.filter((p, i) => i === 0 || p !== parts[i - 1]);
                    setAddress(dedupedParts.join(', '));
                  }
                } catch {
                  console.warn('Reverse geocoding failed on retry (non-critical)');
                }
              } else {
                setPermissionDenied(true);
              }
              setIsLoading(false);
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.permButtonText}>Grant Location Access</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.permDismiss}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Loading (fetching GPS)          ║
  // ╚════════════════════════════════════════════════╝
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Finding your location…</Text>
        <Text style={styles.loadingSub}>This may take a few seconds</Text>
      </View>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Error                           ║
  // ╚════════════════════════════════════════════════╝
  if (errorMsg || !location) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.permissionCard}>
          <View style={[styles.permIconCircle, { backgroundColor: '#FEF2F2' }]}>
            <Text style={styles.permIcon}>⚠️</Text>
          </View>
          <Text style={styles.permTitle}>Location Error</Text>
          <Text style={styles.permSubtitle}>
            {errorMsg || 'Unable to determine your location. Please check your GPS settings and try again.'}
          </Text>
          <TouchableOpacity
            style={styles.permButton}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Text style={styles.permButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Map with location               ║
  // ╚════════════════════════════════════════════════╝
  // Location is ready! Show:
  //   - Full-screen interactive map
  //   - A red marker at the user's position
  //   - An info card at the bottom with coordinates + address
  //   - "Cancel" and "Use This Location" buttons
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* ── Full-screen Map ──────────────────────────
          MapView renders Google Maps (Android) or Apple Maps (iOS).
          initialRegion = where the map is centered when it first loads.
          latitudeDelta/longitudeDelta = zoom level (0.01 ≈ street-level zoom).
      */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}       // blue dot showing user's real-time position
        showsMyLocationButton={false}  // we have our own re-center button
        showsCompass={true}
      >
        {/* A pin/marker dropped at the user's coordinates */}
        <Marker
          coordinate={location}
          title="📍 You are here"
          description={address || `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`}
        />
      </MapView>

      {/* ── Top bar: Close, Title, Re-center ────────── */}
      <SafeAreaView style={styles.mapTopBar}>
        <TouchableOpacity
          style={styles.mapTopBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.mapTopBtnText}>✕</Text>
        </TouchableOpacity>

        <Text style={styles.mapTitle}>📍 Pick Location</Text>

        {/* Re-center: animate map back to user's GPS position */}
        <TouchableOpacity
          style={styles.mapTopBtn}
          onPress={handleRecenter}
          activeOpacity={0.7}
        >
          <Text style={styles.mapTopBtnText}>◎</Text>
        </TouchableOpacity>
      </SafeAreaView>

      {/* ── Bottom info card ─────────────────────────
          Shows coordinates + address in a white card that
          slides up from the bottom of the screen.
      */}
      <View style={styles.bottomCard}>

        {/* Row 1: Coordinates (latitude, longitude) */}
        <View style={styles.coordsSection}>
          <View style={styles.coordIconWrap}>
            <Text style={styles.coordIconEmoji}>🌐</Text>
          </View>
          <View style={styles.coordsInfo}>
            <Text style={styles.coordsLabel}>Coordinates</Text>
            <Text style={styles.coordsValue}>
              {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </Text>
          </View>
        </View>

        {/* Row 2: Address (only shown if reverse geocoding succeeded) */}
        {address && (
          <View style={styles.addressSection}>
            <View style={[styles.coordIconWrap, { backgroundColor: '#ECFDF5' }]}>
              <Text style={styles.coordIconEmoji}>🏠</Text>
            </View>
            <View style={styles.coordsInfo}>
              <Text style={styles.coordsLabel}>Address</Text>
              <Text style={styles.addressValue} numberOfLines={2}>
                {address}
              </Text>
            </View>
          </View>
        )}

        {/* Row 3: Action buttons */}
        <View style={styles.bottomActions}>
          {/* Cancel → go back without selecting a location */}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          {/* Confirm → send location back to Create Trip */}
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={handleConfirm}
            activeOpacity={0.85}
          >
            <Text style={styles.confirmIcon}>✅</Text>
            <Text style={styles.confirmText}>Use This Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ╔══════════════════════════════════════════════════════════════╗
// ║                        STYLES                               ║
// ╚══════════════════════════════════════════════════════════════╝

const styles = StyleSheet.create({

  // -- Full-screen layout --
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centered: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A202C',
    marginTop: 8,
  },
  loadingSub: {
    fontSize: 14,
    color: '#A0AEC0',
    fontWeight: '500',
  },

  // -- Permission screen --
  permissionContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 24,
  },
  backText: {
    fontSize: 16,
    color: '#6C63FF',
    fontWeight: '600',
  },
  permissionCard: {
    alignItems: 'center',
    gap: 16,
  },
  permIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F0EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  permIcon: {
    fontSize: 44,
  },
  permTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A202C',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  permSubtitle: {
    fontSize: 15,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 23,
    paddingHorizontal: 12,
  },
  permButton: {
    marginTop: 8,
    backgroundColor: '#6C63FF',
    paddingHorizontal: 36,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  permButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  permDismiss: {
    marginTop: 4,
    fontSize: 14,
    color: '#A0AEC0',
    fontWeight: '600',
  },

  // -- Map (fills the screen) --
  map: {
    flex: 1,
  },

  // -- Top bar overlay on the map --
  mapTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  mapTopBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  mapTopBtnText: {
    fontSize: 20,
    color: '#1A202C',
    fontWeight: '700',
  },
  mapTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  // -- Bottom white card (coordinates + address + buttons) --
  bottomCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 12,
  },

  // -- Coordinates row --
  coordsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  coordIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coordIconEmoji: {
    fontSize: 22,
  },
  coordsInfo: {
    flex: 1,
    gap: 2,
  },
  coordsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A0AEC0',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  coordsValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'],
  },

  // -- Address row --
  addressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F5',
  },
  addressValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    lineHeight: 20,
  },

  // -- Bottom action buttons (Cancel / Use This Location) --
  bottomActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: '#F7F8FA',
    borderWidth: 1.5,
    borderColor: '#EDF2F7',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#718096',
  },
  confirmButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: '#6C63FF',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  confirmIcon: {
    fontSize: 16,
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
