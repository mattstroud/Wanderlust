# Tiki Wanderlust — Mobile App

React Native / Expo app for [TikiWanderlust.com](https://tikiwanderlust.com).

## Features

- **Directory** — Browse all tiki bars, mid-century lodging, vintage diners, and roadside stops with search and category filters
- **Interactive Map** — Full-screen map with color-coded markers for every listing; tap any pin to preview and navigate to the detail page
- **Nearby Search** — Uses device location to surface listings within your area, sorted by distance
- **Favorites & Visited Tracking** — Save favorites and mark places you've been to; stored locally on device with no login required
- **WordPress Integration** — Pulls listings automatically from your TikiWanderlust.com WordPress REST API; falls back to sample data during development

## Getting Started

### 1. Install dependencies

```bash
cd mobile
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set:

```
EXPO_PUBLIC_WP_URL=https://tikiwanderlust.com
EXPO_PUBLIC_GOOGLE_MAPS_KEY=your_key_here   # optional — only needed for Android maps
```

### 3. Run the app

```bash
npm start          # Expo Go (great for testing)
npm run ios        # iOS simulator
npm run android    # Android emulator
```

## WordPress Setup

The app reads listings from your WordPress REST API. You have two options:

### Option A — Custom Post Type (Recommended)
Register a CPT (e.g. `listing`) with `show_in_rest: true` and add these ACF fields:
`address`, `city`, `state`, `zip`, `latitude`, `longitude`, `phone`, `website`, `hours`, `category`, `instagram`, `facebook`

Set in `.env`:
```
EXPO_PUBLIC_WP_POST_TYPE=listing
```

### Option B — Regular Posts with Categories
Create categories with slugs: `tiki-bars`, `mid-century-lodging`, `vintage-diner`, `roadside-attraction`.
Add the same ACF fields above to your posts.

> **ACF REST API**: ACF Pro exposes custom fields automatically. For the free version, install the [ACF to REST API](https://wordpress.org/plugins/acf-to-rest-api/) plugin.

## Building for App Stores

This app uses [EAS Build](https://docs.expo.dev/build/introduction/):

```bash
npm install -g eas-cli
eas login
eas build --platform all
```

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Expo SDK 51 + React Native 0.74 |
| Navigation | Expo Router v3 (file-based) |
| Maps | react-native-maps (Apple Maps / Google Maps) |
| Data fetching | TanStack Query (React Query) |
| State / persistence | Zustand + AsyncStorage |
| Location | expo-location |
| Language | TypeScript |
