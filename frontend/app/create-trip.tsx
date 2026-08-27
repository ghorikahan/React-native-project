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
} from 'react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');
const HP = width * 0.04; // 4% horizontal padding

export default function CreateTripScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* ── Header ─────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Trip</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Trip Title ─────────────────────────────── */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Trip Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Santorini Escape"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
            returnKeyType="next"
          />
        </View>

        {/* ── Description ────────────────────────────── */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            placeholder="What's this trip about?"
            placeholderTextColor="#9CA3AF"
            value={description}
            onChangeText={setDescription}
            returnKeyType="next"
          />
        </View>

        {/* ── Action Buttons ──────────────────────────── */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Add to Trip</Text>

          <TouchableOpacity style={styles.actionBtn}>
            <View style={styles.actionBtnIcon}>
              <Text style={styles.actionBtnEmoji}>📷</Text>
            </View>
            <View style={styles.actionBtnBody}>
              <Text style={styles.actionBtnTitle}>Add Photo</Text>
              <Text style={styles.actionBtnSub}>Attach images to your trip</Text>
            </View>
            <Text style={styles.actionBtnChevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn}>
            <View style={styles.actionBtnIcon}>
              <Text style={styles.actionBtnEmoji}>📍</Text>
            </View>
            <View style={styles.actionBtnBody}>
              <Text style={styles.actionBtnTitle}>Add Location</Text>
              <Text style={styles.actionBtnSub}>Pin where you're going</Text>
            </View>
            <Text style={styles.actionBtnChevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnLast]}>
            <View style={styles.actionBtnIcon}>
              <Text style={styles.actionBtnEmoji}>👥</Text>
            </View>
            <View style={styles.actionBtnBody}>
              <Text style={styles.actionBtnTitle}>Add People</Text>
              <Text style={styles.actionBtnSub}>Invite travel companions</Text>
            </View>
            <Text style={styles.actionBtnChevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* ── Notes ──────────────────────────────────── */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Packing list, reminders, ideas…"
            placeholderTextColor="#9CA3AF"
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* ── Save Button ─────────────────────────────── */}
        <TouchableOpacity
          style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]}
          onPress={() => router.back()}
          disabled={!title.trim()}
          activeOpacity={0.85}
        >
          <Text style={styles.saveBtnText}>💾  Save Trip</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: HP,
    paddingTop: HP,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: '#111827',
    fontWeight: '600',
    lineHeight: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.3,
  },
  headerRight: { width: 38 },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: HP,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 24,
  },

  // Field
  fieldGroup: { gap: 10 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: HP,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  notesInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: HP,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
    height: 120,
  },

  // Action Buttons
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 8,
    gap: 12,
  },
  actionBtnLast: { marginBottom: 0 },
  actionBtnIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnEmoji: { fontSize: 20 },
  actionBtnBody: { flex: 1 },
  actionBtnTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  actionBtnSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  actionBtnChevron: {
    fontSize: 22,
    color: '#9CA3AF',
    fontWeight: '300',
  },

  // Save Button
  saveBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.40,
    shadowRadius: 16,
    elevation: 8,
    marginTop: 8,
  },
  saveBtnDisabled: {
    backgroundColor: '#C7D2FE',
    shadowOpacity: 0,
    elevation: 0,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
