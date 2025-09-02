Emerald Wellness – Design + React Native Scaffold

Overview
- Cross-platform app (iOS/Android) inspired by calm, serene UX. No Calm assets used.
- Deliverables: Figma frames + tokens, RN UI scaffold with NativeWind/Tailwind and design tokens.

What’s here
- design/tokens/tokens.json: Design tokens (Tokens Studio schema) with light/dark.
- design/figma/frames.md: Figma structure and interaction specs.
- React Native (Expo) scaffold: navigation, theme provider, components, screens, Tailwind config.

Run locally (after installing deps)
1) Install Expo CLI and packages
   - npm i -g expo-cli (optional)
   - npm install
2) Sync tokens to generated TS (optional)
   - npm run tokens:sync
3) Start
   - a

Tech
- Expo SDK 51, React Native 0.74
- NativeWind (Tailwind RN), React Navigation, Expo Blur/LinearGradient

Structure
- App.tsx: NavigationContainer + bottom tabs (Home, Sleep, Meditate, Music, Profile)
- src/theme/ThemeProvider.tsx: Light/dark theme from tokens; reduced-motion hook provided.
- src/components: Button, Card, Chip, MiniPlayer, BreathingBubble
- src/screens: Onboarding, Home, Sleep, Meditate, Music, Profile, Paywall
- tailwind.config.js: Colors/radii/spacing extended from tokens

Notes
- Assets under app.json (icon/splash) are placeholders.
- Animations respect Reduced Motion (see src/hooks/useReducedMotion.ts).
- Mini player is persistent and can be wired to audio later.

Next steps
- Hook up onboarding flow (goals, notifications), auth, and paywall.
- Add full player screen with waveform + downloads.
- Implement accessibility: focus order, larger hit targets, dynamic type scaling.

