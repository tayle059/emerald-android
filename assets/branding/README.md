# Quietly Branding Assets

Place your final PNG assets here and update `app.json` if you change paths:

- App icon (1024x1024): `assets/branding/icon.png`
- Android adaptive icon foreground (432x432 with padding): `assets/branding/adaptive-icon.png`
- Splash (portrait, e.g. 1242x2436 or large enough): `assets/branding/splash.png`

Recommended palette (from the app theme):

- Light aqua surface: `#EAFBF7`
- Aqua primary: `#86E3CE`
- Aqua emphasis: `#3CB8A9`

After adding the files, set in `app.json`:

```json
{
  "expo": {
    "icon": "assets/branding/icon.png",
    "splash": {
      "image": "assets/branding/splash.png",
      "backgroundColor": "#EAFBF7",
      "resizeMode": "cover"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "assets/branding/adaptive-icon.png",
        "backgroundColor": "#EAFBF7"
      }
    }
  }
}
```

Notes:

- For the splash, keep important content centered; avoid text near the edges.
- The adaptive icon foreground should be opaque only where the glyph is; use transparent padding.

