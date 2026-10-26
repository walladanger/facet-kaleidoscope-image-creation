# Facet Kaleidoscope

A tool for creating interactive kaleidoscope images using pointer and device sensors.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)

![Hero](screenshots/drawn.png)

## Features

- Interactive drawing with mirrored, symmetric patterns.
- Device motion and pointer sensor inputs.
- Integration with host metrics (like CPU readings) to drive visuals.
- Keyboard controls to freeze (F), shuffle (S), and adjust segment count ([, ]).
- Image export (PNG, JPEG, WebP) and clipboard copy support.

## Architecture

```mermaid
flowchart TD
    Index["src/routes/index.tsx"] --> Stage["src/components/facet-stage.tsx"]
    Stage --> Store["src/lib/store.ts"]
    Stage --> Kaleid["src/lib/kaleid.ts"]
    Stage --> Sensors["src/lib/sensors.ts"]
    Stage --> Drive["src/lib/drive.ts"]
    Stage --> HostMetrics["src/lib/host-metrics.ts"]
```

The application's entry point `src/routes/index.tsx` mounts the main component `src/components/facet-stage.tsx`. This stage orchestrates the visual state using `src/lib/store.ts` and renders the kaleidoscope via `src/lib/kaleid.ts`. Inputs from pointer and device sensors are processed in `src/lib/sensors.ts`, which along with host metrics from `src/lib/host-metrics.ts`, feed into `src/lib/drive.ts` to compute the visual drive and drawing actions.

## Quick start

To install dependencies and start the development server:

```sh
npm install
npm run dev
```

To build for production (which also runs `npm run db:migrate`) and run checks:

```sh
npm run build
npm run typecheck
npm run lint
npm test
```

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | Neon connection string when deployed (optional — PGLite fallback if unset). | None |
| `VITE_AUTH_ENABLED` | Flag for enabling authentication. | `"true"` |

## Screenshots

![Drawn image](screenshots/drawn.png)

![CPU readings](screenshots/cpu-readings.png)

## Roadmap

See issues.

## License & credits

No license provided.
