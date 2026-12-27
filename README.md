# Apex Football Academy

A high-fidelity, responsive multi-page website for **Apex Football Academy**, built with HTML, CSS, vanilla JavaScript, and **GSAP 3.15.1** for interactive motion and micro-interactions.

**Live Demo:** [https://apex-football-academy-delta.vercel.app](https://apex-football-academy-delta.vercel.app)

## Features

- **Multi-Page Academy Website**
  - `index.html` — Hero video, academy overview, highlights, testimonials, FAQ, and free trial modal
  - `philosophy.html` — Training philosophy & player development methodology
  - `programs.html` — Youth & elite training programs and schedule
  - `coaches.html` — UEFA-certified coaching staff profiles
  - `leagues.html` — Competitive leagues & tournaments
  - `store.html` — Kit & merchandise store with interactive shopping cart
  - `locations.html` — Training venues & facility locations
- **Interactive UI/UX & GSAP 3.15.1 Motion (`fx.css` / `fx.js`)**
  - **Custom Dual-Layer Cursor** (desktop fine-pointer only) powered by `gsap.quickTo()` with contextual `VIEW` / `ADD` labels
  - **Magnetic Buttons** on primary CTAs, nav button, and cart button
  - **3D Tilt + Dynamic Spotlight Glow** tracking the pointer across cards
  - **Hero Mouse Parallax** subtly reacting to cursor movement
  - **Click Ripples, Global Click Burst Ring & Tap Compression** for tactile feedback
  - **Add-to-Cart Fly Animation** with animated cart badge bounce
  - **Scroll Progress Bar**, choreographed **Hero Entrance Timeline**, **ScrollTrigger Card Staggers**, and **Stat Counter Roll-Ups**
  - **Active Navigation Indicator** and clear keyboard `focus-visible` outlines
  - Full `prefers-reduced-motion` support via `gsap.matchMedia()`

## Demo Video

A walkthrough recording is included in [`demo.mp4`](./demo.mp4).

## Getting Started

```bash
# Install dev dependencies (http-server)
npm install

# Start the local development server
npm run dev
```

Then open **http://localhost:3000** in your browser.

## Project Structure

```text
Apex-Football-Academy/
├── index.html
├── philosophy.html
├── programs.html
├── coaches.html
├── leagues.html
├── store.html
├── locations.html
├── styles.css
├── app.js
├── fx.css
├── fx.js
├── vendor/
│   └── gsap/
│       ├── gsap.min.js
│       └── ScrollTrigger.min.js
├── images/
├── stadium_hero.png
├── demo.mp4
├── backend_setup.md
├── package.json
└── README.md
```

## License

All rights reserved — Apex Football Academy.
