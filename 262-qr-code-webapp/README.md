# QR Code Generator Webapp

A modern QR code generator built with Next.js 15, TypeScript, Tailwind CSS, and Playwright.

## Features

- **Generate QR Codes**: Create QR codes for Text, URL, vCard, and WiFi.
- **Customize**: Adjust size, margin, background color, foreground color, and error correction level.
- **Download**: Export as PNG or SVG.
- **Batch Generation**: Generate multiple QR codes from CSV and download as ZIP.
- **Live Preview**: Real-time preview of the QR code.

## Tech Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **QR Generation**: `qrcode` library
- **Testing**: Playwright
- **Batch Processing**: `jszip`, `file-saver`

## Setup

1. **Install dependencies:**
   ```bash
   make install
   ```

2. **Run development server:**
   ```bash
   make dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser.

3. **Run tests:**
   ```bash
   make test
   ```

4. **Build for production:**
   ```bash
   make build
   make start
   ```

## Environment Variables

Copy `.env.example` to `.env` if needed (currently no required vars).

## Usage

1. Select the type of QR code (Text, URL, vCard, WiFi).
2. Enter the data.
3. Customize settings in the left panel.
4. Preview updates automatically.
5. Click PNG or SVG to download.
6. Use the "Batch Generator" tab to upload CSV data for bulk creation.

## Screenshots

*(Placeholder for screenshots)*
