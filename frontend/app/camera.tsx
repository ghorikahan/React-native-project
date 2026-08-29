// ╔══════════════════════════════════════════════════════════════╗
// ║                     📸  CAMERA SCREEN                       ║
// ║  Opens full-screen camera so user can take a travel photo   ║
// ╚══════════════════════════════════════════════════════════════╝
//
// HOW THIS SCREEN WORKS (simple flow):
//
//   ┌─────────────────┐
//   │ Did user give   │──── No ───▶ Show "Grant Access" screen
//   │ camera access?  │
//   └────── Yes ──────┘
//           │
//           ▼
//   ┌─────────────────┐
//   │ Show live camera │◄──── "Retake" button
//   │ + shutter button │
//   └────── tap ──────┘
//           │
//           ▼
//   ┌─────────────────┐
//   │ Show captured   │──── "Confirm" ───▶ Go back to Create Trip
//   │ photo preview   │                    (with photo URI attached)
//   └─────────────────┘
//
// WHAT EACH HOOK DOES:
//   • useState('photo')     → stores the file path of the captured image
//   • useState('facing')    → 'back' or 'front' camera
//   • useState('isCapturing') → prevents double-tap while saving
//   • useRef('cameraRef')   → a "remote control" for the camera hardware

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';

// Get the screen size so we can make the photo preview fill the whole screen
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function CameraScreen() {

  // ──────────────────────────────────────────────────
  // STEP 1: Check if user has given camera permission
  // ──────────────────────────────────────────────────
  // useCameraPermissions() gives us two things:
  //   - permission  → an object that tells us: is it granted? is it loading?
  //   - requestPermission → a function we call to show the system popup
  const [permission, requestPermission] = useCameraPermissions();

  // ──────────────────────────────────────────────────
  // STEP 2: Set up our state (things that change)
  // ──────────────────────────────────────────────────
  // "photo" starts as null (no photo taken yet).
  // After the user taps the shutter, it becomes the file path like:
  //   "file:///data/user/0/com.app/cache/Camera/photo123.jpg"
  const [photo, setPhoto] = useState<string | null>(null);

  // Which camera to use: the rear camera ('back') or selfie camera ('front')
  const [facing, setFacing] = useState<'back' | 'front'>('back');

  // Prevents the user from spamming the shutter button while a photo is saving
  const [isCapturing, setIsCapturing] = useState(false);

  // ──────────────────────────────────────────────────
  // STEP 3: Create a "remote control" for the camera
  // ──────────────────────────────────────────────────
  // useRef gives us a variable that persists between renders.
  // We attach it to the <CameraView> below, then call
  // cameraRef.current.takePictureAsync() to snap a photo.
  const cameraRef = useRef<CameraView>(null);

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Permission is still loading     ║
  // ╚════════════════════════════════════════════════╝
  // When the app first opens, it takes a moment to check
  // whether the user previously granted camera access.
  // During this time, permission is null → show a spinner.
  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Permission NOT granted          ║
  // ╚════════════════════════════════════════════════╝
  // The user hasn't given camera access yet (or denied it).
  // We show a friendly screen explaining why we need it,
  // with a button that triggers the system permission popup.
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        {/* "← Back" link to go back without granting */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.permissionCard}>
          {/* Big camera emoji in a circle */}
          <View style={styles.permIconCircle}>
            <Text style={styles.permIcon}>📸</Text>
          </View>

          <Text style={styles.permTitle}>Camera Access Needed</Text>
          <Text style={styles.permSubtitle}>
            We need your camera to capture beautiful travel moments. Your photos
            stay on your device until you choose to share them.
          </Text>

          {/* This button calls requestPermission() which shows the 
              Android/iOS system popup: "Allow app to access camera?" */}
          <TouchableOpacity
            style={styles.permButton}
            onPress={requestPermission}
            activeOpacity={0.85}
          >
            <Text style={styles.permButtonText}>Grant Camera Access</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.permDismiss}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ──────────────────────────────────────────────────
  // BUTTON HANDLERS (what happens when user taps)
  // ──────────────────────────────────────────────────

  // 📷 Take a photo
  const handleCapture = async () => {
    // Safety checks: make sure camera is ready and we're not already capturing
    if (!cameraRef.current || isCapturing) return;

    setIsCapturing(true); // disable the button temporarily
    try {
      // takePictureAsync() tells the camera hardware to snap a photo.
      // It returns an object like { uri: "file://...", width: 1920, height: 1080 }
      const result = await cameraRef.current.takePictureAsync({
        quality: 0.85,        // 85% quality — good balance between clarity and file size
        skipProcessing: false, // let Expo fix photo orientation automatically
      });
      if (result) {
        setPhoto(result.uri); // save the photo path → this switches us to preview mode
      }
    } catch (error) {
      console.warn('Camera capture failed:', error);
    } finally {
      setIsCapturing(false); // re-enable the button
    }
  };

  // 🔄 Flip between front and back camera
  const handleFlipCamera = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  // ↩️ Retake — throw away the photo and go back to live camera
  const handleRetake = () => {
    setPhoto(null); // setting photo back to null switches us to live view
  };

  // ✅ Confirm — user is happy with the photo, go back to Create Trip
  const handleConfirm = () => {
    // router.replace() navigates to /create-trip and passes the photo URI
    // as a URL parameter. The Create Trip screen reads it with useLocalSearchParams().
    router.replace({
      pathname: '/create-trip',
      params: { photo: photo ?? '' },
    });
  };

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Photo taken → show PREVIEW      ║
  // ╚════════════════════════════════════════════════╝
  // When photo is not null, it means the user already snapped a picture.
  // We show the captured image full-screen with two buttons:
  //   - "Retake" → clears photo, goes back to live camera
  //   - "Confirm" → sends photo back to Create Trip screen
  if (photo) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />

        {/* The captured photo displayed full-screen */}
        <Image source={{ uri: photo }} style={styles.previewImage} />

        {/* Dark overlay at top so the title text is readable */}
        <View style={styles.topOverlay}>
          <Text style={styles.previewTitle}>📍 Photo Preview</Text>
        </View>

        {/* Bottom bar with Retake and Confirm buttons */}
        <View style={styles.previewBottomBar}>
          <TouchableOpacity
            style={styles.retakeButton}
            onPress={handleRetake}
            activeOpacity={0.85}
          >
            <Text style={styles.retakeIcon}>↩️</Text>
            <Text style={styles.retakeText}>Retake</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.confirmButton}
            onPress={handleConfirm}
            activeOpacity={0.85}
          >
            <Text style={styles.confirmIcon}>✅</Text>
            <Text style={styles.confirmText}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Live camera → user can shoot    ║
  // ╚════════════════════════════════════════════════╝
  // This is the main camera view. The <CameraView> component
  // shows what the camera sees in real time. We overlay:
  //   - Top: Close (✕) and Flip (🔄) buttons
  //   - Bottom: Shutter button (the big white circle)
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* 
        CameraView = live camera feed.
        ref={cameraRef} → connects our "remote control" so we can take photos.
        facing={facing} → 'back' for rear camera, 'front' for selfie camera.
      */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
      >
        {/* ── Top buttons: Close and Flip ──────────── */}
        <SafeAreaView style={styles.cameraTopBar}>
          {/* Close button → go back to Create Trip without taking a photo */}
          <TouchableOpacity
            style={styles.cameraTopBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.cameraTopBtnText}>✕</Text>
          </TouchableOpacity>

          {/* Flip button → switch between front and back camera */}
          <TouchableOpacity
            style={styles.cameraTopBtn}
            onPress={handleFlipCamera}
            activeOpacity={0.7}
          >
            <Text style={styles.cameraTopBtnText}>🔄</Text>
          </TouchableOpacity>
        </SafeAreaView>

        {/* ── Bottom: Shutter button ──────────────── */}
        <View style={styles.cameraBottomBar}>
          <Text style={styles.captureHint}>Tap to capture your travel moment</Text>

          {/* 
            The shutter button has two parts (like a real camera):
            - Outer ring (white border) = shutterOuter
            - Inner filled circle = shutterInner
            When capturing, we show a spinner instead of the inner circle.
          */}
          <TouchableOpacity
            style={styles.shutterOuter}
            onPress={handleCapture}
            activeOpacity={0.7}
            disabled={isCapturing}
          >
            {isCapturing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <View style={styles.shutterInner} />
            )}
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

