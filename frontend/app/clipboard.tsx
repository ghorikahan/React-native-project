// ╔══════════════════════════════════════════════════════════════╗
// ║               📋  CLIPBOARD SCREEN                          ║
// ║  Demo screen showing copy-to-clipboard with success toast   ║
// ╚══════════════════════════════════════════════════════════════╝

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  Platform,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import { useClipboard } from '../hooks/useClipboard';

export default function ClipboardScreen() {
  // Custom text the user can type and copy
  const [customText, setCustomText] = useState('');

  // Clipboard content pasted from device
  const [pastedContent, setPastedContent] = useState<string | null>(null);

  // The reusable clipboard hook
  const { copyToClipboard, getClipboardContent, isCopied, copiedText } = useClipboard({
    resetAfter: 2500,
  });

  // ── Toast animation ───────────────────────────
  const toastAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (isCopied) {
      // Slide toast in
      Animated.spring(toastAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
    } else {
      // Slide toast out
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [isCopied]);

  // ── Quick-copy examples ───────────────────────
  const quickCopyItems = [
    { label: 'Email', text: 'hello@example.com', icon: '📧' },
    { label: 'Phone', text: '+1 (555) 123-4567', icon: '📱' },
    { label: 'Address', text: '123 React Native Blvd, CA 94025', icon: '📍' },
    { label: 'Link', text: 'https://expo.dev', icon: '🔗' },
  ];

  // ── Paste handler ─────────────────────────────
  const handlePaste = async () => {
    const content = await getClipboardContent();
    setPastedContent(content);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />

      {/* ── Header ──────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackBtn}
          onPress={() => router.back()}
          activeOpacity={0.75}
        >
          <Text style={styles.headerBackArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📋 Clipboard</Text>
        <View style={{ width: 42 }} />
      </View>

      {/* ── Content ─────────────────────────────── */}
      <View style={styles.content}>

        {/* CARD 1: Custom Text Input + Copy */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardIcon}>✏️</Text>
            <Text style={styles.cardTitle}>Copy Custom Text</Text>
          </View>

          <TextInput
            style={styles.textInput}
            placeholder="Type anything to copy…"
            placeholderTextColor="#A0AEC0"
            value={customText}
            onChangeText={setCustomText}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[
              styles.copyBtn,
              !customText.trim() && styles.copyBtnDisabled,
              isCopied && copiedText === customText && styles.copyBtnSuccess,
            ]}
            onPress={() => customText.trim() && copyToClipboard(customText)}
            disabled={!customText.trim()}
            activeOpacity={0.85}
          >
            <Text style={styles.copyBtnIcon}>
              {isCopied && copiedText === customText ? '✅' : '📋'}
            </Text>
            <Text style={styles.copyBtnText}>
              {isCopied && copiedText === customText ? 'Copied!' : 'Copy to Clipboard'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* CARD 2: Quick Copy Buttons */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardIcon}>⚡</Text>
            <Text style={styles.cardTitle}>Quick Copy</Text>
          </View>

          {quickCopyItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.quickRow,
                isCopied && copiedText === item.text && styles.quickRowCopied,
              ]}
              onPress={() => copyToClipboard(item.text)}
              activeOpacity={0.7}
            >
              <View style={styles.quickLeft}>
                <Text style={styles.quickIcon}>{item.icon}</Text>
                <View style={styles.quickInfo}>
                  <Text style={styles.quickLabel}>{item.label}</Text>
                  <Text style={styles.quickText} numberOfLines={1}>{item.text}</Text>
                </View>
              </View>
              <View style={[
                styles.quickCopyBadge,
                isCopied && copiedText === item.text && styles.quickCopyBadgeActive,
              ]}>
                <Text style={styles.quickCopyText}>
                  {isCopied && copiedText === item.text ? '✅' : '📋'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* CARD 3: Paste from Clipboard */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardIcon}>📥</Text>
            <Text style={styles.cardTitle}>Paste from Clipboard</Text>
          </View>

          <TouchableOpacity
            style={styles.pasteBtn}
            onPress={handlePaste}
            activeOpacity={0.85}
          >
            <Text style={styles.pasteBtnIcon}>📥</Text>
            <Text style={styles.pasteBtnText}>Paste Clipboard Content</Text>
          </TouchableOpacity>

          {pastedContent !== null && (
            <View style={styles.pastedBox}>
              <Text style={styles.pastedLabel}>CLIPBOARD CONTENT</Text>
              <Text style={styles.pastedText}>
                {pastedContent || '(empty clipboard)'}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* ── Success Toast (animated) ────────────── */}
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
    </SafeAreaView>
  );
}

// ╔══════════════════════════════════════════════════════════════╗
// ║                        STYLES                               ║
// ╚══════════════════════════════════════════════════════════════╝

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },

  // -- Header --
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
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
  headerBackBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F7F8FA',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  headerBackArrow: {
    fontSize: 20,
    color: '#1A202C',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: -0.3,
  },

  // -- Content --
  content: {
    flex: 1,
    padding: 20,
    gap: 16,
  },

  // -- Cards --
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
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardIcon: { fontSize: 18 },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: -0.2,
  },

  // -- Text Input --
  textInput: {
    backgroundColor: '#F7F8FA',
    borderWidth: 1.5,
    borderColor: '#EDF2F7',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1A202C',
    fontWeight: '500',
    minHeight: 80,
    textAlignVertical: 'top',
  },

  // -- Copy Button --
  copyBtn: {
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
  copyBtnDisabled: {
    backgroundColor: '#CBD5E0',
    shadowColor: '#CBD5E0',
    shadowOpacity: 0.2,
    elevation: 2,
  },
  copyBtnSuccess: {
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
  },
  copyBtnIcon: { fontSize: 16 },
  copyBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  // -- Quick Copy Rows --
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FAFBFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EDF2F7',
  },
  quickRowCopied: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  quickLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quickIcon: { fontSize: 20 },
  quickInfo: { flex: 1, gap: 2 },
  quickLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A0AEC0',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  quickText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
  },
  quickCopyBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F0EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCopyBadgeActive: {
    backgroundColor: '#D1FAE5',
  },
  quickCopyText: { fontSize: 16 },

  // -- Paste Button --
  pasteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: '#F0EEFF',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
  },
  pasteBtnIcon: { fontSize: 16 },
  pasteBtnText: {
    color: '#6C63FF',
    fontSize: 15,
    fontWeight: '700',
  },
  pastedBox: {
    backgroundColor: '#F7F8FA',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    gap: 6,
  },
  pastedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A0AEC0',
    letterSpacing: 0.6,
  },
  pastedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    lineHeight: 20,
  },

  // -- Success Toast --
  toast: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 50 : 30,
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
  toastIcon: { fontSize: 16 },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
