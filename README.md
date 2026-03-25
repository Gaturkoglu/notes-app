# Notes App

A clean, fast cross-platform note-taking application.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

The app works immediately using **local storage** — no backend required.

## Firebase Setup (Optional — for cloud sync & auth)

1. Create a project at https://console.firebase.google.com
2. Enable Firestore and Authentication (Email + Google)
3. Copy `.env.example` to `.env` and fill in your credentials:
   ```
   cp .env.example .env
   ```
4. Restart the dev server

## Features

- 8 built-in categories (House, Kids, Hotel, Tour Company, Finances, Guiding, Science, Health)
- Nested subcategories per type
- Full-text search
- Filter by type, subcategory, and date range
- Sort by modified date, created date, or title
- Pin/unpin notes
- Tags support
- Dark/light mode
- Auto-save (500ms debounce)
- Mobile-responsive (sidebar drawer on small screens)
- Cloud sync when Firebase is configured

## Architecture

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State**: Zustand with localStorage persistence
- **Backend**: Firebase (optional) — Firestore + Auth
- **Icons**: lucide-react
