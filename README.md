# ShelterLight AI Validator (Frontend)

React + Vite interface for human-in-the-loop validation of bus shelter lighting analysis.

## Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Gemini (`@google/genai`)

## Requirements

- Bun 1.x (recommended)
- Gemini API key
- Google Apps Script API URL (`ImageBatchAPI` web app)

## Setup

1. Install dependencies:
   - `bun install`
2. Create `.env.local` using `.env.example` as base.
3. Set these values:
   - `GEMINI_API_KEY="your_key_here"`
   - `VITE_GAS_API_URL="https://script.google.com/macros/s/<deployment-id>/exec"`
4. Start dev server:
   - `bun run dev`

## Scripts

- `bun run dev` - Start local dev server.
- `bun run lint` - TypeScript check (`tsc --noEmit`).
- `bun run build` - Production build.
- `bun run preview` - Preview build output.

## API Mapping (ImageBatchAPI)

- `init` -> `GET <GAS_URL>?action=init`
- `next` -> `GET <GAS_URL>?action=next`
- `current` -> `GET <GAS_URL>?action=current`
- `prev` -> `GET <GAS_URL>?action=prev`
- `reset` -> `GET <GAS_URL>?action=reset`

Expected `next` payload keys used by frontend:

- `status`
- `folderName`
- `folderId`
- `batchIndex`
- `totalBatches`
- `imagesFoundInFolder`
- `images[]` with `id`, `name`, `mimeType`, `previewUrl`, `directDownloadUrl`, `base64`

## Notes

- Calling the backend URL without `action` returns an error by design.
- The frontend handles `status: "done"` from `next` and displays completion message.
- In dev, frontend calls `/api/gas/*` through Vite proxy to avoid browser CORS issues.
- If API redirects to `accounts.google.com/ServiceLogin`, you are using a private/stale deployment URL.
