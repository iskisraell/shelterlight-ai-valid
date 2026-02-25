# API Response Comparison

## Tested deployment

- `AKfycbxUHyTpSWuwejMGc7-y5iDcOT-5XycQ51vRzKXOYgKIZAfvCG2LsiyiRsfCIEnsAwbwHg` (current)

## Stale/private deployment

- `AKfycbxnV1bZoOezTCczqLPHF4WFrg0xET5UgxTLGYjvbacEd3PdjKj6U2XFUTaASHN0nbgeEw`
- Redirects to Google login (see `old-init-redirect.json`)

## Frontend parser contract check

- `init` shape from `new-init.json` is accepted by `gasService.init` (`error` optional).
- `next/current/prev` shape from sample files matches `BatchSuccessResponse` in `src/types.ts`.
- `images[].base64` exists and is consumed by `App.tsx` analysis loop.
- `invalid action` shape (`{ error: string }`) is surfaced as user-visible error by `gasService` + `App.tsx`.

## Rendering check

- `folderName`, `batchIndex`, `totalBatches` -> `Dashboard` props in `App.tsx`.
- `images[]` -> `ImageGrid` / `ImageCard`.
- `base64` + `mimeType` -> Gemini request in `analyzeImage`.
- AI output (`lightsOn`, `confidence`, `explanation`) -> per-card status blocks and confirm/override flow.

## Key finding

- The API payload format is correct; the previous breakage was transport-level (proxy/CORS + stale deployment URL), not response shape mismatch.
