// ╔══════════════════════════════════════════════════════════════╗
// ║                   👥  CONTACTS SCREEN                       ║
// ║  Fetches device contacts and displays them in a searchable  ║
// ║  list with name + phone number                              ║
// ╚══════════════════════════════════════════════════════════════╝
//
// HOW THIS SCREEN WORKS:
//
//   ┌─────────────────────┐
//   │ Ask for contacts    │── Denied ──▶ Show "Grant Access" screen
//   │ permission          │
//   └────── Granted ──────┘
//           │
//           ▼
//   ┌─────────────────────┐
//   │ Fetch all contacts  │ ← Shows loading spinner
//   │ from device         │
//   └─────────────────────┘
//           │
//           ▼
//   ┌─────────────────────┐
//   │ Display contacts in │
//   │ searchable list     │
//   │ with alphabet groups│
//   └─────────────────────┘

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  FlatList,
  TextInput,
  Platform,
  Linking,
} from 'react-native';
import * as Contacts from 'expo-contacts';
import { router } from 'expo-router';

// ── Types ────────────────────────────────────────
// A simplified contact object with just what we need
interface SimpleContact {
  id: string;
  name: string;
  phoneNumber: string | null;
  initials: string;
}

// ── Color palette for contact avatars ────────────
// Each contact gets a consistent color based on their name
const AVATAR_COLORS = [
  '#6C63FF', '#F472B6', '#34D399', '#FBBF24',
  '#60A5FA', '#A78BFA', '#F87171', '#2DD4BF',
  '#FB923C', '#818CF8', '#E879F9', '#22D3EE',
  '#4ADE80', '#F59E0B', '#EC4899', '#8B5CF6',
];

// Get a consistent color for a contact based on their name
function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// Get initials from a name (e.g. "John Doe" → "JD")
function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');
}

