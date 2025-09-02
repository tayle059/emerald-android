Emerald Wellness – Figma Frames & Specs

Overview
- File structure: Pages for Components, Onboarding, Home, Sleep, Meditate, Music/Sounds, Profile, Paywall, Modals/Player, States (Empty/Loading/Error), Prototypes.
- Grid: 8pt base; key spacing 8/12/16/24/32.
- Typography: Inter or SF Pro Rounded; large, airy headings; comfortable line height.
- Imagery: Calm nature photos/video loops; soft vignettes; low-contrast overlays.

Components (Component page)
- Buttons: Primary (filled), Secondary (tonal), Tertiary (text). States: default/hover/pressed/disabled/loading.
- Cards: Elevated 24px radius; glass/blur option; with/without image.
- Chips: Filter/category pills; selected/unselected; with icons.
- Tabs: Bottom tab bar (Home, Sleep, Meditate, Music, Profile); active indicator.
- Search: Field + results list cells.
- Player: Mini player (docked), full player (expand/collapse), waveform scrubber, download toggle.
- Progress: Rings for course/streaks; counters; badges for achievements.
- Paywall parts: Plan tiles, benefit rows, testimonials card, badge for free trial.

Interactions & Motion
- Page transitions: fade/scale 200–300ms ease-out; subtle parallax on backgrounds.
- Breathing bubble: expand/hold/contract cycle (e.g., 4–7–8); reduced motion swaps to gentle fade/scale 1–2%.
- Mini player: persistent across tabs; slide up to full player; scrim and backdrop blur.
- Haptics: gentle click on tab switch and play/pause.

Accessibility
- WCAG AA contrast; check text on gradients with overlays.
- Dynamic Type support: min tap target 44x44; focus order logical.
- Reduced Motion prototype flow.

Screen Specs

Onboarding
- Frame: iPhone 15 Pro, Pixel 7.
- BG: Full-screen gradient/video; headline “Take a deep breath”.
- Steps: goals (sleep, stress, focus), notifications opt-in, create account, paywall with free-trial messaging.

Home
- Hero: “Daily Session” card with start CTA.
- Quick actions: Breathing, Timer, Music (3 icons).
- Carousels: For You, Recent, Popular (horizontal).
- Mini player: docked bottom with cover, title, play/pause.

Sleep
- Large tiles for stories/soundscapes; filters (duration, narrator); category chips.
- Long-press: preview (plays short snippet; haptic tick).

Meditate
- Courses with progress rings; single sessions; timer mode; streaks.

Music/Sounds
- Playlists (Focus, Relax, Nature); waveform scrubber; download toggle; offline badge.

Profile
- Stats: streaks, time meditated; achievements; reminders; downloads; theme; accessibility switches.

Paywall
- Value copy, plan comparison, free-trial badge, benefits list, testimonials row; restore, terms/privacy.

Prototype Links (to set in Figma)
- Onboarding → Paywall → Home.
- Home: Mini player expand → Full player → collapse.
- Home → Sleep/Meditate/Music/Profile via tab bar.
- Reduced Motion variant via variable mode.

Token Import
- Use Tokens Studio: import design/tokens/tokens.json; enable Light/Dark themes.

