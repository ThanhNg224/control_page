# Kiosk Control Page

**A browser-based control panel for a local kiosk demo.** Enter the host of a test kiosk, perform an on-demand health check, and see the result in a timestamped activity log.

## What works

| Control | Behavior |
| --- | --- |
| **Ping** | Checks the configured test device's health when pressed. |
| **Buy SIM** | Sends the single flow supported by the demo API. |
| **Standardize Information**, **Replace SIM**, **Transfer Ownership** | Visible for context but disabled. No commands are sent from these controls. |

The selected host is saved in the current browser when storage is available. Editing it clears the old device status. The log keeps the most recent 100 entries. Device status is not polled in the background. This repository contains the control UI, not the kiosk server.

## Run locally

Use **Node.js 24 LTS** and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`; the home route redirects to **/kiosk**. To preview the interface, no device is required. To use the controls, you need a reachable, authorized test kiosk that accepts requests from your browser's origin. This demo client uses HTTP on the local network; do not expose it as a production administration surface.

## Code map

- [Kiosk page](app/kiosk/page.tsx) renders the connection form, action buttons, and activity log.
- [Kiosk hook](hooks/useKiosk.ts) keeps host, status, and log state in the browser.
- [Client adapter](lib/kioskClient.ts) makes timed health and action requests to the configured device.

## Build and check

```sh
npm test
npm run lint
npm run build
npm start
```

The last maintenance pass verified clean installation, lint, the production build, and local rendering of both routes, including the three disabled actions. No live kiosk command was sent.
