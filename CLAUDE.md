# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Nexo 3D is a quotation tool for a 3D printing business (Anycubic Kobra 3). It calculates prices for 3D printed parts based on material, time, electricity, and machine wear costs. All prices are in Colombian Pesos (COP).

## Commands

```bash
cd my-app
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build
npm run lint     # ESLint
```

## Tech Stack

- **Next.js 16** with App Router, React 19, TypeScript (strict mode)
- **Tailwind CSS 4** via `@tailwindcss/postcss`
- **React Compiler** enabled in `next.config.ts`
- **jsPDF** for PDF generation (client-side)
- Path alias: `@/*` maps to `./src/*`

## Architecture

All pages are client-side rendered (`"use client"`) since the app relies heavily on browser APIs (localStorage, jsPDF).

### Pages

- `/` — Main quotation calculator. Handles pricing logic, volume discounts, history (localStorage), and generates two types of PDFs:
  - **PDF Cliente**: Clean quote for customers (no cost breakdown or margins)
  - **PDF Interno**: Full breakdown with costs, margins, and profit (internal use only)
- `/guia` — OrcaSlicer profile guide generator. Produces a 3-page PDF reference for printer profiles (Rápido/Calidad/Mecánico), PLA vs PETG settings, and adhesion tips.

### Key Business Logic (in `page.tsx`)

- **Multiplicadores**: 4 work types with different markup ranges (servicio 2.5-3x, producto 3-4x, personalizado 4-6x, prototipo 5-8x)
- **Volume discounts**: Tiered by quantity (5-9 uds: -10%, 10-24: -15%, 25-49: -20%, 50+: -25%)
- **Minimum prices**: Floor prices by print time duration (mini $3,000 to XL $60,000 COP)
- **Safety floor**: Discounted price never goes below 1.5x actual cost
- **History**: Last 50 quotes stored in localStorage under key `nexo3d_historial`

## Conventions

- UI language: Spanish
- Currency: COP (Colombian Pesos), formatted with `Intl.NumberFormat("es-CO")`
- Dark theme (zinc-950 background, emerald accents)
- All monetary defaults are calibrated for Colombia (electricity ~$100 COP/hr, filament ~$75,000 COP/kg)
