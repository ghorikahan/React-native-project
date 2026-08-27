# 🌍 Travel Companion — React Native App

A modern, production-quality **Travel Companion** mobile app built with **React Native** and **Expo SDK 54**. Designed to help users capture, organize, and relive their travel memories beautifully.

---

## 📱 Screenshots

| Home Screen | Create Trip | Trip Details |
|---|---|---|
| FlatList of trip cards with search | Form with photo/location/people | Hero image with section cards |

---

## ✨ Features

- 🏠 **Home Dashboard** — Browse all your trips in a beautiful card-based layout
- 🔍 **Live Search** — Filter trips by title or location in real time
- ➕ **Create Trip** — Add new trips with title, description, photos, location, people & notes
- 📄 **Trip Details** — View full trip info with hero image, companions, map placeholder & notes
- 🎯 **Empty State** — Guided CTA when no trips exist
- 💾 **Floating Action Button** — Quick access to create a new trip from anywhere
- 📐 **Responsive Layout** — All spacing uses 4% screen-width percentage values

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React Native | 0.81.5 | Core mobile framework |
| Expo | ~54.0.36 | Build toolchain & dev server |
| Expo Router | ~6.0.24 | File-based navigation |
| TypeScript | ~5.9.2 | Type safety |
| React | 19.1.0 | UI rendering |
| React Navigation | ^7.x | Bottom tabs & stack navigator |
| React Native Reanimated | ~4.1.1 | Smooth animations |
| React Native Gesture Handler | ~2.28.0 | Touch interactions |
| Expo Status Bar | ~3.0.9 | Status bar control |

---

## 📁 Project Structure

```
frontend/
├── app/                          # Expo Router screens
│   ├── (tabs)/                   # Tab-based screens
│   │   ├── _layout.tsx           # Tab bar configuration
│   │   ├── index.tsx             # 🏠 Home Screen
│   │   └── explore.tsx           # 🧭 Explore Screen
│   ├── _layout.tsx               # Root stack layout
│   ├── create-trip.tsx           # ➕ Create Trip Screen
│   ├── trip-details.tsx          # 📄 Trip Details Screen
│   └── modal.tsx                 # Modal screen
│
├── components/                   # Reusable UI components
│   ├── TripCard.tsx              # Trip card with image, location, description
│   ├── TripCard.tsx              # Reusable trip card component
│   └── ui/                       # Generic UI primitives
│
├── data/
│   └── dummyTrips.ts             # Sample trip data (5 trips)
│
├── constants/
│   └── theme.ts                  # Color palette & design tokens
│
├── hooks/
│   ├── use-color-scheme.ts       # Dark/light mode hook
│   └── use-theme-color.ts        # Theme-aware color hook
│
├── assets/
│   └── images/                   # App icons & splash screen
│
├── package.json                  # Dependencies
├── app.json                      # Expo app configuration
├── tsconfig.json                 # TypeScript configuration
└── babel.config.js               # Babel configuration
```

---

## 🎨 Design System

| Token | Value |
|---|---|
| **Primary Accent** | `#6366F1` (Indigo) |
| **Background** | `#FFFFFF` |
| **Text Primary** | `#111827` |
| **Text Secondary** | `#6B7280` |
| **Surface** | `#F3F4F6` |
| **Border** | `#E5E7EB` |
| **Badge Background** | `#EEF2FF` |
| **Border Radius** | `14–18px` |
| **Horizontal Padding** | `4% of screen width` |

---

## 🗺️ Screen Overview

### 🏠 Home Screen (`app/(tabs)/index.tsx`)
- Header with app title, subtitle, and circular profile avatar
- Live search bar that filters by trip title or location
- `FlatList` for performant rendering of trip cards
- Trip count badge showing number of matching trips
- Empty state with illustration, message, and "Create First Trip" CTA
- Floating Action Button (FAB) in bottom-right corner

### ➕ Create Trip Screen (`app/create-trip.tsx`)
- Back button with slide-from-bottom navigation animation
- **Trip Title** text input
- **Description** text input
- Three action rows: **Add Photo**, **Add Location**, **Add People** (each with emoji icon + chevron)
- **Notes** multiline text area
- **Save Trip** button — disabled until a title is entered, with indigo glow shadow

### 📄 Trip Details Screen (`app/trip-details.tsx`)
- Full-width hero image (320px tall) with overlaid title, location pill, and date
- Translucent back button on the hero image
- **About this Trip** card — full description text
- **Location** card — map placeholder with dashed border
- **Companions** card — circular avatars in a row with an "Add" button
- **Notes** card — pre-filled travel tips
- **Edit Trip** button with indigo glow

### 🃏 TripCard Component (`components/TripCard.tsx`)
- Full-width image (185px height)
- Date badge overlaid on the image (bottom-right)
- Bold trip title
- Indigo location text with 📍 pin
- Two-line description in gray
- iOS shadow + Android elevation for depth
- `onPress` navigates to Trip Details via Expo Router

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [Expo Go](https://expo.dev/client) app on your Android/iOS device
- OR an Android emulator / iOS simulator

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/ghorikahan/React-native-project.git
cd React-native-project

# 2. Navigate to frontend
cd frontend

# 3. Install dependencies
npm install

# 4. Start the Expo dev server
npx expo start
```

### Running on a Device

```bash
# Android
npx expo start --android

# iOS (macOS only)
npx expo start --ios

# Scan QR code with Expo Go (Android/iOS)
npx expo start
```

---

## 🔗 Navigation Structure

```
Root Stack
├── (tabs)                    ← Tab Navigator
│   ├── index (Home)          ← Default tab
│   └── explore               ← Explore tab
├── create-trip               ← Slides up from bottom
└── trip-details              ← Slides in from right
```

Navigation is powered by **Expo Router** (file-based routing). Screens use `router.push()` and `router.back()` for transitions.

---

## 📦 Key Dependencies

```json
{
  "expo": "~54.0.36",
  "expo-router": "~6.0.24",
  "react": "19.1.0",
  "react-native": "0.81.5",
  "react-native-reanimated": "~4.1.1",
  "react-native-gesture-handler": "~2.28.0",
  "react-native-safe-area-context": "~5.6.0",
  "react-native-screens": "~4.16.0",
  "@react-navigation/native": "^7.1.8",
  "@react-navigation/bottom-tabs": "^7.4.0"
}
```

---

## 🧩 Component Architecture

```
HomeScreen
├── FlatList
│   ├── renderHeader()
│   │   ├── Header (title + avatar)
│   │   ├── SearchBar
│   │   └── SectionRow (title + count badge)
│   ├── TripCard (× n)
│   └── renderEmpty() (when no trips)
└── FAB (Floating Action Button)

CreateTripScreen
├── Header (back + title)
└── ScrollView
    ├── TitleInput
    ├── DescriptionInput
    ├── ActionRows (Photo / Location / People)
    ├── NotesInput
    └── SaveButton

TripDetailsScreen
├── ScrollView
│   ├── HeroImage (+ overlay + back btn)
│   └── ContentSection
│       ├── AboutCard
│       ├── LocationCard (map placeholder)
│       ├── CompanionsCard (avatars)
│       ├── NotesCard
│       └── EditButton
```

---

## 🌐 Repository

**GitHub:** [github.com/ghorikahan/React-native-project](https://github.com/ghorikahan/React-native-project)

---

## 📄 License

This project is for development and learning purposes.

---

*Built with ❤️ using React Native & Expo*
