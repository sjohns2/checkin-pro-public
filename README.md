# checkin-pro

checkin-pro is a React Native mobile app for managing digital access passes to invitation-only events and venues. Customers receive a time-limited digital pass with a QR code that staff can scan for entry verification.

## What it does

- **Digital passes** — generate and display QR code passes tied to specific organizations
- **Live countdown timer** — shows hours, minutes, and seconds remaining before pass expiry
- **Pass lifecycle** — handles active, expired, and pending states with automatic expiration handling
- **Authentication** — login and signup flows with session persistence
- **Dashboard** — company-level overview of active passes and activity

## Tech stack

- **Mobile:** React Native + TypeScript
- **Navigation:** React Navigation (stack + bottom tabs)
- **Services:** REST-based PassService and AuthService layers
- **Build tooling:** bmad-method

## Featured file: `PassScreen.tsx`

`PassScreen.tsx` is the core pass display screen. It fetches the active pass on mount, runs a per-second countdown interval tied to the pass expiry time, handles automatic expiration with status mutation, renders the QR code or an expired state, and displays the full pass details — all with clean loading and empty states throughout.

---

*This is a curated public excerpt of a private project. See the full timeline at [waystation19.com](https://waystation19.com).*
