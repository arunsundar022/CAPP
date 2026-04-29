# CAPP — Comprehensive Athlete Performance Platform

CAPP is a premium, high-performance fitness and athletic development mobile application. Built with **React Native**, **Expo**, and **TypeScript**, it features real-time workout logging, skill-tree progression tracking, and health metric integration with a sleek, dark-mode design.

Cross-platform **Android + iOS + web** UI built with **Expo (React Native)** and TypeScript.

## Prerequisites (Windows)

- [Node.js](https://nodejs.org/) (LTS)
- [Android Studio](https://developer.android.com/studio) + an **Android Virtual Device** for local Android runs
- [Expo Go](https://expo.dev/go) on a physical phone (optional quick testing)

## Commands

```bash
cd mobile
npm install
npm start
```

Then press **a** for Android emulator, scan QR for Expo Go, or **w** for web.

- **iOS Simulator** requires macOS; use [EAS Build](https://docs.expo.dev/build/introduction/) or CI for IPA builds without a local Mac.

## Layout

| Path | Role |
|------|------|
| `src/theme/` | Colors + spacing tokens (`CappColors`, `CappSpacing`) |
| `src/screens/ThemeSampleScreen.tsx` | Phase 1 themed sample (parity with the HTML mockup) |
| `src/navigation/AppTabs.tsx` | Phase 2 bottom-tab shell (Home, Skills, Workout, Health) |
| `src/screens/HomeScreen.tsx` | Phase 3 static Home UI (readiness, stats, today's workout) |
| `src/models/workout.ts` | Phase 4 typed workout/session data model |
| `src/data/workouts.ts` | Phase 4 seed exercise + template data |
| `src/screens/WorkoutScreen.tsx` | Phases 5-7 workout UI, timer controls, set logging states |
| `src/hooks/useWorkoutSession.ts` | Workout state engine (timer, active exercise, logs, completion) |
| `src/services/workoutStorage.ts` | Phase 8 local draft persistence (AsyncStorage) |
| `src/screens/SkillsScreen.tsx` | Phase 9 static skill tree screen with domain tabs |
| `src/data/skills.ts` | Static skill node data for tree rendering |
