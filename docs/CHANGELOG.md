# Changelog

All notable changes to OmniKit are documented here.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
versioning follows [Semantic Versioning](https://semver.org/).

---

## [Unreleased]
### Changed
- Redesigned the frontend in the "Instrument" style: dark/light tokens,
  Big Shoulders Display, JetBrains Mono and Hanken Grotesk type
- New home page with a pinned hero and live output rail, horizontal
  featured track, pinned category chapters, full index and contribute section
- New category, tool and 404 pages; every tool now uses a live input/readout
  frame that updates as you type
- Smooth scrolling (Lenis) and scroll choreography (GSAP ScrollTrigger),
  curtain page transitions, ⌘K/Ctrl K tool search, pointer-origin theme reveal
- JetBrains Mono is now self-hosted (Google's build has no slashed zero)
- Plainer labels and copy, fewer divider lines, one hue for every shade, and
  slashed zeros in the mono face

### Added
- "Hold tight" progress panel, automatic retries and a Try again button
  while the sleeping API host starts
- Cards press in when clicked, and their outlined letters fill on hover; the home
  page's tool index now uses the same cards as the tool pages
- Social sharing tags, a preview image and a small favicon

### Fixed
- Jittery home page scroll: the featured cards bypassed smooth scrolling, the
  category section snapped against it, and reveals fired before they were on screen
- Opening a tool link directly returned a 404 on Vercel
- Focus rings were missing on inputs and nearly invisible in the light theme
- Decimal commas ("8,5") were read as whole numbers (85)
- Age now uses the visitor's own date, not the server's, and no longer shows
  negative days for people born at the end of a month
- Input a tool cannot handle returns a 422 with a reason instead of a 500
- Results can no longer be copied while they are out of date
- HEX colours need exactly 3 or 6 digits; partial codes gave a wrong colour
- EMI shows cents for dollars, euros and pounds
- Unit Converter copies the full result as a plain number
- Unreadable inches are an error instead of counting as 0
- Birthdays on 29 February are counted on 28 February in other years
- Clearing a field during the count-up no longer leaves the old number
- Failed requests are sent once more, then offer "Try again"
- "Copy image" works in Safari, and buttons say when copying failed
- Tabbing through the home page keeps the pinned sections in place
- Colour converter: correct text-colour advice, and server errors are no longer
  reported as an invalid colour
- Header links land on pinned sections, the hero is fully visible in narrow
  windows, and double-clicking a link adds one history entry
- Screen readers get final results instead of every animation frame

- Tool pages fit the result and its buttons on the first screen

### Removed
- Tailwind CSS, shadcn/ui, animate-ui, the old ui-kit and their dependencies

---

## [0.1.0] — 2026-05-20
### Added
- Project scaffold (Phase 1)
- FastAPI backend with CORS and category routers (Phase 2)
- Vite + React frontend with routing and search (Phase 3)
- QR Code Generator
- Unit Converter
- EMI Calculator
- Deployed to Vercel + Render (Phase 5)

---

_Releases will be tagged and documented here as phases are completed._
