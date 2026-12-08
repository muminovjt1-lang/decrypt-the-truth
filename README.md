# Decrypt The Truth

Case 017, Operation Blackout, is a fictional browser-based classroom investigation. The React and Vite app saves case progress locally.

## Run locally

Use Node.js 22.12 or newer with npm.

```sh
npm install
npm run dev
npm run lint
npm run build
```

Vercel uses the Vite framework preset, `npm run build`, and the `dist` output directory. The game needs no environment variables.

## Classroom guide

1. **Incident.** Use the Current Objective banner, select a timeline entry, and align the Auditorium and Media Lab clocks. Compare the badge scans once the clocks agree.
2. **Campus map.** Tap a room to open its recreated CCTV still and access record. Run the packet trace and inspect each hop of the maintenance route.
3. **Signal desk.** Compare NTP readings, ARP observations, the two flows, and the signed manifest.
4. **Cipher lab.** Decode Base64, ROT13, and the hexadecimal clock correction to unlock the kiosk record.
5. **Suspects.** Play an interview or reveal its transcript. The six bundled recordings play when the browser cannot synthesize an English voice.
6. **Verdict.** Choose a suspect and drag or tap two pinned exhibits into the evidence slots.

Use **English Focus** for annotated grammar and pronunciation. Select text for **Translate to Uzbek**. Known words and sentences use the bundled phrasebook. An uncached selection is sent to Google Translate only when the translation button is pressed. If the lookup is unavailable, the app labels known-word matches as a partial offline glossary.

The case uses fictional records and reconstructed CCTV imagery. The optional companion decoder remains available through `python3 tools/decode_note.py --help`.
