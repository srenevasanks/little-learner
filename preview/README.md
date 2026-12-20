# TinyFang Studios — Cinematic scroll prototype

Preview path after GitHub Pages deploy:
https://srenevasanks.github.io/little-learner/preview/

The live homepage (the repository root index.html) and privacy policy remain unchanged.

This is a prototype of the intended cinematic scroll experience:
- Three.js 3D phone with orbital camera movement.
- Scroll-controlled camera transition into four interactive illustrated learning scenes.
- Scroll backwards to reverse the journey.
- Mobile layout, reduced-motion fallback, and no automatic audio.
- Temporary illustrated phone screen is used until actual Little Learner screenshots are provided.

## Capturing actual app screens

From the existing Little Learner Android emulator, export **five** full-resolution PNG screenshots using exact filenames:

```
screenshots/home.png
screenshots/letters.png
screenshots/words.png
screenshots/maths.png
screenshots/explore.png
```

Screens: Home (all four square tiles), Letters → English (first A card), Words (first card), Maths (landing/learn view), Explore & Play (landing view).

No rebuilding or retesting the app, no screenshots of Android desktop/chrome/windows, no review. If the emulator is not running, start the existing emulator and installed APK only.

The prototype automatically loads `screenshots/home.png` into its 3D phone if present. Additional screenshots can later be used for the four scenes. Do not add copyrighted third-party assets.

## Publishing

No new purchase is required. GitHub Pages serves this static content. All references are relative so the folder works within the repository's `/little-learner/` GitHub Pages base path.

Dependencies are loaded over CDN (Three.js 0.187.0 and GSAP 3.15.0). WebGL-compatible browser and network access are needed for the 3D layer. The HTML content is still accessible with reduced motion or WebGL unavailable.

**Do not merge the prototype into the live homepage until approved.**