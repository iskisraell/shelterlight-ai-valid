# ShelterLight Frontend Agent Notes

## Scope

- React frontend for reviewing batches produced by ImageBatchAPI.
- Keep backend field mapping stable and backward compatible.

## Integration Contract

- Reads `VITE_GAS_API_URL` and calls:
  - `?action=init`
  - `?action=next`
  - `?action=reset`
- Expects image keys: `id`, `name`, `mimeType`, `previewUrl`, `directDownloadUrl`, `base64`.

## Guardrails

- Do not hardcode secrets.
- Do not rename API response keys consumed in `src/types.ts` without migration.
- Prefer additive changes to UI state and API handling.