export default function ContactsScreen() {

  // ──────────────────────────────────────────────────
  // STATE
  // ──────────────────────────────────────────────────
  const [contacts, setContacts] = useState<SimpleContact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ──────────────────────────────────────────────────
  // FETCH CONTACTS
  // ──────────────────────────────────────────────────
  const fetchContacts = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);

      // --- Step 1: Ask for permission ---
      const { status } = await Contacts.requestPermissionsAsync();

      if (status !== 'granted') {
        setPermissionDenied(true);
        setIsLoading(false);
        return;
      }

      // --- Step 2: Fetch contacts with phone numbers ---
      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.FirstName,
          Contacts.Fields.LastName,
        ],
        sort: Contacts.SortTypes.FirstName,
      });

      // --- Step 3: Transform into our simplified format ---
      const simplified: SimpleContact[] = data
        .filter(contact => contact.name) // only contacts with a name
        .map(contact => {
          const name = contact.name || 'Unknown';
          // Get the first phone number (mobile preferred)
          const mobileNumber = contact.phoneNumbers?.find(
            p => p.label === 'mobile'
          );
          const phoneNumber =
            mobileNumber?.number ||
            contact.phoneNumbers?.[0]?.number ||
            null;

          return {
            id: contact.id || `${name}-${Math.random()}`,
            name,
            phoneNumber,
            initials: getInitials(name),
          };
        })
        // Sort alphabetically
        .sort((a, b) => a.name.localeCompare(b.name));

      setContacts(simplified);
      setPermissionDenied(false);
    } catch (error) {
      setErrorMsg('Could not fetch contacts. Please try again.');
      console.warn('Contacts error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // ──────────────────────────────────────────────────
  // FILTERED + GROUPED CONTACTS
  // ──────────────────────────────────────────────────
  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return contacts;

    const query = searchQuery.toLowerCase().trim();
    return contacts.filter(
      c =>
        c.name.toLowerCase().includes(query) ||
        (c.phoneNumber && c.phoneNumber.replace(/\s/g, '').includes(query.replace(/\s/g, '')))
    );
  }, [contacts, searchQuery]);

  // Group by first letter for section headers
  const sections = useMemo(() => {
    const grouped: { letter: string; data: SimpleContact[] }[] = [];
    let currentLetter = '';

    filteredContacts.forEach(contact => {
      const firstLetter = contact.name[0]?.toUpperCase() || '#';
      const letter = /[A-Z]/.test(firstLetter) ? firstLetter : '#';

      if (letter !== currentLetter) {
        currentLetter = letter;
        grouped.push({ letter, data: [] });
      }
      grouped[grouped.length - 1].data.push(contact);
    });

    return grouped;
  }, [filteredContacts]);

  // Flatten sections into FlatList data with headers
  const flatData = useMemo(() => {
    const items: (
      | { type: 'header'; letter: string; id: string }
      | { type: 'contact'; contact: SimpleContact; id: string }
    )[] = [];

    sections.forEach(section => {
      items.push({
        type: 'header',
        letter: section.letter,
        id: `header-${section.letter}`,
      });
      section.data.forEach(contact => {
        items.push({ type: 'contact', contact, id: contact.id });
      });
    });

    return items;
  }, [sections]);

  // ──────────────────────────────────────────────────
  // HANDLERS
  // ──────────────────────────────────────────────────
  const handleCall = (phoneNumber: string) => {
    const url = `tel:${phoneNumber}`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
    });
  };

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Permission Denied               ║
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
            <Text style={styles.permIcon}>👥</Text>
          </View>

          <Text style={styles.permTitle}>Contacts Access Needed</Text>
          <Text style={styles.permSubtitle}>
            We need access to your contacts so you can add travel companions
            to your trips. Your data stays private and on your device.
          </Text>

          <TouchableOpacity
            style={styles.permButton}
            onPress={fetchContacts}
            activeOpacity={0.85}
          >
            <Text style={styles.permButtonText}>Grant Contacts Access</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.permDismiss}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Loading                         ║
  // ╚════════════════════════════════════════════════╝
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Loading contacts…</Text>
        <Text style={styles.loadingSub}>This may take a moment</Text>
      </View>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Error                           ║
  // ╚════════════════════════════════════════════════╝
  if (errorMsg) {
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
          <Text style={styles.permTitle}>Something Went Wrong</Text>
          <Text style={styles.permSubtitle}>{errorMsg}</Text>
          <TouchableOpacity
            style={styles.permButton}
            onPress={fetchContacts}
            activeOpacity={0.85}
          >
            <Text style={styles.permButtonText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.permDismiss}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ╔════════════════════════════════════════════════╗
  // ║  SCREEN STATE: Contacts List                   ║
  // ╚════════════════════════════════════════════════╝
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
        <Text style={styles.headerTitle}>Contacts</Text>
        <View style={styles.headerCountBadge}>
          <Text style={styles.headerCountText}>{filteredContacts.length}</Text>
        </View>
      </View>

      {/* ── Search Bar ──────────────────────────── */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or number…"
            placeholderTextColor="#A0AEC0"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              activeOpacity={0.7}
              style={styles.clearBtn}
            >
              <Text style={styles.clearBtnText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Contacts List ───────────────────────── */}
      {filteredContacts.length === 0 ? (
        // Empty state
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>
            {searchQuery ? '🔎' : '👥'}
          </Text>
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'No matches found' : 'No contacts'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? `No contacts match "${searchQuery}"`
              : 'Your device has no contacts to display'}
          </Text>
          {searchQuery && (
            <TouchableOpacity
              style={styles.emptyClearBtn}
              onPress={() => setSearchQuery('')}
              activeOpacity={0.85}
            >
              <Text style={styles.emptyClearText}>Clear Search</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={flatData}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={20}
          maxToRenderPerBatch={20}
          windowSize={10}
          renderItem={({ item }) => {
            // ── Section Header ──
            if (item.type === 'header') {
              return (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionLetter}>{item.letter}</Text>
                  <View style={styles.sectionLine} />
                </View>
              );
            }

            // ── Contact Row ──
            const { contact } = item;
            const avatarBg = getAvatarColor(contact.name);

            return (
              <TouchableOpacity
                style={styles.contactRow}
                activeOpacity={0.65}
                onPress={() => {
                  if (contact.phoneNumber) handleCall(contact.phoneNumber);
                }}
              >
                {/* Avatar circle with initials */}
                <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
                  <Text style={styles.avatarText}>{contact.initials}</Text>
                </View>

                {/* Name + Phone */}
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName} numberOfLines={1}>
                    {contact.name}
                  </Text>
                  <Text style={styles.contactPhone} numberOfLines={1}>
                    {contact.phoneNumber || 'No phone number'}
                  </Text>
                </View>

                {/* Call button (only if phone number exists) */}
                {contact.phoneNumber && (
                  <TouchableOpacity
                    style={styles.callBtn}
                    onPress={() => handleCall(contact.phoneNumber!)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.callBtnIcon}>📞</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

// ╔══════════════════════════════════════════════════════════════╗
// ║                        STYLES                               ║
// ╚══════════════════════════════════════════════════════════════╝

const styles = StyleSheet.create({

  // -- Screen --
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FB',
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

  // -- Header --
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
    gap: 14,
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
    lineHeight: 24,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '800',
    color: '#1A202C',
    letterSpacing: -0.3,
  },
  headerCountBadge: {
    backgroundColor: '#F0EEFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0DAFA',
  },
  headerCountText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6C63FF',
  },

  // -- Search --
  searchWrap: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F5',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F8FA',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EDF2F7',
    paddingHorizontal: 14,
    gap: 10,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1A202C',
    fontWeight: '500',
    paddingVertical: Platform.OS === 'ios' ? 14 : 12,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '700',
  },

  // -- List --
  listContent: {
    paddingBottom: 40,
  },

  // -- Section Headers (A, B, C…) --
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 8,
    gap: 12,
  },
  sectionLetter: {
    fontSize: 14,
    fontWeight: '800',
    color: '#6C63FF',
    letterSpacing: 0.5,
    width: 24,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#EDF2F7',
  },

  // -- Contact Row --
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 14,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 3,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F5F5FA',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  contactInfo: {
    flex: 1,
    gap: 3,
  },
  contactName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A202C',
    letterSpacing: -0.2,
  },
  contactPhone: {
    fontSize: 13,
    fontWeight: '500',
    color: '#718096',
    letterSpacing: 0.2,
  },

  // -- Call button --
  callBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  callBtnIcon: {
    fontSize: 18,
  },

  // -- Empty state --
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A202C',
    letterSpacing: -0.3,
  },
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#A0AEC0',
    textAlign: 'center',
    lineHeight: 21,
  },
  emptyClearBtn: {
    marginTop: 8,
    backgroundColor: '#F0EEFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0DAFA',
  },
  emptyClearText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6C63FF',
  },
});
