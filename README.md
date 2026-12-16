# CALC-GRID

Offline-first spreadsheet and formula studio. Product specification: DAY 74 — Champion Stack B.

## Current implementation status

This repository is being bootstrapped. The initial web shell is a functional Vue 3.5 / Vite JavaScript application. The full acceptance checklist in the master specification is **not yet complete**; do not interpret the presence of a screen or control as proof that formula parity, CRDT relay, backup security, native SAF exchange, or APK verification has passed.

## Requirements

- Node.js 22
- Authored application code: JavaScript and Vue SFCs only; no TypeScript.
- Vercel: static Vite output in `dist/`.
- Android: Capacitor wrapper, built in CI.

## Development

```sh
npm ci
npm run dev
npm run check
npm run build
```

The workbook starts empty. Local persistence is browser IndexedDB; no account or relay is configured by default.

## Version 1.0.0 limitations

XLSX and ODS are not supported. Row and column insertion/deletion are not offered. IndexedDB data is stored by the browser/app profile and is not encrypted at rest by this app. Relay sync is optional and off by default.

## Security and honesty

No analytics, remote fonts, CDN scripts, default sync, or background uploads are included. Never label a bootstrap ZIP as an installable APK. Native APKs must be built and verified by CI before being advertised as installable.
