# Architecture

## Component Structure

```
src/
  app/
    page.tsx            # Main Container (State Management)
    layout.tsx          # Root Layout
  components/
    ui/                 # Reusable UI Components (Button, Input, Tabs, etc.)
    qr/
      QRForm.tsx        # Input forms for different QR types
      QRSettings.tsx    # Appearance controls
      QRCodeDisplay.tsx # Preview and Download buttons
      BatchGenerator.tsx# CSV parsing and ZIP generation
  lib/
    qr.ts               # Core logic wrapper for `qrcode` library
    utils.ts            # Class name merging
```

## Data Flow

1. **State**: `page.tsx` holds the state for `QRData` (content) and `QRSettings` (appearance).
2. **Input**: User updates `QRForm` or `QRSettingsForm`.
3. **Generation**: `useEffect` in `page.tsx` debounces the input and calls `generateQRCode` from `lib/qr.ts`.
4. **Rendering**: The generated Data URL is passed to `QRCodeDisplay` for rendering.
5. **Download**: `handleDownload` in `page.tsx` triggers file download (re-generating for SVG if needed).
6. **Batch**: `BatchGenerator` handles its own local state for CSV input and orchestrates bulk generation using `generateQRCode` and `JSZip`.

## Libraries

- `qrcode`: Generates QR code data URLs and strings.
- `jszip`: Bundles multiple images for batch download.
- `file-saver`: Triggers browser download of the ZIP file.
- `playwright`: End-to-End testing.
