## Backlog

- [high] Gemini API key is consumed in browser context, so key exposure risk remains. Plan: move Gemini calls to backend proxy/service. Blast radius: requires API route and auth changes.
- [medium] Dependency on public CORS proxy can fail on large payloads or rate limits. Plan: add first-party proxy endpoint. Blast radius: `gasService` transport layer and deployment.
- [medium] Production JS bundle is large (~920 kB minified). Plan: code split XLSX and heavy modules. Blast radius: build config and lazy loading behavior.

## Findings

- The backend root URL without `action` returns `Invalid action` by design.
- `next` can return `status: "done"`; frontend now handles this explicitly.
- API fields are mapped in `src/types.ts` and consumed in `src/App.tsx` and `src/components/ImageCard.tsx`.

## Session Notes

- Initial project bootstrap files were missing and are now in place.
