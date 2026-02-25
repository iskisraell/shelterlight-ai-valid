# Project Overview

## Architecture Tree

```
shelterlight-ai-valid/
  src/
    App.tsx                   # Main workflow state and orchestration
    services/
      gasService.ts           # ImageBatchAPI integration
      geminiService.ts        # Gemini image analysis calls
    components/
      Dashboard.tsx           # Top controls
      ImageGrid.tsx           # Batch grid
      ImageCard.tsx           # Per-image UI and review actions
      Lightbox.tsx            # Fullscreen viewer
    utils/
      excelExport.ts          # XLSX export
    types.ts                  # Shared frontend contracts
  vite.config.ts
  .env.example
```

## Module Map

- `gasService`: init/next/reset API calls.
- `geminiService`: sends image base64 to Gemini and parses JSON result.
- `App.tsx`: queue controls, batch lifecycle, human override and export state.
- `ImageCard`: render image + AI decision + human confirm/override actions.

## Data Flow

1. User clicks Initialize -> frontend calls `?action=init`.
2. User clicks Next Batch -> frontend calls `?action=next`.
3. Frontend runs Gemini analysis for each image.
4. User confirms/overrides AI result.
5. Export history as `.xlsx`.

## Design Decisions

- Batch-by-batch processing to reduce operator cognitive load.
- API contract represented as typed unions for `success`, `done`, and `error` states.
- Base64 images are supported in UI to avoid Drive rendering edge cases.