// ╔══════════════════════════════════════════════════════════════╗
// ║                        STYLES                               ║
// ╚══════════════════════════════════════════════════════════════╝

const styles = StyleSheet.create({

  // -- Full-screen black background (behind the camera) --
  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  // -- Centered spinner (used while checking permissions) --
  centered: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // -- Permission request screen --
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

  // -- Live camera feed (fills the whole screen) --
  camera: {
    flex: 1,
  },

  // -- Top bar with Close and Flip buttons --
  cameraTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  cameraTopBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.35)', // semi-transparent so camera shows through
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraTopBtnText: {
    fontSize: 20,
    color: '#FFFFFF',
  },

  // -- Bottom bar with shutter button --
  cameraBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 50,
    paddingTop: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  captureHint: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 18,
    letterSpacing: 0.3,
  },

  // -- Shutter button: outer white ring --
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  // -- Shutter button: inner white filled circle --
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FFFFFF',
  },

  // -- Photo preview (captured image shown full-screen) --
  previewImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // -- Preview bottom bar with Retake / Confirm --
  previewBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 28,
    paddingBottom: 50,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },

  // "Retake" button (glass/outlined look)
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  retakeIcon: { fontSize: 18 },
  retakeText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  // "Confirm" button (solid purple)
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#6C63FF',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  confirmIcon: { fontSize: 18 },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
