## Backlog

- [high] Gemini API key is consumed in browser context, so key exposure risk remains. Plan: move Gemini calls to backend proxy/service. Blast radius: requires API route and auth changes.
- [high] Persist previous/next navigation state across reloads by syncing frontend cache with backend `current`/`prev` cursor endpoints. Plan: hydrate cache from API cursor and avoid re-analysis for previously seen folders. Blast radius: `App.tsx` navigation flow and cache strategy.
- [medium] `App.tsx` still mixes rendering and orchestration side effects. Plan: extract a `useBatchQueue` hook and pure reducers for review/history updates. Blast radius: component wiring and state transitions.
- [medium] Production JS bundle is large (~920 kB minified). Plan: code split XLSX and heavy modules. Blast radius: build config and lazy loading behavior.

## Findings

- The backend root URL without `action` returns `Invalid action` by design.
- `next` can return `status: "done"`; frontend now handles this explicitly.
- API fields are mapped in `src/types.ts` and consumed in `src/App.tsx` and `src/components/ImageCard.tsx`.
- Removed dependency on `corsproxy.io` for queue and image retrieval.
- Added explicit login-redirect diagnostics for stale/private GAS deployment URLs.
- Added previous-batch navigation in UI without changing design-system styles.

## Session Notes

- Initial project bootstrap files were missing and are now in place.
